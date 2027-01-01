#!/usr/bin/env python3
"""
High-fidelity Bilingual Neural AI Audio Generator (EN + TR)
Generates natural, expressive child-friendly audio clips:
- Pure English segments: en-US-AnaNeural
- Pure Turkish phrases & Turkish proper nouns (Deniz, Antalya, İstanbul, simit, Ege, Melis): tr-TR-EmelNeural
- Mixed EN+TR prompts: synthesized per-segment, trimmed, loudness-matched, spliced into 24kHz PCM WAV,
  and encoded cleanly to compact .m4a via macOS afconvert.
"""

import argparse
import asyncio
import json
import math
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import wave
import edge_tts

OUTPUT_DIR = "public/audio/gemini/en"
LEGACY_EN_DIR = "public/audio/en"
MANIFEST_PATH = "public/audio/manifest.json"
AZURE_MANIFEST_PATH = "public/audio/azure/manifest.json"

VOICE_EN = os.environ.get("TTS_VOICE", "en-US-AnaNeural")
VOICE_TR = os.environ.get("TTS_VOICE_TR", "tr-TR-EmelNeural")
CONCURRENCY = int(os.environ.get("CONCURRENCY", "10"))
SAMPLE_RATE = 24000

os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(AZURE_MANIFEST_PATH), exist_ok=True)

LEGACY_DENIZ_TARGETS = {
    "deniz": {"text": "Deniz", "segments": [{"lang": "tr", "text": "Deniz", "kind": "proper_noun"}]},
    "hello_deniz": {
        "text": "Hello Deniz!",
        "segments": [
            {"lang": "en", "text": "Hello", "kind": "phrase"},
            {"lang": "tr", "text": "Deniz!", "kind": "proper_noun"},
        ],
    },
    "my_name_is_deniz": {
        "text": "My name is Deniz!",
        "segments": [
            {"lang": "en", "text": "My name is", "kind": "phrase"},
            {"lang": "tr", "text": "Deniz!", "kind": "proper_noun"},
        ],
    },
    "good_morning_deniz": {
        "text": "Good morning, Deniz! Time for school!",
        "segments": [
            {"lang": "en", "text": "Good morning,", "kind": "phrase"},
            {"lang": "tr", "text": "Deniz!", "kind": "proper_noun"},
            {"lang": "en", "text": "Time for school!", "kind": "phrase"},
        ],
    },
    "good_morning_deniz_how_are_you": {
        "text": "Good morning, Deniz! How are you today?",
        "segments": [
            {"lang": "en", "text": "Good morning,", "kind": "phrase"},
            {"lang": "tr", "text": "Deniz!", "kind": "proper_noun"},
            {"lang": "en", "text": "How are you today?", "kind": "phrase"},
        ],
    },
    "goodbye_deniz": {
        "text": "Goodbye Deniz!",
        "segments": [
            {"lang": "en", "text": "Goodbye", "kind": "phrase"},
            {"lang": "tr", "text": "Deniz!", "kind": "proper_noun"},
        ],
    },
}


def text_to_slug(text):
    s = str(text or "").lower().strip()
    s = re.sub(r"['’\"]", "", s)
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = s.strip("_")
    if not s:
        s = "audio"
    if len(s) > 55:
        s = s[:55].rstrip("_")
    return s


def sanitize_segment_text(text):
    s = str(text or "").replace('"', " ").replace("“", " ").replace("”", " ")
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"^[\s:;,-]+", "", s).strip()
    return s


def has_alnum(text):
    return any(ch.isalnum() for ch in str(text or ""))


CHARACTER_VOICE_MAP = {
    "robot": (VOICE_EN, "+0Hz", "+0%"),
    "alien": (VOICE_EN, "+0Hz", "+0%"),
    "duck": (VOICE_EN, "+6Hz", "+4%"),
    "dino": (VOICE_EN, "+0Hz", "+0%"),
    "frog": (VOICE_EN, "+0Hz", "+0%"),
    "dragon": (VOICE_EN, "+0Hz", "+0%"),
    "crab": (VOICE_EN, "+4Hz", "+4%"),
    "pirate": (VOICE_EN, "+0Hz", "+0%"),
    "superstar": (VOICE_EN, "+4Hz", "+4%"),
    "comic": (VOICE_EN, "+4Hz", "+4%"),
}


def get_voice_and_pitch(seg, voice_style=None):
    if seg.get("lang") == "tr":
        pitch = "+18Hz" if seg.get("kind") == "proper_noun" else "+14Hz"
        return VOICE_TR, pitch, "+4%"
    if voice_style and voice_style in CHARACTER_VOICE_MAP:
        return CHARACTER_VOICE_MAP[voice_style]
    return VOICE_EN, "+0Hz", "+0%"


def resample_linear(samples, factor):
    if not samples or abs(factor - 1.0) < 0.01:
        return samples
    out_len = max(1, int(len(samples) / factor))
    max_idx = len(samples) - 1
    out = []
    for i in range(out_len):
        pos = i * factor
        idx0 = int(pos)
        if idx0 >= max_idx:
            out.append(samples[max_idx])
        else:
            frac = pos - idx0
            val = samples[idx0] * (1.0 - frac) + samples[idx0 + 1] * frac
            out.append(int(round(val)))
    return out


def apply_voice_style_dsp(samples, sr, voice_style):
    if not samples or not voice_style:
        return samples
    out = list(samples)

    if voice_style in ("robot", "alien"):
        # Crisp 55Hz sci-fi ring modulation + 14ms metallic resonator echo
        delay = int(0.014 * sr)
        processed = []
        for i, s in enumerate(out):
            mod = 0.58 + 0.42 * math.sin(2.0 * math.pi * 55.0 * i / sr)
            echo = out[i - delay] * 0.28 if i >= delay else 0.0
            processed.append(s * mod + echo)
        out = processed
    elif voice_style == "duck":
        # Cartoon high-pitched chipmunk/duck formant lift
        out = resample_linear(out, 1.16)
    elif voice_style in ("dino", "frog", "dragon"):
        # Keep natural child voice pitch without deep adult-male pitch drop
        pass

    peak = max((abs(s) for s in out), default=0)
    if peak > 1000:
        gain = min(2.0, 22000.0 / peak)
        out = [max(-32767, min(32767, int(round(s * gain)))) for s in out]
    else:
        out = [max(-32767, min(32767, int(round(s)))) for s in out]
    return out


def read_wav_samples(wav_path):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        frames = w.readframes(w.getnframes())
    if not frames:
        return [], sr
    count = len(frames) // 2
    samples = list(struct.unpack(f"<{count}h", frames[: count * 2]))
    return samples, sr


def write_wav_samples(wav_path, samples, sr=SAMPLE_RATE):
    clamped = [max(-32767, min(32767, int(round(s)))) for s in samples]
    raw = struct.pack(f"<{len(clamped)}h", *clamped) if clamped else b""
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(raw)


def trim_and_fade_samples(samples, sr=SAMPLE_RATE, threshold=220):
    if not samples:
        return samples
    nz = [i for i, s in enumerate(samples) if abs(s) > threshold]
    if not nz:
        return samples
    margin = int(0.012 * sr)
    start = max(0, nz[0] - margin)
    end = min(len(samples), nz[-1] + 1 + margin)
    trimmed = samples[start:end]

    fade = min(int(0.010 * sr), len(trimmed) // 4)
    if fade > 0:
        for i in range(fade):
            gain = i / fade
            trimmed[i] = int(round(trimmed[i] * gain))
            trimmed[-1 - i] = int(round(trimmed[-1 - i] * gain))
    return trimmed


def compute_rms(samples):
    if not samples:
        return 0.0
    total = sum(s * s for s in samples)
    return math.sqrt(total / len(samples))


def normalize_deniz_for_child_voice(seg):
    """Render 'Deniz' / 'Deniziz' in the same en-US-AnaNeural child voice with natural phonetic spelling."""
    text = sanitize_segment_text(seg.get("text", ""))
    if not text or not has_alnum(text):
        return None
    m = re.match(r"^(Deniziz|Deniz['’]s|Deniz)([!?.,:;]*)$", text, flags=re.IGNORECASE)
    if m:
        raw_base = m.group(1).lower()
        base = "Den-izz-iz" if (raw_base == "deniziz" or raw_base.endswith("'s") or raw_base.endswith("’s")) else "Den-izz"
        return {"lang": "en", "text": f"{base}{m.group(2)}", "kind": "phrase"}
    lang = seg.get("lang", "en")
    if lang == "en":
        text = re.sub(r"\bDeniz['’]s\b", "Den-izz-iz", text, flags=re.IGNORECASE)
        text = re.sub(r"\bDeniz\b", "Den-izz", text, flags=re.IGNORECASE)
    return {
        "lang": lang,
        "text": text,
        "kind": seg.get("kind", "phrase"),
    }


async def synthesize_segments_to_m4a(segments, m4a_path, wav_out_path=None, voice_style=None):
    clean_segs = []
    for seg in segments or []:
        norm = normalize_deniz_for_child_voice(seg)
        if not norm:
            continue
        if (
            clean_segs
            and clean_segs[-1]["lang"] == "en"
            and norm["lang"] == "en"
            and not voice_style
        ):
            sep = "" if norm["text"][0] in "!?.,:;" else " "
            clean_segs[-1]["text"] = f"{clean_segs[-1]['text']}{sep}{norm['text']}".strip()
        else:
            clean_segs.append(norm)

    if not clean_segs:
        raise ValueError("No speakable segments")

    tmp_dir = tempfile.mkdtemp(prefix="tts_seg_")
    try:
        if len(clean_segs) == 1 and wav_out_path is None and not voice_style:
            voice, pitch, rate = get_voice_and_pitch(clean_segs[0])
            mp3_path = os.path.join(tmp_dir, "single.mp3")
            await edge_tts.Communicate(clean_segs[0]["text"], voice, pitch=pitch, rate=rate).save(mp3_path)
            subprocess.run(
                ["afconvert", "-f", "m4af", "-d", "aac", mp3_path, m4a_path],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return

        # Synthesize each segment to 24kHz mono PCM WAV
        rendered = []
        for idx, seg in enumerate(clean_segs):
            voice, pitch, rate = get_voice_and_pitch(seg, voice_style=voice_style)
            mp3_path = os.path.join(tmp_dir, f"seg_{idx}.mp3")
            wav_path = os.path.join(tmp_dir, f"seg_{idx}.wav")
            await edge_tts.Communicate(seg["text"], voice, pitch=pitch, rate=rate).save(mp3_path)
            subprocess.run(
                ["afconvert", "-f", "WAVE", "-d", f"LEI16@{SAMPLE_RATE}", "-c", "1", mp3_path, wav_path],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            samples, sr = read_wav_samples(wav_path)
            samples = trim_and_fade_samples(samples, sr)
            if voice_style and seg.get("lang") != "tr":
                samples = apply_voice_style_dsp(samples, sr, voice_style)
            rendered.append({
                "lang": seg["lang"],
                "kind": seg["kind"],
                "samples": samples,
                "rms": compute_rms(samples),
            })

        en_rms_vals = [r["rms"] for r in rendered if r["lang"] == "en" and r["rms"] > 0]
        target_rms = sum(en_rms_vals) / len(en_rms_vals) if en_rms_vals else 3600.0

        combined = [0] * int(0.025 * SAMPLE_RATE)
        for idx, r in enumerate(rendered):
            segsamples = r["samples"]
            if r["lang"] == "tr" and r["rms"] > 0 and len(rendered) > 1:
                gain = min(1.15, max(0.65, target_rms / r["rms"]))
                segsamples = [max(-32767, min(32767, int(round(s * gain)))) for s in segsamples]
            combined.extend(segsamples)
            if idx + 1 < len(rendered):
                nxt = rendered[idx + 1]
                is_noun_edge = (
                    (r["lang"] == "tr" and r["kind"] == "proper_noun")
                    or (nxt["lang"] == "tr" and nxt["kind"] == "proper_noun")
                )
                gap_sec = 0.035 if is_noun_edge else 0.130
                combined.extend([0] * int(gap_sec * SAMPLE_RATE))

        combined.extend([0] * int(0.040 * SAMPLE_RATE))
        combined_wav = os.path.join(tmp_dir, "combined.wav")
        write_wav_samples(combined_wav, combined, SAMPLE_RATE)

        subprocess.run(
            ["afconvert", "-f", "m4af", "-d", "aac", combined_wav, m4a_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if wav_out_path:
            shutil.copy2(combined_wav, wav_out_path)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


async def synthesize_item(sem, item, progress):
    text = item["text"]
    slug = item["slug"]
    segments = item.get("segments") or [{"lang": "en", "text": text, "kind": "phrase"}]
    voice_style = item.get("voice_style")
    force_regen = item.get("force_regen", False)
    m4a_path = os.path.join(OUTPUT_DIR, f"{slug}.m4a")

    if not force_regen and os.path.exists(m4a_path) and os.path.getsize(m4a_path) > 500:
        progress["skipped"] += 1
        return

    async with sem:
        for attempt in range(3):
            try:
                tmp_m4a = os.path.join(OUTPUT_DIR, f"{slug}.tmp.m4a")
                await synthesize_segments_to_m4a(segments, tmp_m4a, voice_style=voice_style)
                os.replace(tmp_m4a, m4a_path)

                progress["completed"] += 1
                if progress["completed"] % 25 == 0 or progress["completed"] == progress["needed"]:
                    pct = (progress["completed"] + progress["skipped"]) / max(1, progress["total"]) * 100
                    print(f"[{progress['completed']}/{progress['needed']}] ({pct:.1f}%) Generated: {text}")
                return
            except Exception as e:
                tmp_m4a = os.path.join(OUTPUT_DIR, f"{slug}.tmp.m4a")
                if os.path.exists(tmp_m4a):
                    try:
                        os.remove(tmp_m4a)
                    except OSError:
                        pass
                if attempt == 2:
                    print(f"FAILED after 3 attempts: {text} ({e})", file=sys.stderr)
                    progress["failed"] += 1
                await asyncio.sleep(1 + attempt)


async def regenerate_legacy_deniz():
    if not os.path.isdir(LEGACY_EN_DIR):
        return
    print(f"Regenerating {len(LEGACY_DENIZ_TARGETS)} legacy public/audio/en/*deniz* clips...")
    for key, spec in LEGACY_DENIZ_TARGETS.items():
        m4a_path = os.path.join(LEGACY_EN_DIR, f"{key}.m4a")
        wav_path = os.path.join(LEGACY_EN_DIR, f"{key}.wav")
        tmp_m4a = os.path.join(LEGACY_EN_DIR, f"{key}.tmp.m4a")
        tmp_wav = os.path.join(LEGACY_EN_DIR, f"{key}.tmp.wav")
        try:
            await synthesize_segments_to_m4a(spec["segments"], tmp_m4a, wav_out_path=tmp_wav)
            os.replace(tmp_m4a, m4a_path)
            os.replace(tmp_wav, wav_path)
            print(f"  OK legacy {key}.m4a / .wav ({spec['text']})")
        except Exception as e:
            print(f"  FAIL legacy {key}: {e}", file=sys.stderr)


async def main():
    parser = argparse.ArgumentParser(description="Bilingual Neural AI Audio Generator")
    parser.add_argument(
        "--regen-bilingual",
        action="store_true",
        help="Force-regenerate pure-Turkish and mixed EN+TR (including Deniz/Turkish proper noun) clips",
    )
    parser.add_argument(
        "--regen-legacy-deniz",
        action="store_true",
        help="Regenerate legacy public/audio/en/*deniz*.{m4a,wav} files",
    )
    parser.add_argument(
        "--regen-funny",
        action="store_true",
        help="Force-regenerate funny comedy & surprise character clips using voiceStyle voices + DSP",
    )
    parser.add_argument(
        "--regen-deniz-manifest",
        action="store_true",
        help="Regenerate standalone 'deniz' and all manifest Deniz clips whose last git commit pre-dates af8fe91d",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Inspect segmentation and counts without calling TTS or writing files",
    )
    args = parser.parse_args()

    if args.regen_deniz_manifest:
        if not os.path.exists(MANIFEST_PATH):
            print(f"Missing {MANIFEST_PATH}")
            sys.exit(1)
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            manifest = json.load(f)

        # Build asset -> best display text (prefer properly cased en: key)
        asset_to_text = {}
        for k, asset in manifest.items():
            if not k.startswith("en:") or "deniz" not in k.lower():
                continue
            txt = k[3:]
            prev = asset_to_text.get(asset)
            if not prev or (prev == prev.lower() and txt != txt.lower()):
                asset_to_text[asset] = txt

        # Identify assets pre-dating af8fe91d (unified child-voice Deniz commit) + standalone deniz
        unified_commits = set(
            subprocess.check_output(
                ["git", "rev-list", "af8fe91d^..HEAD"], text=True
            ).splitlines()
        )
        to_regen = []
        for asset, txt in sorted(asset_to_text.items()):
            p = os.path.join("public", f"{asset}.m4a")
            is_standalone = asset.endswith("/deniz")
            needs = is_standalone or not os.path.exists(p)
            if not needs:
                last_hash = subprocess.check_output(
                    ["git", "log", "-n", "1", "--format=%H", "--", p], text=True
                ).strip()
                if not last_hash or last_hash not in unified_commits:
                    needs = True
            if needs:
                to_regen.append((asset, txt))

        print(f"Found {len(to_regen)} Deniz manifest clips to unify in en-US-AnaNeural (Den-izz)...")
        if args.dry_run:
            for asset, txt in to_regen[:20]:
                print(f"  {asset} -> {txt}")
            return

        # Segment all texts through bilingualSpeech.js so Turkish proper nouns stay consistent
        texts = [t for _, t in to_regen]
        seg_out = subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                "import { splitBilingualSegments } from './src/utils/bilingualSpeech.js';"
                "const items = JSON.parse(process.argv[1]);"
                "console.log(JSON.stringify(items.map(t => splitBilingualSegments(t))));",
                json.dumps(texts),
            ],
            text=True,
        )
        all_segs = json.loads(seg_out)

        deniz_items = []
        for (asset, txt), segs in zip(to_regen, all_segs):
            deniz_items.append({
                "text": txt,
                "slug": os.path.basename(asset),
                "segments": segs or [{"lang": "en", "text": txt, "kind": "phrase"}],
                "voice_style": None,
                "force_regen": True,
            })

        sem = asyncio.Semaphore(CONCURRENCY)
        progress = {
            "total": len(deniz_items),
            "needed": len(deniz_items),
            "completed": 0,
            "skipped": 0,
            "failed": 0,
        }
        t0 = time.time()
        await asyncio.gather(*(synthesize_item(sem, it, progress) for it in deniz_items))
        elapsed = time.time() - t0
        print(
            f"\nDeniz unification done in {elapsed:.1f}s! "
            f"Completed: {progress['completed']}, Failed: {progress['failed']}"
        )
        if progress["failed"] > 0:
            sys.exit(1)
        return

    targets_file = "scripts/speech_targets.json"
    if not os.path.exists(targets_file):
        print(f"Missing {targets_file}. Run 'node scripts/export_speech_targets.mjs' first.")
        sys.exit(1)

    with open(targets_file, "r", encoding="utf-8") as f:
        targets = json.load(f)

    manifest = {}
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                manifest = json.load(f)
        except Exception:
            manifest = {}

    slug_map = {}
    for k, v in manifest.items():
        s = v.split("/")[-1]
        slug_map[s] = k.split(":", 1)[-1].lower()

    items = []
    for t in targets:
        text = t["text"]
        segments = t.get("segments") or [{"lang": "en", "text": text, "kind": "phrase"}]
        voice_style = t.get("voiceStyle")
        is_pure_tr = bool(t.get("isPureTurkish", False))
        has_tr = is_pure_tr or any(s.get("lang") == "tr" for s in segments) or len(segments) > 1

        existing = manifest.get(f"en:{text}") or manifest.get(f"en:{text.lower()}")
        if existing and os.path.exists(os.path.join("public", f"{existing}.m4a")):
            slug = existing.split("/")[-1]
        else:
            base = text_to_slug(text)
            slug = base
            counter = 2
            while (slug in slug_map and slug_map[slug] != text.lower()) or (
                os.path.exists(os.path.join(OUTPUT_DIR, f"{slug}.m4a")) and slug_map.get(slug) != text.lower()
            ):
                slug = f"{base}_{counter}"
                counter += 1
            slug_map[slug] = text.lower()

        m4a_path = os.path.join(OUTPUT_DIR, f"{slug}.m4a")
        missing = not (os.path.exists(m4a_path) and os.path.getsize(m4a_path) > 500)
        force_regen = bool((args.regen_bilingual and has_tr) or (args.regen_funny and voice_style))

        items.append({
            "text": text,
            "slug": slug,
            "segments": segments,
            "voice_style": voice_style,
            "is_pure_tr": is_pure_tr,
            "has_tr": has_tr,
            "force_regen": force_regen,
            "missing": missing,
        })

        # Build manifest mappings
        manifest[f"en:{text}"] = f"audio/gemini/en/{slug}"
        manifest[f"en:{text.lower()}"] = f"audio/gemini/en/{slug}"
        if is_pure_tr:
            manifest[f"tr:{text}"] = f"audio/gemini/en/{slug}"
            manifest[f"tr:{text.lower()}"] = f"audio/gemini/en/{slug}"

    needed = [it for it in items if it["missing"] or it["force_regen"]]

    pure_tr_items = [it for it in items if it["is_pure_tr"]]
    mixed_phrase_items = [
        it for it in items
        if not it["is_pure_tr"] and any(s.get("lang") == "tr" and s.get("kind") != "proper_noun" for s in it["segments"])
    ]
    proper_noun_items = [
        it for it in items
        if not it["is_pure_tr"]
        and not any(s.get("lang") == "tr" and s.get("kind") != "proper_noun" for s in it["segments"])
        and any(s.get("lang") == "tr" for s in it["segments"])
    ]
    missing_en_items = [it for it in needed if not it["has_tr"]]

    # Verify zero Turkish diacritics accidentally remain inside any "en" segment
    tr_diacritics_re = re.compile(r"[ğüşıöçĞÜŞİÖÇ]")
    leaked_en_diacritics = [
        (it["text"], s["text"])
        for it in items
        for s in it["segments"]
        if s.get("lang") == "en" and tr_diacritics_re.search(s.get("text", ""))
    ]

    if args.dry_run:
        print("=== DRY RUN SUMMARY ===")
        print(f"Total targets:        {len(items)}")
        print(f"Pure Turkish (TR):    {len(pure_tr_items)}")
        print(f"Mixed Phrase (EN+TR): {len(mixed_phrase_items)}")
        print(f"Proper Noun (Deniz+): {len(proper_noun_items)}")
        print(f"Missing EN (Review+): {len(missing_en_items)}")
        print(f"Total to synthesize:  {len(needed)}")
        print(f"Leaked TR diacritics in EN segs: {len(leaked_en_diacritics)}")
        for orig, seg in leaked_en_diacritics:
            print(f"  LEAK: {orig!r} -> en seg {seg!r}")
        print("\n--- ALL Pure Turkish ---")
        for it in pure_tr_items:
            print(f"  [TR] {it['text']}  (slug={it['slug']})")
        print("\n--- ALL Mixed Phrase (EN+TR) ---")
        for it in mixed_phrase_items:
            segs_fmt = " | ".join(f"{s['lang']}:{s['text']}" for s in it["segments"])
            print(f"  [MIX] {segs_fmt}")
        print("\n--- Sample Missing EN (Review:, etc.) ---")
        for it in missing_en_items[:25]:
            print(f"  [NEW] {it['text']}")
        print("\n--- Sample Proper Noun (Deniz/Antalya/Istanbul/Simit) ---")
        for it in proper_noun_items[:15]:
            segs_fmt = " | ".join(f"{s['lang']}:{s['text']}" for s in it["segments"])
            print(f"  [NOUN] {segs_fmt}")
        return

    print(
        f"Neural Audio Synthesis: {len(needed)} clips needed "
        f"(pure_tr={len(pure_tr_items)}, mixed={len(mixed_phrase_items)}, "
        f"proper_noun={len(proper_noun_items)}, new_missing={len(missing_en_items)}, "
        f"skipped={len(items) - len(needed)})."
    )
    sem = asyncio.Semaphore(CONCURRENCY)
    progress = {
        "total": len(items),
        "needed": len(needed),
        "completed": 0,
        "skipped": len(items) - len(needed),
        "failed": 0,
    }

    if needed:
        t0 = time.time()
        batch_size = 80
        for i in range(0, len(needed), batch_size):
            batch = needed[i : i + batch_size]
            await asyncio.gather(*(synthesize_item(sem, it, progress) for it in batch))
            with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
                json.dump(manifest, f, separators=(",", ":"), ensure_ascii=False)
                f.write("\n")
            with open(AZURE_MANIFEST_PATH, "w", encoding="utf-8") as f:
                json.dump(manifest, f, separators=(",", ":"), ensure_ascii=False)
                f.write("\n")

        elapsed = time.time() - t0
        print(f"\nDone in {elapsed:.1f}s! Completed: {progress['completed']}, Failed: {progress['failed']}")

    if args.regen_legacy_deniz:
        await regenerate_legacy_deniz()

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, separators=(",", ":"), ensure_ascii=False)
        f.write("\n")
    with open(AZURE_MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, separators=(",", ":"), ensure_ascii=False)
        f.write("\n")
    print(f"Manifests updated at {MANIFEST_PATH} and {AZURE_MANIFEST_PATH}")

    if progress["failed"] > 0:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
