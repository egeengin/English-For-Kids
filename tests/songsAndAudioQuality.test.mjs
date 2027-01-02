import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { V2_DAY_SCHEDULE } from '../src/data/v2WordSchedule.js';
import { DAY_LESSONS } from '../src/data/dailyLessonsData.js';
import {
  KIDS_SONG_STYLES,
  getSongStyleForDay,
  startKidsSongBeat,
  stopKidsSongBeat,
} from '../src/utils/soundEffects.js';
import {
  getAzureSpeechAsset,
  resetManifestCacheForTesting,
} from '../src/utils/azureSpeechManifest.js';

const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;

function freqToMidi(freq) {
  return Math.round(69 + 12 * Math.log2(freq / 440));
}

test('All V1 and V2 YouTube song clips have valid 11-char IDs, titles, and safe timestamp ranges', () => {
  const v2Ids = new Set();
  for (const day of V2_DAY_SCHEDULE) {
    const clip = day.youtubeClip;
    assert.ok(clip, `V2 Day ${day.dayNumber} missing youtubeClip`);
    assert.match(clip.videoId, YT_ID_RE, `Invalid V2 videoId on Day ${day.dayNumber}: ${clip.videoId}`);
    assert.ok(clip.title && clip.title.trim().length >= 3, `Missing title on Day ${day.dayNumber}`);
    assert.equal(v2Ids.has(clip.videoId), false, `Duplicate V2 videoId on Day ${day.dayNumber}`);
    v2Ids.add(clip.videoId);
    if (clip.start != null) {
      assert.ok(Number.isFinite(clip.start) && clip.start >= 0, `Bad start on Day ${day.dayNumber}`);
    }
    if (clip.end != null) {
      const start = clip.start ?? 0;
      assert.ok(Number.isFinite(clip.end) && clip.end > start, `end <= start on Day ${day.dayNumber}`);
    }
  }

  for (const [dayId, lesson] of Object.entries(DAY_LESSONS)) {
    const clip = lesson.youtubeClip;
    if (!clip) continue;
    assert.match(clip.videoId, YT_ID_RE, `Invalid V1 videoId on ${dayId}: ${clip.videoId}`);
    assert.ok(clip.title && clip.title.trim().length >= 3, `Missing title on ${dayId}`);
    if (clip.start != null) {
      assert.ok(Number.isFinite(clip.start) && clip.start >= 0, `Bad start on ${dayId}`);
    }
    if (clip.end != null) {
      const start = clip.start ?? 0;
      assert.ok(Number.isFinite(clip.end) && clip.end > start, `end <= start on ${dayId}`);
    }
  }
});

test('Audio manifest dash/whitespace normalization resolves 100% of V1 chantLines on disk', async () => {
  const manifestRaw = fs.readFileSync(path.resolve('public/audio/manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);

  resetManifestCacheForTesting();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => manifest,
  });

  try {
    // Spot-check em-dash & en-dash chant lookups directly through getAzureSpeechAsset
    const emDashAsset = await getAzureSpeechAsset('Ten, eleven, twelve — count with me!', 'en');
    assert.ok(emDashAsset, 'Em-dash chant line must resolve through manifest lookup');

    const enDashAsset = await getAzureSpeechAsset('Look at the map – we know the way!', 'en');
    assert.ok(enDashAsset, 'En-dash chant line must resolve through manifest lookup');

    let totalChants = 0;
    for (const [dayId, lesson] of Object.entries(DAY_LESSONS)) {
      for (const chant of lesson.chantLines || []) {
        totalChants += 1;
        const asset = await getAzureSpeechAsset(chant.en, 'en');
        assert.ok(asset, `Missing manifest audio for V1 chant [${dayId}]: "${chant.en}"`);
        const m4a = path.resolve('public', `${asset}.m4a`);
        const wav = path.resolve('public', `${asset}.wav`);
        assert.ok(fs.existsSync(m4a) || fs.existsSync(wav), `Missing audio file for ${chant.en}: ${asset}`);
      }
    }
    assert.ok(totalChants >= 140, `Expected >= 140 V1 chant lines, got ${totalChants}`);
  } finally {
    globalThis.fetch = originalFetch;
    resetManifestCacheForTesting();
  }
});

test('Procedural Kids Song Engine: 6 unique grooves, valid BPM/pitches, zero harmonic clashes', () => {
  assert.equal(KIDS_SONG_STYLES.length, 6);
  const seenIds = new Set();

  for (const style of KIDS_SONG_STYLES) {
    assert.ok(style.id && !seenIds.has(style.id), `Duplicate or missing song style id: ${style.id}`);
    seenIds.add(style.id);
    assert.ok(style.name && style.emoji);
    assert.ok(style.bpm >= 95 && style.bpm <= 140, `BPM out of kid-friendly range for ${style.id}: ${style.bpm}`);
    assert.ok(style.stepMs >= 200 && style.stepMs <= 340, `stepMs out of range for ${style.id}`);
    assert.equal(style.melody.length, 16, `${style.id} melody must have 16 steps`);
    assert.equal(style.bass.length, 16, `${style.id} bass must have 16 steps`);
    assert.equal(style.hatPattern.length, 16, `${style.id} hatPattern must have 16 steps`);
    assert.ok(Array.isArray(style.chords[0]) && style.chords[0].length === 3, `${style.id} missing step-0 triad`);

    let activeChord = style.chords[0];
    for (let i = 0; i < 16; i += 1) {
      if (style.chords[i]) {
        activeChord = style.chords[i];
        for (const f of activeChord) {
          assert.ok(Number.isFinite(f) && f >= 100 && f <= 1200, `Invalid chord freq ${f} in ${style.id}`);
        }
      }
      const bassFreq = style.bass[i];
      if (bassFreq != null) {
        assert.ok(Number.isFinite(bassFreq) && bassFreq >= 60 && bassFreq <= 400, `Invalid bass freq ${bassFreq}`);
      }
      const melodyFreq = style.melody[i];
      if (melodyFreq == null) continue;
      assert.ok(Number.isFinite(melodyFreq) && melodyFreq >= 260 && melodyFreq <= 2000, `Invalid melody freq ${melodyFreq}`);

      const mPc = freqToMidi(melodyFreq) % 12;
      for (const cFreq of activeChord) {
        const cPc = freqToMidi(cFreq) % 12;
        const diff = Math.abs(mPc - cPc);
        const semi = Math.min(diff, 12 - diff);
        assert.notEqual(semi, 1, `Minor-2nd clash in ${style.id} step ${i}: melody=${melodyFreq} vs chord=${cFreq}`);
      }
      if (bassFreq != null) {
        const bPc = freqToMidi(bassFreq) % 12;
        const diff = Math.abs(mPc - bPc);
        const semi = Math.min(diff, 12 - diff);
        assert.ok(semi !== 1 && semi !== 6, `Harsh bass clash in ${style.id} step ${i}: melody=${melodyFreq} vs bass=${bassFreq}`);
      }
    }
  }
});

test('getSongStyleForDay and start/stop song beat behave safely for edge indices and headless env', () => {
  assert.equal(getSongStyleForDay(0).id, KIDS_SONG_STYLES[0].id);
  assert.equal(getSongStyleForDay(6).id, KIDS_SONG_STYLES[0].id);
  assert.equal(getSongStyleForDay(-2).id, KIDS_SONG_STYLES[2].id);
  assert.equal(getSongStyleForDay(Number.NaN).id, KIDS_SONG_STYLES[0].id);

  assert.doesNotThrow(() => startKidsSongBeat(true, 2, () => {}, { slowMode: true }));
  assert.doesNotThrow(() => startKidsSongBeat(false, 3));
  assert.doesNotThrow(() => stopKidsSongBeat());
});

test('DailySingLearn wires groove badge, slow mode, word-by-word highlight, repeat loop, and safe end crop', () => {
  const src = fs.readFileSync('src/components/DailySingLearn.jsx', 'utf8');
  assert.ok(src.includes('getSongStyleForDay'), 'Must display song groove style');
  assert.ok(src.includes('slowMode'), 'Must support Slow Sing Mode');
  assert.ok(src.includes('activeWordIdx'), 'Must highlight words during karaoke playback');
  assert.ok(src.includes('handleToggleLoopLine'), 'Must support repeating a single line');
  assert.ok(src.includes('hasClipRange'), 'Must safely handle full-length clips without end crop');
});
