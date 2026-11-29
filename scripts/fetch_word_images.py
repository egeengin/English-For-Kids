#!/usr/bin/env python3
"""Fetch real, watermark-free photos from Wikipedia for concrete words in VOCAB_BANK_500.

Saves optimized WebP thumbnails (max 360px) to public/images/words/<slug>.webp
and writes src/data/wordImagesManifest.json for zero-404 synchronous lookup.
"""

import argparse
import io
import json
import re
import ssl
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import certifi
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "images" / "words"
MANIFEST_PATH = ROOT / "src" / "data" / "wordImagesManifest.json"

CONCRETE_CATEGORIES = {
    "animals",
    "food",
    "nature",
    "home_school",
    "vehicles_space",
    "clothes_body",
    "places_music",
    "actions_sports",
    "adjectives",
}

EXTRA_WORDS = [
    {"word": "Stethoscope", "category": "home_school"},
]

SKIP_WORDS = {
    "word",
    "voice",
    "breath",
    "step",
    "tune",
    "beat",
}

# Disambiguate words so Wikipedia returns the kid-friendly concrete meaning
WIKI_TITLE_OVERRIDES = {
    "orange": "Orange (fruit)",
    "kiwi": "Kiwifruit",
    "turkey": "Turkey (bird)",
    "seal": "Pinniped",
    "bat": "Bat",
    "mouse": "Mouse",
    "pepper": "Bell pepper",
    "toast": "Toast (food)",
    "tea": "Tea",
    "cocoa": "Hot chocolate",
    "pie": "Pie",
    "fries": "French fries",
    "spring": "Spring (season)",
    "root": "Root",
    "rock": "Rock (geology)",
    "stone": "Rock (geology)",
    "world": "Earth",
    "watch": "Wristwatch",
    "glasses": "Glasses",
    "cap": "Baseball cap",
    "shorts": "Shorts",
    "plane": "Airplane",
    "jet": "Jet aircraft",
    "horn": "Vehicle horn",
    "brake": "Brake",
    "track": "Railway track",
    "signal": "Traffic light",
    "board": "Blackboard",
    "pen": "Ballpoint pen",
    "ruler": "Ruler",
    "lock": "Padlock",
    "box": "Cardboard box",
    "bag": "Tote bag",
    "cup": "Mug",
    "band": "Musical ensemble",
    "swing": "Swing (seat)",
    "slide": "Playground slide",
    "pool": "Swimming pool",
    "card": "Playing card",
    "bricks": "Lego",
    "block": "Toy block",
    "doll": "Doll",
    "ball": "Ball",
    "kite": "Kite",
    "bank": "Bank",
    "camp": "Campsite",
    "park": "Park",
    "fan": "Fan (machine)",
    "ring": "Ring (jewellery)",
    "nail": "Fingernail",
    "chest": "Thorax",
    "neck": "Neck",
    "ear": "Ear",
    "eye": "Human eye",
    "nose": "Human nose",
    "mouth": "Mouth",
    "tooth": "Tooth",
    "tongue": "Tongue",
    "hand": "Hand",
    "foot": "Foot",
    "leg": "Human leg",
    "arm": "Arm",
    "knee": "Knee",
    "elbow": "Elbow",
    "finger": "Finger",
    "thumb": "Thumb",
    "toe": "Toe",
    "chin": "Chin",
    "cheek": "Cheek",
    "shoulder": "Shoulder",
    "hair": "Hair",
    "head": "Human head",
    "face": "Face",
    "bone": "Bone",
    "muscle": "Muscle",
    "student": "Student",
    "teacher": "Teacher",
    "friend": "Friendship",
    "doctor": "Physician",
    "king": "Monarch",
    "queen": "Queen",
    "pirate": "Piracy",
    "wizard": "Magician (fantasy)",
    "hero": "Superhero",
    "treasure": "Treasure",
    "submarine": "Submarine",
    "orbit": "Orbit",
    "galaxy": "Galaxy",
    "mars": "Mars",
    "venus": "Venus",
    "saturn": "Saturn",
    "earth": "Earth",
    "comet": "Comet",
    "spaceship": "Spacecraft",
    "ferry": "Ferry",
    "tram": "Tram",
    "van": "Van",
    "taxi": "Taxicab",
    "jeep": "Jeep",
    "yacht": "Yacht",
    "canoe": "Canoe",
    "sail": "Sail",
    "harbor": "Harbor",
    "station": "Train station",
    "ticket": "Ticket (admission)",
    "goggles": "Goggles",
    "raincoat": "Raincoat",
    "umbrella": "Umbrella",
    "snowman": "Snowman",
    "berry": "Berry",
    "pea": "Pea",
    "bean": "Common bean",
    "corn": "Maize",
    "fries": "French fries",
    "burger": "Hamburger",
    "donut": "Doughnut",
    "candy": "Candy",
    "meat": "Meat",
    "soup": "Soup",
    "salad": "Salad",
    "pasta": "Pasta",
    "rice": "Rice",
    "butter": "Butter",
    "cheese": "Cheese",
    "honey": "Honey",
    "sugar": "Sugar",
    "salt": "Salt",
    "juice": "Juice",
    "water": "Drinking water",
    "table": "Table (furniture)",
    "lamp": "Lamp (electrical component)",
    "key": "Key (lock)",
    "bell": "Church bell",
    "scooter": "Kick scooter",
    "belt": "Belt (clothing)",
    "shop": "Storefront",
    "market": "Farmers' market",
    "cinema": "Movie theater",
    "teddy": "Teddy bear",
    "monitor": "Computer monitor",
    "printer": "Printer (computing)",
    "king": "Monarchy",
    "queen": "Queen",
    "moon": "Moon",
    "stethoscope": "Stethoscope",
    "home": "House",
    "class": "Classroom",
    "story": "Picture book",
    "song": "Singing",
    "game": "Board game",
    "magic": "Magic (illusion)",
    "run": "Running",
    "walk": "Walking",
    "jump": "Jumping",
    "hop": "Hopscotch",
    "climb": "Rock climbing",
    "swim": "Swimming",
    "dive": "Diving",
    "fly": "Bird flight",
    "dance": "Dance",
    "sing": "Singing",
    "clap": "Applause",
    "smile": "Smile",
    "laugh": "Laughter",
    "cry": "Crying",
    "sleep": "Sleep",
    "wake": "Alarm clock",
    "eat": "Eating",
    "drink": "Drinking",
    "cook": "Cooking",
    "bake": "Baking",
    "wash": "Hand washing",
    "read": "Reading",
    "write": "Writing",
    "draw": "Drawing",
    "paint": "Painting",
    "count": "Abacus",
    "play": "Playground",
    "kick": "Association football",
    "throw": "Baseball",
    "catch": "Catch (game)",
    "score": "Scoreboard",
    "win": "Trophy",
    "race": "Auto racing",
    "ride": "Cycling",
    "drive": "Driving",
    "open": "Door",
    "look": "Binoculars",
    "listen": "Headphones",
    "speak": "Microphone",
    "shout": "Megaphone",
    "think": "Thinking",
    "learn": "School",
    "build": "Lego",
    "goal": "Goal (sports)",
    "basket": "Basketball",
    "team": "Team",
    "big": "African elephant",
    "small": "Ant",
    "tall": "Giraffe",
    "short": "Dachshund",
    "long": "Train",
    "fast": "Cheetah",
    "slow": "Tortoise",
    "hot": "Fire",
    "cold": "Ice",
    "warm": "Campfire",
    "cool": "Ice cream",
    "new": "Gift",
    "old": "Antique",
    "young": "Puppy",
    "happy": "Smile",
    "sad": "Rain",
    "tired": "Sleep",
    "hungry": "Pizza",
    "thirsty": "Drinking water",
    "full": "Glass",
    "clean": "Soap",
    "dirty": "Mud",
    "wet": "Rain",
    "dry": "Desert",
    "hard": "Rock (geology)",
    "soft": "Pillow",
    "heavy": "Dumbbell",
    "light": "Feather",
    "loud": "Loudspeaker",
    "quiet": "Library",
    "sweet": "Candy",
    "sour": "Lemon",
    "salty": "Pretzel",
    "fresh": "Strawberry",
    "strong": "Weightlifting",
    "dark": "Night",
    "bright": "Sunlight",
    "huge": "Blue whale",
}

BAD_IMAGE_PATTERNS = (
    ".svg",
    ".ogv",
    ".ogg",
    ".webm",
    ".pdf",
    "flag_of_",
    "coat_of_arms",
    "commons-logo",
    "question_book",
    "disambig",
    "symbol",
    "icon",
    "map_of_",
    "blank_map",
    "wikipedia-logo",
    "wiktionary",
)


def slugify(word: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", word.strip().lower()).strip("_")


def load_vocab_words() -> list[dict]:
    js = """
    import fs from 'node:fs';
    import('./src/data/vocabularyBank500.js').then(m => {
      const items = m.VOCAB_BANK_500.map(w => ({word: w.word, category: w.category}));
      const seen = new Set(items.map(i => i.word.toLowerCase()));
      const extraFiles = [
        'src/data/storyData.js',
        'src/data/storyWorldsExtra.js',
        'src/data/storyWorldsMore.js',
        'src/data/scenesData.js',
        'src/data/dailyLessonsData.js',
        'src/data/extendedDailyLessons.js',
        'src/data/curriculum.js',
      ];
      for (const f of extraFiles) {
        const txt = fs.readFileSync(f, 'utf8');
        for (const match of txt.matchAll(/(?:name|word)\\s*:\\s*['"]([^'"]{2,28})['"]/g)) {
          const w = match[1].trim();
          if (w.split(/\\s+/).length <= 2 && !/^(mr\\.|mrs\\.|ms\\.|frau|deniz|leo)/i.test(w)) {
            const key = w.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              items.push({word: w, category: 'places_music'});
            }
          }
        }
      }
      console.log(JSON.stringify(items));
    });
    """
    res = subprocess.run(
        ["node", "-e", js],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(res.stdout)


def is_good_image_url(url: str) -> bool:
    low = url.lower()
    return not any(pat in low for pat in BAD_IMAGE_PATTERNS)


def urlopen_with_retry(url: str, ctx: ssl.SSLContext, retries: int = 4) -> bytes:
    headers = {"User-Agent": "EnglishForKidsApp/1.0 (educational-local-tool) python-urllib"}
    for attempt in range(retries):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=20, context=ctx) as resp:
                return resp.read()
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 503) and attempt + 1 < retries:
                wait = 3 * (2 ** attempt)
                time.sleep(wait)
                continue
            raise
    raise RuntimeError(f"Failed after {retries} retries: {url}")


def fetch_wiki_thumbnails(titles: list[str], ctx: ssl.SSLContext) -> dict[str, str]:
    """Query Wikipedia pageimages in a batch and return {normalized_or_requested_title: thumb_url}."""
    url = (
        "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages"
        "&format=json&piprop=thumbnail&pithumbsize=420&redirects=1&titles="
        + urllib.parse.quote("|".join(titles))
    )
    data = json.loads(urlopen_with_retry(url, ctx).decode("utf-8"))

    query = data.get("query", {})
    norm_map = {n["from"]: n["to"] for n in query.get("normalized", [])}
    redir_map = {r["from"]: r["to"] for r in query.get("redirects", [])}

    page_thumbs: dict[str, str] = {}
    for page in query.get("pages", {}).values():
        thumb = page.get("thumbnail", {}).get("source")
        title = page.get("title")
        if title and thumb and is_good_image_url(thumb):
            page_thumbs[title] = thumb

    result: dict[str, str] = {}
    for orig in titles:
        t = norm_map.get(orig, orig)
        t = redir_map.get(t, t)
        if t in page_thumbs:
            result[orig] = page_thumbs[t]
    return result


def download_and_save_webp(url: str, dest: Path, ctx: ssl.SSLContext) -> bool:
    raw = urlopen_with_retry(url, ctx)
    img = Image.open(io.BytesIO(raw))
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        if img.mode == "P":
            img = img.convert("RGBA")
        bg.paste(img, mask=img.split()[-1] if "A" in img.getbands() else None)
        img = bg
    elif img.mode != "RGB":
        img = img.convert("RGB")
    img.thumbnail((360, 360), Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "WEBP", quality=82, method=4)
    return True


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Re-download existing images")
    parser.add_argument("--limit", type=int, default=0, help="Limit number of words to fetch")
    args = parser.parse_args()

    ctx = ssl.create_default_context(cafile=certifi.where())
    words = load_vocab_words() + EXTRA_WORDS

    targets = []
    for item in words:
        word = item["word"]
        cat = item["category"]
        slug = slugify(word)
        if cat not in CONCRETE_CATEGORIES or slug in SKIP_WORDS:
            continue
        wiki_title = WIKI_TITLE_OVERRIDES.get(slug, word)
        targets.append((word, slug, wiki_title))

    if args.limit > 0:
        targets = targets[: args.limit]

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    to_fetch = []
    for word, slug, wiki_title in targets:
        dest = OUT_DIR / f"{slug}.webp"
        if dest.exists() and not args.force:
            continue
        to_fetch.append((word, slug, wiki_title, dest))

    print(f"Concrete targets: {len(targets)}, to fetch: {len(to_fetch)}")

    # Batch Wikipedia API lookups (50 titles per request)
    title_to_url: dict[str, str] = {}
    batch_size = 50
    unique_titles = list(dict.fromkeys(t[2] for t in to_fetch))
    for i in range(0, len(unique_titles), batch_size):
        batch = unique_titles[i : i + batch_size]
        try:
            res = fetch_wiki_thumbnails(batch, ctx)
            title_to_url.update(res)
        except Exception as exc:
            print(f"Batch {i // batch_size + 1} lookup error: {exc}")
        time.sleep(1.5)

    downloaded = 0
    missing = []
    for word, slug, wiki_title, dest in to_fetch:
        url = title_to_url.get(wiki_title)
        if not url:
            missing.append(word)
            continue
        try:
            download_and_save_webp(url, dest, ctx)
            downloaded += 1
            if downloaded % 25 == 0:
                print(f"Downloaded {downloaded}/{len(to_fetch)}...")
        except Exception as exc:
            print(f"Failed {word} ({url}): {exc}")
            missing.append(word)
        time.sleep(0.35)

    # Build manifest from all existing .webp files in OUT_DIR
    manifest = {}
    for p in sorted(OUT_DIR.glob("*.webp")):
        manifest[p.stem] = f"/images/words/{p.stem}.webp"

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"Done! Downloaded: {downloaded}, Total in manifest: {len(manifest)}, Missing/skipped: {len(missing)}")
    if missing:
        print("Missing:", ", ".join(missing[:40]), ("..." if len(missing) > 40 else ""))


if __name__ == "__main__":
    main()
