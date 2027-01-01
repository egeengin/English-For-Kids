import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  V2_TOTAL_DAYS,
  CORE_GLUE_TOKENS,
  tokenizeEnglishText,
  getCumulativeVocabularySet,
  findUnknownTokensForDay,
  clampV2DayNumber,
} from '../src/data/v2WordSchedule.js';
import {
  V2_CURRICULUM_DAYS,
  getV2DayByNumber,
  getWarmupItemsForDay,
} from '../src/data/v2CurriculumData.js';
import {
  V2_STICKERS,
  V2_BACKDROPS,
  V2_PET_ITEMS,
  V2_FAMILY_COUPONS,
  V2_PRAISE_EPISODES,
  getPetStageForXp,
  getCapsuleStickerForDay,
} from '../src/data/v2RewardsData.js';
import {
  V2_ACTION_CHALLENGES,
  getActionChallengeForDay,
} from '../src/data/v2ActionChallenges.js';
import {
  ensureV2JourneyState,
  getAvailableStars,
  markV2DayStep,
  completeV2DaySession,
  setV2PlacementDay,
  purchaseV2ShopItem,
  movePinnedV2Sticker,
  grantParentBonusStars,
  fulfillV2FamilyCoupon,
} from '../src/utils/v2Migration.js';
import { mergeProgress } from '../src/utils/familyProgress.js';
import {
  buildLeoLearningContext,
  buildDynamicLeoGreeting,
} from '../src/utils/leoProgressContext.js';
import { getOfflineLeoResponse } from '../src/utils/gemini.js';
import { splitBilingualSegments } from '../src/utils/bilingualSpeech.js';

test('1. tokenizeEnglishText strips emojis, apostrophes, blanks, dashes, and handles invalid inputs', () => {
  assert.deepEqual(tokenizeEnglishText(null), []);
  assert.deepEqual(tokenizeEnglishText(''), []);
  assert.deepEqual(tokenizeEnglishText(42), []);
  assert.deepEqual(
    tokenizeEnglishText("Don't! Shouldn’t — didn't ___ red-blue 🎉"),
    ['dont', 'shouldnt', 'didnt', 'red', 'blue']
  );
  assert.deepEqual(tokenizeEnglishText('First–Next—Then!'), ['first', 'next', 'then']);
});

test('2. findUnknownTokensForDay handles numeric rules and day clamping', () => {
  assert.deepEqual(findUnknownTokensForDay(1, '5'), ['5']);
  assert.deepEqual(findUnknownTokensForDay(2, '20'), ['20']);
  assert.deepEqual(findUnknownTokensForDay(3, '5 20 100'), []);
  assert.deepEqual(findUnknownTokensForDay(72, '72'), []);
  assert.deepEqual(findUnknownTokensForDay(0, 'happy'), []);
  assert.deepEqual(findUnknownTokensForDay(-5, 'happy'), []);
  assert.deepEqual(findUnknownTokensForDay(Number.NaN, 'happy'), []);
  assert.deepEqual(findUnknownTokensForDay(null, 'happy'), []);
  assert.deepEqual(findUnknownTokensForDay(999, 'legend bilingual'), []);
});

test('3. getCumulativeVocabularySet grows monotonically across Days 1..72 and includes glue/key tokens', () => {
  let prevSize = 0;
  for (let d = 1; d <= V2_TOTAL_DAYS; d += 1) {
    const set = getCumulativeVocabularySet(d);
    assert.ok(set.size >= prevSize, `Day ${d} vocab shrunk (${set.size} < ${prevSize})`);
    prevSize = set.size;
    for (const glue of CORE_GLUE_TOKENS) {
      assert.equal(set.has(glue), true, `Missing core glue token "${glue}" on Day ${d}`);
    }
  }
  assert.equal(getCumulativeVocabularySet(1).has('happy'), true);
  assert.equal(getCumulativeVocabularySet(36).has('backpack'), false);
  assert.equal(getCumulativeVocabularySet(37).has('backpack'), true);
  assert.equal(getCumulativeVocabularySet(50).has('dinosaur'), true);
  assert.equal(getCumulativeVocabularySet(60).has('compass'), true);
  assert.equal(getCumulativeVocabularySet(65).has('gravity'), true);
  assert.equal(getCumulativeVocabularySet(72).has('legend'), true);
});

test('4. Global ID uniqueness across all 72 days (words, questions, sentence builders, day IDs)', () => {
  const wordIds = new Set();
  const qIds = new Set();
  const sbIds = new Set();
  for (const day of V2_CURRICULUM_DAYS) {
    assert.equal(day.id, `v2-day-${day.dayNumber}`);
    for (const w of day.newWords) {
      assert.equal(wordIds.has(w.id), false, `Duplicate newWord.id: ${w.id}`);
      wordIds.add(w.id);
    }
    for (const q of day.questions) {
      assert.equal(qIds.has(q.id), false, `Duplicate question.id: ${q.id}`);
      qIds.add(q.id);
    }
    for (const sb of day.sentenceBuilder) {
      assert.equal(sbIds.has(sb.id), false, `Duplicate sentenceBuilder.id: ${sb.id}`);
      sbIds.add(sb.id);
    }
  }
  assert.equal(wordIds.size, 432);
  assert.equal(qIds.size, 576);
  assert.equal(sbIds.size, 216);
});

test('5. Question type contracts across all 72 days', () => {
  const validLayouts = new Set(['color', 'count', 'under', 'on', 'in', 'next_to']);
  for (const day of V2_CURRICULUM_DAYS) {
    for (const q of day.questions) {
      const optIds = q.options.map((o) => o.id).sort();
      assert.deepEqual(optIds, ['a', 'b', 'c'], `Question ${q.id} option IDs must be a/b/c`);
      if (q.type === 'listen_pick') {
        assert.ok(q.audioPromptEn?.trim(), `listen_pick ${q.id} missing audioPromptEn`);
        assert.equal(q.hideOptionAudio, true, `listen_pick ${q.id} must set hideOptionAudio: true`);
      }
      if (q.type === 'scene_check') {
        assert.ok(q.sceneVisual, `scene_check ${q.id} missing sceneVisual`);
        assert.equal(
          validLayouts.has(q.sceneVisual.layout),
          true,
          `scene_check ${q.id} invalid layout: ${q.sceneVisual.layout}`
        );
        assert.ok(q.sceneVisual.subjectEmoji?.trim(), `scene_check ${q.id} missing subjectEmoji`);
      }
    }
    for (const sb of day.sentenceBuilder) {
      assert.ok(sb.targetWords.length >= 2, `sentenceBuilder ${sb.id} needs >= 2 targetWords`);
      assert.ok(
        Array.isArray(sb.distractorWords) && sb.distractorWords.length > 0,
        `sentenceBuilder ${sb.id} needs distractorWords`
      );
      assert.ok(sb.hintTr?.trim(), `sentenceBuilder ${sb.id} missing hintTr`);
      assert.ok(sb.hintDe?.trim(), `sentenceBuilder ${sb.id} missing hintDe`);
    }
  }
});

test('6. Season 2 (Days 37..72) has complete bilingual promptTr and promptDe on every question', () => {
  for (const day of V2_CURRICULUM_DAYS.filter((d) => d.dayNumber >= 37)) {
    for (const q of day.questions) {
      assert.ok(q.promptTr?.trim(), `Day ${day.dayNumber} ${q.id} missing promptTr`);
      assert.ok(q.promptDe?.trim(), `Day ${day.dayNumber} ${q.id} missing promptDe`);
    }
  }
});

test('7. Warm-up singular/plural and punctuation matching resolves to rich prior cards', () => {
  const warmup = getWarmupItemsForDay(50, [
    { word: 'apples', misses: 5 },
    { word: 'strawberries', misses: 4 },
    { word: 'Backpack!', misses: 3 },
  ]);
  assert.equal(warmup.length, 3);
  const keys = warmup.map((w) => w.en.toLowerCase());
  assert.equal(keys.includes('apple'), true);
  assert.equal(keys.includes('strawberry'), true);
  assert.equal(keys.includes('backpack'), true);
  for (const item of warmup) {
    assert.ok(item.exampleEn?.trim());
    assert.equal(/i know the word/i.test(item.exampleEn), false);
  }
});

test('8. Warm-up strips legacy "I know the word ..." phraseEn and never emits robotic fallback', () => {
  const warmup = getWarmupItemsForDay(40, [
    { word: 'park', misses: 4, phraseEn: 'I know the word park!' },
    { word: 'the', misses: 3, phraseEn: 'I know the word the!' },
    { word: 'us', misses: 2, phraseEn: 'I know the word us!' },
  ]);
  assert.equal(warmup.length, 3);
  for (const item of warmup) {
    assert.equal(
      /i know the word/i.test(item.exampleEn || ''),
      false,
      `Legacy fallback leaked for "${item.en}": ${item.exampleEn}`
    );
  }
  const parkItem = warmup.find((x) => x.en.toLowerCase() === 'park');
  assert.ok(parkItem?.exampleEn?.length > 0, 'park should resolve to a real prior sentence');
});

test('9. Warm-up Season 1 to Season 2 boundary excludes future Day 72 word on Day 37', () => {
  const warmup = getWarmupItemsForDay(37, [
    { word: 'legend', misses: 99 },
    { word: 'hero', misses: 2 },
  ]);
  assert.equal(warmup.length, 3);
  const words = warmup.map((w) => w.en.toLowerCase());
  assert.equal(words.includes('legend'), false);
  assert.equal(words.includes('hero'), true);
});

test('10. markV2DayStep records all 5 steps immutably across multiple days', () => {
  const initial = ensureV2JourneyState({ childName: 'Deniz' }).v2Journey;
  let next = initial;
  for (const step of ['warmup', 'watch', 'check', 'build', 'speak']) {
    next = markV2DayStep(next, 37, step);
  }
  next = markV2DayStep(next, 38, 'warmup');
  assert.equal(initial.daySteps[37], undefined);
  assert.deepEqual(next.daySteps[37], {
    warmup: true,
    watch: true,
    check: true,
    build: true,
    speak: true,
  });
  assert.deepEqual(next.daySteps[38], { warmup: true });
});

test('11. completeV2DaySession preserves high-water accuracy/stars and never regresses currentDayNumber', () => {
  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 100 });
  state = { ...state, v2Journey: setV2PlacementDay(state.v2Journey, 45) };
  state = completeV2DaySession(state, { dayNumber: 10, accuracy: 100, starsEarned: 12 });
  state = completeV2DaySession(state, { dayNumber: 10, accuracy: 70, starsEarned: 8 });
  assert.equal(state.v2Journey.completedDays[10].accuracy, 100);
  assert.equal(state.v2Journey.completedDays[10].stars, 12);
  assert.equal(state.v2Journey.currentDayNumber, 45);
});

test('12. Full 12-unit checkpoint progression unlocks ep-1..ep-12 without duplicates', () => {
  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 0 });
  for (let d = 6; d <= 72; d += 6) {
    const epId = `ep-${d / 6}`;
    state = completeV2DaySession(state, {
      dayNumber: d,
      accuracy: 95,
      starsEarned: 12,
      unlockedEpisodeId: epId,
    });
    // Replay same checkpoint to confirm no duplicate
    state = completeV2DaySession(state, {
      dayNumber: d,
      accuracy: 95,
      starsEarned: 12,
      unlockedEpisodeId: epId,
    });
  }
  assert.equal(state.v2Journey.unlockedEpisodes.length, 12);
  assert.equal(new Set(state.v2Journey.unlockedEpisodes).size, 12);
  assert.equal(state.v2Journey.unlockedEpisodes.includes('ep-12'), true);
});

test('13. Milestone Capsule Stickers have unique dropDay values and disappear once owned', () => {
  const capsules = V2_STICKERS.filter((s) => s.dropDay != null);
  const dropDays = new Set();
  for (const s of capsules) {
    assert.equal(dropDays.has(s.dropDay), false, `Duplicate dropDay ${s.dropDay}`);
    dropDays.add(s.dropDay);
    assert.equal(getCapsuleStickerForDay(s.dropDay, [])?.id, s.id);
    assert.equal(getCapsuleStickerForDay(s.dropDay, [s.id]), null);
  }
  assert.ok(capsules.length >= 20);
  assert.equal(getCapsuleStickerForDay(1, []), null);
});

test('14. Reward catalogs have zero duplicate IDs and valid sticker metadata', () => {
  const allIds = new Set();
  for (const group of [
    V2_STICKERS,
    V2_BACKDROPS,
    V2_PET_ITEMS,
    V2_FAMILY_COUPONS,
    V2_PRAISE_EPISODES,
  ]) {
    for (const item of group) {
      assert.equal(allIds.has(item.id), false, `Duplicate reward ID: ${item.id}`);
      allIds.add(item.id);
    }
  }
  const validSfx = new Set(['pop', 'boing', 'quack', 'squeak', 'robot', 'badumtss']);
  for (const s of V2_STICKERS) {
    assert.equal(validSfx.has(s.sfx), true, `Invalid sfx "${s.sfx}" on sticker ${s.id}`);
    assert.ok(s.voiceLineEn?.trim(), `Sticker ${s.id} missing voiceLineEn`);
  }
});

test('15. Sparky pet evolution boundary tests cover all 8 stages', () => {
  const cases = [
    [-10, 1], [0, 1], [29, 1],
    [30, 2], [79, 2],
    [80, 3], [159, 3],
    [160, 4], [279, 4],
    [280, 5], [419, 5],
    [420, 6], [599, 6],
    [600, 7], [799, 7],
    [800, 8], [5000, 8],
  ];
  for (const [xp, expectedStage] of cases) {
    assert.equal(getPetStageForXp(xp).stage, expectedStage, `XP ${xp} should be stage ${expectedStage}`);
  }
});

test('16. Season 2 Star Shop purchases (backdrop, pet treat, episode, coupon) enforce guards', () => {
  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 3000 });
  const startStars = getAvailableStars(state);

  // Backdrop
  state = purchaseV2ShopItem(state, { kind: 'backdrop', itemId: 'dino_jungle', costStars: 200 });
  assert.equal(state.v2Journey.activeBackdrop, 'dino_jungle');
  assert.equal(state.v2Journey.ownedBackdrops.includes('dino_jungle'), true);
  state = purchaseV2ShopItem(state, { kind: 'backdrop', itemId: 'dino_jungle', costStars: 200 });
  assert.equal(getAvailableStars(state), startStars - 200);

  // Pet treat (auto-resolves xpGain from catalog)
  const xpBefore = state.v2Journey.petXp;
  state = purchaseV2ShopItem(state, { kind: 'pet_item', itemId: 'pet_galaxy_cake', costStars: 200 });
  assert.equal(state.v2Journey.petXp, xpBefore + 110);

  // Episode
  state = purchaseV2ShopItem(state, { kind: 'episode', itemId: 'ep-12', costStars: 600 });
  assert.equal(state.v2Journey.unlockedEpisodes.includes('ep-12'), true);
  const afterEp = getAvailableStars(state);
  state = purchaseV2ShopItem(state, { kind: 'episode', itemId: 'ep-12', costStars: 600 });
  assert.equal(getAvailableStars(state), afterEp);

  // Coupon duplicate guard until fulfilled
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: 'coupon_museum_trip', costStars: 500 });
  assert.equal(state.v2Journey.redeemedCoupons.length, 1);
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: 'coupon_museum_trip', costStars: 500 });
  assert.equal(state.v2Journey.redeemedCoupons.length, 1);
  const key = state.v2Journey.redeemedCoupons[0].key;
  state = { ...state, v2Journey: fulfillV2FamilyCoupon(state.v2Journey, key) };
  assert.equal(state.v2Journey.redeemedCoupons[0].fulfilled, true);
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: 'coupon_museum_trip', costStars: 500 });
  assert.equal(state.v2Journey.redeemedCoupons.length, 2);
});

test('17. movePinnedV2Sticker clamps coordinates to [5, 95] and grantParentBonusStars rejects negatives', () => {
  const base = ensureV2JourneyState({ childName: 'Deniz' }).v2Journey;
  const movedLow = movePinnedV2Sticker(base, 'leo_pal', { x: -20, y: 0 });
  assert.deepEqual(movedLow.placedStickers.leo_pal, { x: 5, y: 5 });
  const movedHigh = movePinnedV2Sticker(movedLow, 'leo_pal', { x: 150, y: 999 });
  assert.deepEqual(movedHigh.placedStickers.leo_pal, { x: 95, y: 95 });

  const negBonus = grantParentBonusStars(base, -50);
  assert.equal(negBonus.bonusStars, base.bonusStars);
  const posBonus = grantParentBonusStars(base, 25);
  assert.equal(posBonus.bonusStars, base.bonusStars + 25);
});

test('18. setV2PlacementDay handles Season 2 placement without overwriting and clamps extremes', () => {
  const initial = ensureV2JourneyState({ childName: 'Deniz' }).v2Journey;
  const withCustom = {
    ...initial,
    completedDays: { 10: { stars: 2, accuracy: 85, custom: true } },
  };
  const placed55 = setV2PlacementDay(withCustom, 55);
  assert.equal(placed55.currentDayNumber, 55);
  assert.equal(placed55.completedDays[54].migratedBaseline, true);
  assert.equal(placed55.completedDays[10].custom, true);
  assert.equal(placed55.completedDays[10].accuracy, 85);

  assert.equal(setV2PlacementDay(initial, 0).currentDayNumber, 1);
  assert.equal(setV2PlacementDay(initial, 999).currentDayNumber, 72);
});

test('19. Cloud Sync mergeProgress merges distinct Season 2 completions and shop purchases', () => {
  const baseState = ensureV2JourneyState({ childName: 'Deniz', stars: 1000 });
  let devA = completeV2DaySession(baseState, { dayNumber: 42, accuracy: 96, starsEarned: 12 });
  devA = purchaseV2ShopItem(devA, { kind: 'backdrop', itemId: 'dino_jungle', costStars: 200 });

  let devB = completeV2DaySession(baseState, { dayNumber: 58, accuracy: 88, starsEarned: 10 });
  devB = purchaseV2ShopItem(devB, { kind: 'sticker', itemId: 'shop_wizard_hat', costStars: 320 });

  const snap = (s) => ({ version: 1, state: { stars: s.stars, v2Journey: s.v2Journey }, activity: {} });
  const merged = mergeProgress(snap(baseState), snap(devA), snap(devB));
  assert.equal(merged.state.v2Journey.completedDays['42'].accuracy, 96);
  assert.equal(merged.state.v2Journey.completedDays['58'].accuracy, 88);
  assert.equal(merged.state.v2Journey.ownedBackdrops.includes('dino_jungle'), true);
  assert.equal(merged.state.v2Journey.ownedStickers.includes('shop_wizard_hat'), true);
  assert.equal(merged.state.v2Journey.starsSpent, 520);
});

test('20. Leo Progress Context on Season 2 Day 48 tracks taught words and blocks future words', () => {
  const ctx = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 48, completedDays: { 47: { stars: 3 } } },
    reviewItems: [
      { word: 'recipe', misses: 3 },
      { word: 'legend', misses: 9 },
    ],
    personalNotes: 'Loves cooking',
    childName: 'Deniz',
  });
  assert.equal(ctx.currentDayNumber, 48);
  assert.equal(ctx.todayWords.length, 6);
  assert.equal(ctx.recentWords.length, 10);
  assert.equal(ctx.trickyWords.includes('recipe'), true);
  assert.equal(ctx.trickyWords.includes('legend'), false);
  assert.ok(ctx.promptContext.includes('Day 48 of 72'));

  const greeting = buildDynamicLeoGreeting({ childName: 'Deniz', learningContext: ctx });
  assert.ok(greeting.includes('Deniz'));
  const offline = getOfflineLeoResponse('hello leo', 'Deniz', 'free', 0, ctx);
  assert.ok(offline.replyEn.length > 0);
});

test('21. Leo Progress Context on Season 2 Finale Day 72 includes legend and caps prompt lists', () => {
  const ctx = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 72, completedDays: { 71: { stars: 3 } } },
    reviewItems: [{ word: 'legend', misses: 2 }],
    childName: 'Deniz',
  });
  assert.equal(ctx.currentDayNumber, 72);
  assert.equal(ctx.todayWords.includes('legend'), true);
  assert.ok(ctx.promptContext.includes('Day 72 of 72'));
  assert.ok(ctx.unlockedVocabulary.length <= 160);
});

test('22. V2_ACTION_CHALLENGES has unique round IDs, complete fields, and null lookup for non-challenge days', () => {
  const roundIds = new Set();
  const keys = Object.keys(V2_ACTION_CHALLENGES).map(Number);
  assert.equal(keys.length, 10);
  for (const dayNum of keys) {
    const ch = getActionChallengeForDay(dayNum);
    assert.ok(ch.title?.trim());
    assert.ok(ch.subtitle?.trim());
    for (const r of ch.rounds) {
      assert.equal(roundIds.has(r.id), false, `Duplicate round ID: ${r.id}`);
      roundIds.add(r.id);
      assert.ok(r.bgClass?.trim());
      assert.ok(r.emoji?.trim());
      assert.ok(r.promptEn?.trim());
      assert.ok(r.answerEn?.trim());
      assert.ok(r.displayAnswer?.trim());
    }
  }
  assert.equal(getActionChallengeForDay(1), null);
  assert.equal(getActionChallengeForDay(99), null);
});

test('23. YouTube clips contract across all 72 days (ID format, titles, crop bounds <= 240s)', () => {
  const vidRegex = /^[A-Za-z0-9_-]{11}$/;
  for (const day of V2_CURRICULUM_DAYS) {
    const clip = day.youtubeClip;
    assert.match(clip.videoId, vidRegex, `Invalid YouTube ID on Day ${day.dayNumber}: ${clip.videoId}`);
    assert.ok(clip.title?.trim(), `Missing YouTube title on Day ${day.dayNumber}`);
    if (clip.end != null) {
      assert.ok(clip.end > (clip.start || 0), `Day ${day.dayNumber} end must exceed start`);
      assert.ok(clip.end <= 240, `Day ${day.dayNumber} end crop (${clip.end}s) exceeds 240s`);
    }
  }
});

test('24. Audio manifest parity and all 527 unique Deniz audio clips exist (>500 bytes)', () => {
  const pub = JSON.parse(fs.readFileSync('public/audio/manifest.json', 'utf8'));
  const azure = JSON.parse(fs.readFileSync('public/audio/azure/manifest.json', 'utf8'));
  const docs = JSON.parse(fs.readFileSync('docs/audio/manifest.json', 'utf8'));

  const enKeys = Object.keys(pub).filter((k) => k.startsWith('en:'));
  assert.ok(enKeys.length > 5000);
  for (const k of enKeys) {
    assert.equal(azure[k], pub[k], `azure manifest mismatch for ${k}`);
    assert.equal(docs[k], pub[k], `docs manifest mismatch for ${k}`);
  }

  const denizAssets = sortedUniqueDenizAssets(pub);
  assert.ok(denizAssets.length >= 520);
  for (const asset of denizAssets) {
    const fullPath = `public/${asset}.m4a`;
    assert.ok(fs.existsSync(fullPath), `Missing Deniz audio file: ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 500, `Empty/corrupt Deniz audio file: ${fullPath}`);
  }
  assert.ok(fs.statSync('public/audio/gemini/en/deniz.m4a').size > 5000);
});

function sortedUniqueDenizAssets(manifest) {
  return [...new Set(
    Object.entries(manifest)
      .filter(([k]) => k.toLowerCase().includes('deniz'))
      .map(([, v]) => v)
  )].sort();
}

test('25. Bilingual speech segmentation cleanly isolates Deniz and Turkish proper nouns', () => {
  const trDiacritics = /[ğüşıöçĞÜŞİÖÇ]/;
  const samples = [
    'Hello Deniz!',
    "Deniz's awesome journey!",
    'Deniz’s school concert!',
    'Let us visit Antalya and Istanbul with Mom Melis and Dad Ege!',
  ];
  for (const s of samples) {
    const segs = splitBilingualSegments(s);
    assert.ok(segs.length > 0, `Empty segments for: ${s}`);
    for (const seg of segs) {
      if (seg.lang === 'en') {
        assert.equal(
          trDiacritics.test(seg.text),
          false,
          `Leaked Turkish diacritic in EN segment "${seg.text}" from "${s}"`
        );
      }
    }
  }
});

test('26. getV2DayByNumber handles boundary days and invalid inputs safely', () => {
  assert.equal(getV2DayByNumber(1)?.dayNumber, 1);
  assert.equal(getV2DayByNumber(36)?.isGrandFinale, true);
  assert.equal(getV2DayByNumber(37)?.unitNumber, 7);
  assert.equal(getV2DayByNumber(72)?.isGrandFinale, true);
  assert.equal(getV2DayByNumber(0), null);
  assert.equal(getV2DayByNumber(73), null);
  assert.equal(getV2DayByNumber(-1), null);
  assert.equal(getV2DayByNumber(Number.NaN), null);
  assert.equal(getV2DayByNumber(undefined), null);
  assert.equal(getV2DayByNumber('abc'), null);
  assert.equal(clampV2DayNumber('42'), 42);
});
