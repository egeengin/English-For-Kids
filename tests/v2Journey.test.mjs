import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  V2_UNITS,
  V2_SEASONS,
  V2_TOTAL_DAYS,
  V2_DAY_SCHEDULE,
  clampV2DayNumber,
  findUnknownTokensForDay,
  getCumulativeVocabularySet,
} from '../src/data/v2WordSchedule.js';
import { V2_ACTION_CHALLENGES } from '../src/data/v2ActionChallenges.js';
import {
  V2_CURRICULUM_DAYS,
  getV2DayByNumber,
  getWarmupItemsForDay,
} from '../src/data/v2CurriculumData.js';
import {
  V2_STICKERS,
  V2_BACKDROPS,
  V2_PET_STAGES,
  V2_PET_ITEMS,
  V2_FAMILY_COUPONS,
  V2_PRAISE_EPISODES,
  getPetStageForXp,
  getCapsuleStickerForDay,
} from '../src/data/v2RewardsData.js';
import {
  DEFAULT_DENIZ_START_DAY,
  ensureV2JourneyState,
  getAvailableStars,
  completeV2DaySession,
  setV2PlacementDay,
  purchaseV2ShopItem,
  togglePinV2Sticker,
  movePinnedV2Sticker,
  grantParentBonusStars,
  fulfillV2FamilyCoupon,
} from '../src/utils/v2Migration.js';
import { captureProgress, hasProgress, mergeProgress, MAIN_KEY } from '../src/utils/familyProgress.js';
import { VALID_KID_TABS } from '../src/utils/storage.js';
import { cleanTextForTTS } from '../src/utils/speech.js';
import { buildLeoLearningContext, buildDynamicLeoGreeting } from '../src/utils/leoProgressContext.js';
import { getOfflineLeoResponse } from '../src/utils/gemini.js';

test('V2 Curriculum: 72 linear days, 12 units, 2 seasons, Checkpoints, and 72 unique YouTube videoIds', () => {
  assert.equal(V2_SEASONS.length, 2);
  assert.equal(V2_UNITS.length, 12);
  assert.equal(V2_TOTAL_DAYS, 72);
  assert.equal(V2_DAY_SCHEDULE.length, V2_TOTAL_DAYS);
  assert.equal(V2_CURRICULUM_DAYS.length, V2_TOTAL_DAYS);
  assert.deepEqual(
    V2_SEASONS.flatMap((s) => s.unitNumbers),
    V2_UNITS.map((u) => u.number)
  );

  // Only videos longer than 4 minutes (240s) should carry an `end` crop
  const allowedCroppedDays = new Set([26, 27, 55, 58, 62]);
  const seenNewWords = new Set();
  const seenVideoIds = new Set();
  for (let i = 0; i < V2_TOTAL_DAYS; i++) {
    const day = V2_CURRICULUM_DAYS[i];
    if (allowedCroppedDays.has(day.dayNumber)) {
      assert.ok(day.youtubeClip?.end > 0, `Long video Day ${day.dayNumber} must have an end crop`);
    } else {
      assert.equal(day.youtubeClip?.end, undefined, `Day ${day.dayNumber} video <= 4m should play full length (no end crop)`);
    }
    if (day.dayNumber >= 37) {
      for (const w of day.newWords) {
        const key = w.en.toLowerCase();
        assert.equal(seenNewWords.has(key), false, `Duplicate newWord "${w.en}" on Day ${day.dayNumber}`);
        seenNewWords.add(key);
      }
    } else {
      for (const w of day.newWords) seenNewWords.add(w.en.toLowerCase());
    }
    assert.equal(day.dayNumber, i + 1);
    assert.equal(day.newWords.length, 6, `Day ${day.dayNumber} must have 6 newWords`);
    assert.equal(day.miniChantLines.length, 4, `Day ${day.dayNumber} must have 4 miniChantLines`);
    assert.equal(day.questions.length, 8, `Day ${day.dayNumber} must have 8 questions`);
    assert.equal(day.sentenceBuilder.length, 3, `Day ${day.dayNumber} must have 3 sentenceBuilder items`);
    assert.equal(day.speakTargets.length, 4, `Day ${day.dayNumber} must have 4 speakTargets`);

    const isCheckpoint = (i + 1) % 6 === 0;
    assert.equal(Boolean(day.isCheckpoint), isCheckpoint, `Day ${day.dayNumber} checkpoint mismatch`);
    if (isCheckpoint) {
      assert.ok(day.praiseEpisodeId, `Checkpoint Day ${day.dayNumber} must have praiseEpisodeId`);
    }

    assert.ok(day.youtubeClip?.videoId, `Day ${day.dayNumber} missing YouTube videoId`);
    assert.equal(seenVideoIds.has(day.youtubeClip.videoId), false, `Duplicate YouTube videoId on Day ${day.dayNumber}`);
    seenVideoIds.add(day.youtubeClip.videoId);
  }
});

test('V2 Curriculum: 100% cumulative vocabulary enforcement across all 72 days', () => {
  for (const day of V2_CURRICULUM_DAYS) {
    const n = day.dayNumber;
    const assertKnown = (label, text) => {
      const unk = findUnknownTokensForDay(n, text);
      assert.deepEqual(unk, [], `Unknown tokens on Day ${n} (${label}): ${unk.join(', ')} in "${text}"`);
    };

    for (const w of day.newWords) {
      assertKnown('newWord.en', w.en);
      assertKnown('newWord.exampleEn', w.exampleEn);
    }
    for (const c of day.miniChantLines) {
      assertKnown('miniChantLines.en', c.en);
    }
    for (const q of day.questions) {
      assertKnown('q.promptEn', q.promptEn);
      if (q.audioPromptEn) assertKnown('q.audioPromptEn', q.audioPromptEn);
      assert.equal(q.options.length, 3, `Question ${q.id} must have 3 options`);
      assert.equal(q.options.filter((o) => o.isCorrect).length, 1, `Question ${q.id} must have 1 correct option`);
      for (const opt of q.options) {
        assertKnown('opt.textEn', opt.textEn);
      }
    }
    for (const sb of day.sentenceBuilder) {
      assertKnown('sentenceBuilder.fullEn', sb.fullEn);
      assert.equal(sb.targetWords.join(' '), sb.fullEn, `SentenceBuilder mismatch on Day ${n}: ${sb.id}`);
    }
    for (const st of day.speakTargets) {
      assertKnown('speakTargets.en', st.en);
    }
  }
});

test('V2 Curriculum: zero visual giveaways (no emojis or images on quiz options)', () => {
  const emojiRegex = /[\p{Extended_Pictographic}]/u;
  for (const day of V2_CURRICULUM_DAYS) {
    for (const q of day.questions) {
      for (const opt of q.options) {
        assert.equal(opt.emoji, undefined, `Option ${opt.id} in ${q.id} must not have emoji property`);
        assert.equal(opt.image, undefined, `Option ${opt.id} in ${q.id} must not have image property`);
        assert.equal(emojiRegex.test(opt.textEn || ''), false, `Option textEn in ${q.id} must not contain emojis: ${opt.textEn}`);
      }
    }
  }
});

test('V2 Curriculum: spiral review questions and warm-up items come strictly from Days 1..N-1', () => {
  assert.deepEqual(getWarmupItemsForDay(1, []), []);
  for (let n = 2; n <= V2_TOTAL_DAYS; n++) {
    const day = getV2DayByNumber(n);
    const reviewCount = day.questions.filter((q) => q.isReview).length;
    assert.ok(reviewCount >= 3, `Day ${n} must have at least 3 spiral review questions, got ${reviewCount}`);

    const priorVocab = getCumulativeVocabularySet(n - 1);
    const warmup = getWarmupItemsForDay(n, [
      { word: 'Red', emoji: '🔴', tr: 'Kırmızı', misses: 2 },
      { word: 'Grandmaster', emoji: '🏆', tr: 'Büyük Usta', misses: 5 }, // future word on early days
    ]);
    assert.equal(warmup.length, 3, `Day ${n} warm-up must return 3 items`);
    for (const item of warmup) {
      const unk = findUnknownTokensForDay(n - 1, item.en);
      assert.deepEqual(unk, [], `Warmup item "${item.en}" on Day ${n} must be taught in Days 1..${n - 1} (priorVocab size ${priorVocab.size})`);
    }
  }

  // Due review items rotate by dayNumber and respect future nextReviewAt
  const priorWords = [...getCumulativeVocabularySet(10)].slice(0, 6);
  const futureTime = Date.now() + 86_400_000;
  const dueList = priorWords.map((w, idx) => ({
    word: w,
    misses: 10 - idx,
    nextReviewAt: 0,
  }));
  dueList.push({
    word: [...getCumulativeVocabularySet(10)][6],
    misses: 99,
    nextReviewAt: futureTime,
  });

  const day11Warmup = getWarmupItemsForDay(11, dueList).map((x) => x.en.toLowerCase());
  const day12Warmup = getWarmupItemsForDay(12, dueList).map((x) => x.en.toLowerCase());
  assert.notDeepEqual(day11Warmup, day12Warmup, 'Warm-up words should rotate across consecutive days');
  assert.equal(day11Warmup.includes([...getCumulativeVocabularySet(10)][6].toLowerCase()), false, 'Future-scheduled word should not be forced as due');

  // Regression: warm-up cards never fall back to "I know the word ..." and match singular/plural + real sentences
  const day30Warmup = getWarmupItemsForDay(30, [
    { word: 'park', misses: 3 },
    { word: 'apples', misses: 2 },
    { word: 'key', misses: 2 },
  ]);
  assert.equal(day30Warmup.length, 3);
  for (const item of day30Warmup) {
    assert.equal(
      /i know the word/i.test(item.exampleEn || ''),
      false,
      `Warm-up for "${item.en}" must not use robotic fallback: ${item.exampleEn}`
    );
    assert.ok(
      typeof item.exampleEn === 'string' && item.exampleEn.trim().length > 0,
      `Warm-up for "${item.en}" should resolve to a real sentence from prior days`
    );
  }
  const applesItem = day30Warmup.find((x) => x.en.toLowerCase().startsWith('apple'));
  assert.ok(applesItem, 'Plural review word "apples" should resolve to prior "apple" card');
});

test('V2 Migration: preserves V1 progress, places Deniz at >= Day 7, saves backup, and keeps empty-device sync working', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  // 1. Fresh empty Deniz device: stars remain 0 and hasProgress() is false so Google auto-sync works
  const emptyMigrated = ensureV2JourneyState({ childName: 'Deniz', stars: 0, bricks: 4 }, storage);
  assert.equal(emptyMigrated.stars, 0);
  assert.equal(emptyMigrated.v2Journey.currentDayNumber, DEFAULT_DENIZ_START_DAY);
  assert.equal(emptyMigrated.v2Journey.completedDays['1'].migratedBaseline, true);
  assert.equal(emptyMigrated.v2Journey.completedDays['6'].migratedBaseline, true);
  storage.setItem(MAIN_KEY, JSON.stringify(emptyMigrated));
  assert.equal(hasProgress(captureProgress(storage)), false);

  // 2. Existing V1 Deniz device with stars + questProgress beyond Day 7
  store.clear();
  const v1State = {
    childName: 'Deniz',
    stars: 42,
    bricks: 12,
    streak: 5,
    masteredWords: ['c1', 'c2'],
    questProgress: {
      'day-1': { learn: true, song: true, quiz: true, speak: true },
      'level-2': { learn: true, song: true, quiz: true, speak: true }, // maps to Day 7
    },
  };
  storage.setItem(MAIN_KEY, JSON.stringify(v1State));
  const migratedDeniz = ensureV2JourneyState(v1State, storage);
  assert.equal(migratedDeniz.stars, 42);
  assert.equal(migratedDeniz.bricks, 12);
  assert.equal(migratedDeniz.streak, 5);
  assert.deepEqual(migratedDeniz.masteredWords, ['c1', 'c2']);
  assert.ok(storage.getItem('lego_english_v1_backup'), 'Must save raw V1 backup');
  assert.equal(migratedDeniz.v2Journey.completedDays['7'].stars, 3);
  assert.equal(migratedDeniz.v2Journey.currentDayNumber, 8);
});

test('V2 Cloud Sync: two devices completing different V2 days merge cleanly', () => {
  const baseState = ensureV2JourneyState({ childName: 'Deniz', stars: 10 });
  const devAState = completeV2DaySession(baseState, {
    dayNumber: 7,
    accuracy: 100,
    starsEarned: 10,
    earnedStickerId: 'gold_star_cup',
  });
  const devBState = completeV2DaySession(baseState, {
    dayNumber: 8,
    accuracy: 90,
    starsEarned: 10,
  });

  const snap = (s) => ({ version: 1, state: { stars: s.stars, v2Journey: s.v2Journey }, activity: {} });
  const merged = mergeProgress(snap(baseState), snap(devAState), snap(devBState));
  assert.equal(merged.state.v2Journey.completedDays['7'].accuracy, 100);
  assert.equal(merged.state.v2Journey.completedDays['8'].accuracy, 90);
});

test('V2 Cloud Sync: two devices buying different stickers merge cleanly and sum starsSpent', () => {
  const [stickerA, stickerB] = V2_STICKERS.filter((s) => s.costStars > 0);
  const baseState = ensureV2JourneyState({ childName: 'Deniz', stars: 200 });
  const devAState = purchaseV2ShopItem(baseState, {
    kind: 'sticker',
    itemId: stickerA.id,
    costStars: stickerA.costStars,
  });
  const devBState = purchaseV2ShopItem(baseState, {
    kind: 'sticker',
    itemId: stickerB.id,
    costStars: stickerB.costStars,
  });

  const snap = (s) => ({ version: 1, state: { stars: s.stars, v2Journey: s.v2Journey }, activity: {} });
  const merged = mergeProgress(snap(baseState), snap(devAState), snap(devBState));
  assert.ok(merged.state.v2Journey.ownedStickers.includes(stickerA.id));
  assert.ok(merged.state.v2Journey.ownedStickers.includes(stickerB.id));
  assert.ok(merged.state.v2Journey.placedStickers[stickerA.id]);
  assert.ok(merged.state.v2Journey.placedStickers[stickerB.id]);
  assert.equal(merged.state.v2Journey.starsSpent, stickerA.costStars + stickerB.costStars);
});

test('V2 Cloud Sync: two devices buying the same sticker still raises ProgressConflict', () => {
  const [stickerA] = V2_STICKERS.filter((s) => s.costStars > 0);
  const baseState = ensureV2JourneyState({ childName: 'Deniz', stars: 200 });
  const devAState = purchaseV2ShopItem(baseState, {
    kind: 'sticker',
    itemId: stickerA.id,
    costStars: stickerA.costStars,
  });
  const devBState = purchaseV2ShopItem(baseState, {
    kind: 'sticker',
    itemId: stickerA.id,
    costStars: stickerA.costStars,
  });

  const snap = (s) => ({ version: 1, state: { stars: s.stars, v2Journey: s.v2Journey }, activity: {} });
  assert.throws(() => mergeProgress(snap(baseState), snap(devAState), snap(devBState)), /Both devices changed/);
});

test('V2 Rewards, Star Shop, Pet Evolution, and Parent Placement work immutably', () => {
  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 50 });
  const initialAvailable = getAvailableStars(state);
  assert.equal(initialAvailable, 50 + state.v2Journey.bonusStars);

  // Purchase a sticker without reducing lifetime state.stars
  const sticker = V2_STICKERS.find((s) => s.costStars > 0);
  state = purchaseV2ShopItem(state, { kind: 'sticker', itemId: sticker.id, costStars: sticker.costStars });
  assert.equal(state.stars, 50);
  assert.equal(getAvailableStars(state), initialAvailable - sticker.costStars);
  assert.ok(state.v2Journey.ownedStickers.includes(sticker.id));
  assert.ok(state.v2Journey.placedStickers[sticker.id], 'Purchased sticker auto-pins to screen');

  // Toggle pin & move sticker
  const moved = movePinnedV2Sticker(state.v2Journey, sticker.id, { x: 40, y: 30 });
  assert.deepEqual(moved.placedStickers[sticker.id], { x: 40, y: 30 });
  const unpinned = togglePinV2Sticker(moved, sticker.id);
  assert.equal(unpinned.placedStickers[sticker.id], undefined);

  // Pet evolution & bonus stars & coupons
  assert.equal(getPetStageForXp(0).stage, 1);
  assert.equal(getPetStageForXp(280).stage, 5);
  assert.equal(getPetStageForXp(600).stage, 7);
  assert.equal(getPetStageForXp(800).stage, 8);
  assert.ok(getCapsuleStickerForDay(6, []));
  assert.ok(getCapsuleStickerForDay(39, []));
  assert.ok(getCapsuleStickerForDay(54, []));
  assert.ok(getCapsuleStickerForDay(72, []));
  assert.equal(getV2DayByNumber(72)?.isGrandFinale, true);

  // Completing Season 1 Finale (Day 36) advances seamlessly to Season 2 (Day 37)
  const day36Done = completeV2DaySession(
    { ...state, v2Journey: setV2PlacementDay(state.v2Journey, 36) },
    { dayNumber: 36, accuracy: 100, starsEarned: 10 }
  );
  assert.equal(day36Done.v2Journey.currentDayNumber, 37);

  const boosted = grantParentBonusStars(state.v2Journey, 15);
  assert.equal(boosted.bonusStars, state.v2Journey.bonusStars + 15);

  const placed = setV2PlacementDay(boosted, 15);
  assert.equal(placed.currentDayNumber, 15);
  assert.ok(placed.completedDays['14']);

  const coupon = V2_FAMILY_COUPONS[0];
  state = { ...state, stars: 500 };
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: coupon.id, costStars: coupon.costStars });
  const key = state.v2Journey.redeemedCoupons[0].key;
  const fulfilled = fulfillV2FamilyCoupon(state.v2Journey, key);
  assert.equal(fulfilled.redeemedCoupons[0].fulfilled, true);

  assert.equal(V2_BACKDROPS.length, 6);
  assert.equal(V2_PET_STAGES.length, 8);
  assert.equal(V2_PET_ITEMS.length, 6);
  assert.equal(V2_PRAISE_EPISODES.length, 12);

  // Verify rebalanced economy tiers (including 350..1000 high-tier stickers)
  for (const s of V2_STICKERS.filter((x) => x.costStars > 0)) {
    assert.ok(s.costStars >= 40 && s.costStars <= 1000, `Sticker ${s.id} costStars=${s.costStars} out of 40..1000 range`);
  }
  for (const c of V2_FAMILY_COUPONS) {
    assert.ok(c.costStars >= 300 && c.costStars <= 600, `Coupon ${c.id} costStars=${c.costStars} out of 300..600 range`);
  }
});

test('V2 Star Spending & Sticker Book: duplicate guards, pet XP, coupon re-claim, and UI state alignment', () => {
  assert.equal(VALID_KID_TABS.has('stickers'), true);

  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 200 });
  const startStars = getAvailableStars(state);

  // 1. Insufficient stars leaves state unchanged
  const tooExpensive = purchaseV2ShopItem(state, { kind: 'coupon', itemId: V2_FAMILY_COUPONS[0].id, costStars: 9999 });
  assert.equal(getAvailableStars(tooExpensive), startStars);
  assert.equal(tooExpensive.v2Journey.starsSpent, 0);

  // 2. Sticker purchase deducts once and prevents double-charge
  const shopSticker = V2_STICKERS.find((s) => s.costStars > 0);
  state = purchaseV2ShopItem(state, { kind: 'sticker', itemId: shopSticker.id, costStars: shopSticker.costStars });
  const afterSticker = getAvailableStars(state);
  assert.equal(afterSticker, startStars - shopSticker.costStars);
  const dupSticker = purchaseV2ShopItem(state, { kind: 'sticker', itemId: shopSticker.id, costStars: shopSticker.costStars });
  assert.equal(getAvailableStars(dupSticker), afterSticker);

  // 3. Pet treat ('petItem' and 'pet_item') deducts stars, adds XP, and allows repeated feeding
  const treat = V2_PET_ITEMS[0];
  const xpBefore = state.v2Journey.petXp;
  state = purchaseV2ShopItem(state, { kind: 'petItem', itemId: treat.id, costStars: treat.costStars, xpGain: treat.xpGain });
  assert.equal(state.v2Journey.petXp, xpBefore + treat.xpGain);
  state = purchaseV2ShopItem(state, { kind: 'pet_item', itemId: treat.id, costStars: treat.costStars });
  assert.equal(state.v2Journey.petXp, xpBefore + treat.xpGain * 2);

  // 4. Coupon prevents duplicate while unfulfilled, allows re-claim after fulfilled
  state = { ...state, stars: 1000 };
  const coupon = V2_FAMILY_COUPONS[0];
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: coupon.id, costStars: coupon.costStars });
  const countAfterFirst = state.v2Journey.redeemedCoupons.length;
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: coupon.id, costStars: coupon.costStars });
  assert.equal(state.v2Journey.redeemedCoupons.length, countAfterFirst);
  const key = state.v2Journey.redeemedCoupons.at(-1).key;
  state = { ...state, v2Journey: fulfillV2FamilyCoupon(state.v2Journey, key) };
  state = purchaseV2ShopItem(state, { kind: 'coupon', itemId: coupon.id, costStars: coupon.costStars });
  assert.equal(state.v2Journey.redeemedCoupons.length, countAfterFirst + 1);

  // 5. UI components must use placedStickers, never nonexistent pinnedStickers
  for (const file of [
    'src/components/StarShopModal.jsx',
    'src/components/StickerSceneBanner.jsx',
    'src/components/StickerBookPage.jsx',
  ]) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(src.includes('pinnedStickers'), false, `${file} must not reference nonexistent pinnedStickers`);
  }
});

test('Leo Progress Context: tracks current day, taught words, tricky words, and offline/dynamic greetings', () => {
  const ctx = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 7, completedDays: { 1: { stars: 3 }, 6: { stars: 3 } } },
    reviewItems: [
      { word: 'Red', misses: 2 },
      { word: 'Grandmaster', misses: 5 }, // Day 36 future word should be filtered out on Day 7
    ],
    personalNotes: 'Loves Lego',
    childName: 'Deniz',
  });
  assert.equal(ctx.currentDayNumber, 7);
  assert.ok(ctx.todayWords.length === 6);
  assert.ok(ctx.trickyWords.includes('Red'));
  assert.equal(ctx.trickyWords.includes('Grandmaster'), false, 'Future untaught words must not appear in trickyWords');
  assert.ok(ctx.promptContext.includes(`Day 7 of ${V2_TOTAL_DAYS}`));

  const greeting = buildDynamicLeoGreeting({ childName: 'Deniz', learningContext: ctx });
  assert.ok(greeting.includes('Deniz'), 'Greeting should address child by name');
  assert.equal(/Day \d+/i.test(greeting), false, 'Greeting should sound like a friend, not announce Day X');

  const offlineReply = getOfflineLeoResponse('something random', 'Deniz', 'free', 0, ctx);
  assert.ok(offlineReply.replyEn.includes('Day 7'));
});

test('V2 Audio Integrity: 100% of V2 curriculum & Deniz Praise Cinema clips exist in manifest.json on disk', () => {
  const manifest = JSON.parse(fs.readFileSync('public/audio/manifest.json', 'utf8'));
  const lowerMap = new Map();
  const noPunctMap = new Map();
  for (const [k, asset] of Object.entries(manifest)) {
    const lk = k.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').toLowerCase();
    lowerMap.set(lk, asset);
    const noPunct = lk.replace(/[.,!?:;]+$/g, '');
    if (!noPunctMap.has(noPunct)) noPunctMap.set(noPunct, asset);
  }

  const assertAudio = (phrase, ctx) => {
    const clean = cleanTextForTTS(phrase);
    if (!clean) return;
    const lk = `en:${clean}`.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').toLowerCase();
    const asset = manifest[`en:${clean}`] || lowerMap.get(lk) || noPunctMap.get(lk.replace(/[.,!?:;]+$/g, ''));
    assert.ok(asset, `Missing V2 audio for [${ctx}]: "${clean}"`);
    const m4a = path.join('public', `${asset}.m4a`);
    assert.ok(fs.existsSync(m4a), `Missing V2 .m4a file: ${m4a}`);
    assert.ok(fs.statSync(m4a).size > 200, `Empty V2 .m4a file: ${m4a}`);
  };

  for (const day of V2_CURRICULUM_DAYS) {
    assertAudio(day.titleEn, `Day ${day.dayNumber} title`);
    for (const w of day.newWords) {
      assertAudio(w.en, `Day ${day.dayNumber} word`);
      assertAudio(w.exampleEn, `Day ${day.dayNumber} example`);
    }
    for (const c of day.miniChantLines) assertAudio(c.en, `Day ${day.dayNumber} chant`);
    for (const q of day.questions) {
      assertAudio(q.promptEn, `Day ${day.dayNumber} prompt`);
      if (q.audioPromptEn) assertAudio(q.audioPromptEn, `Day ${day.dayNumber} audioPrompt`);
      for (const opt of q.options) assertAudio(opt.textEn, `Day ${day.dayNumber} opt`);
    }
    for (const sb of day.sentenceBuilder) assertAudio(sb.fullEn, `Day ${day.dayNumber} sb`);
    for (const st of day.speakTargets) assertAudio(st.en, `Day ${day.dayNumber} speak`);
  }

  for (const ep of V2_PRAISE_EPISODES) {
    for (const sc of ep.scenes) {
      assertAudio(sc.narrationEn, `Praise ${ep.id} ${sc.sceneId}`);
    }
  }
});

test('V2 Season 2 Guards: translations, action challenges, praise themes, clamping, and full-length YouTube', () => {
  // 1. All 72 days: zero duplicate newWords + complete TR/DE translations
  const seenNewWords = new Set();
  for (const day of V2_CURRICULUM_DAYS) {
    assert.ok(day.titleTr?.trim(), `Day ${day.dayNumber} missing titleTr`);
    assert.ok(day.grammarSpotlight?.ruleTr?.trim(), `Day ${day.dayNumber} missing grammarSpotlight.ruleTr`);
    assert.ok(day.grammarSpotlight?.ruleDe?.trim(), `Day ${day.dayNumber} missing grammarSpotlight.ruleDe`);
    for (const w of day.newWords) {
      const k = w.en.toLowerCase();
      assert.equal(seenNewWords.has(k), false, `Duplicate newWord "${w.en}" on Day ${day.dayNumber}`);
      seenNewWords.add(k);
      assert.ok(w.tr?.trim(), `Word ${w.id} missing tr`);
      assert.ok(w.de?.trim(), `Word ${w.id} missing de`);
      assert.ok(w.exampleTr?.trim(), `Word ${w.id} missing exampleTr`);
      assert.ok(w.exampleDe?.trim(), `Word ${w.id} missing exampleDe`);
    }
  }

  // 2. All V2_ACTION_CHALLENGES use supported animations & valid day numbers
  const validAnimations = new Set([
    'dance', 'jump', 'run', 'swim', 'read', 'sleep', 'fly', 'clap', 'spin', 'sing', 'wind', 'sun', 'rain', 'snow',
  ]);
  for (const [dayKey, challenge] of Object.entries(V2_ACTION_CHALLENGES)) {
    const dayNum = Number(dayKey);
    assert.ok(dayNum >= 1 && dayNum <= V2_TOTAL_DAYS, `Action challenge day ${dayKey} out of range`);
    assert.ok(Array.isArray(challenge.rounds) && challenge.rounds.length > 0, `Action challenge Day ${dayKey} has no rounds`);
    for (const round of challenge.rounds) {
      assert.equal(validAnimations.has(round.animation), true, `Unsupported animation "${round.animation}" on Day ${dayKey}`);
      assert.ok(Array.isArray(round.acceptedKeywords) && round.acceptedKeywords.length > 0, `Missing acceptedKeywords on ${round.id}`);
      assert.ok(round.hintTr?.trim(), `Missing hintTr on ${round.id}`);
      assert.ok(round.hintDe?.trim(), `Missing hintDe on ${round.id}`);
    }
  }

  // 3. All V2_PRAISE_EPISODES match checkpoint days & valid stageTheme gradients
  const validThemes = new Set([
    'sunrise', 'sparkle', 'dragon', 'trophy', 'arena', 'bounce', 'swish',
    'stage', 'music', 'builder', 'space', 'moon', 'turbo', 'castle', 'crown',
  ]);
  for (const ep of V2_PRAISE_EPISODES) {
    const day = getV2DayByNumber(ep.unlockDay);
    assert.ok(day, `Praise episode ${ep.id} unlockDay ${ep.unlockDay} not found`);
    assert.equal(day.isCheckpoint, true, `Praise episode ${ep.id} unlockDay ${ep.unlockDay} must be a checkpoint`);
    assert.equal(day.praiseEpisodeId, ep.id, `Checkpoint Day ${ep.unlockDay} praiseEpisodeId mismatch`);
    for (const sc of ep.scenes) {
      assert.equal(validThemes.has(sc.stageTheme), true, `Invalid stageTheme "${sc.stageTheme}" in ${ep.id}/${sc.sceneId}`);
    }
  }

  // 4. Clamping & full-length YouTube / no hardcoded 36 guards
  assert.equal(clampV2DayNumber(0), 1);
  assert.equal(clampV2DayNumber(72), 72);
  assert.equal(clampV2DayNumber(99), 72);

  const base = ensureV2JourneyState({ childName: 'Deniz', stars: 100 });
  const day72Done = completeV2DaySession(
    { ...base, v2Journey: setV2PlacementDay(base.v2Journey, 72) },
    { dayNumber: 72, accuracy: 100, starsEarned: 12 }
  );
  assert.equal(day72Done.v2Journey.currentDayNumber, 72, 'Completing Day 72 must stay clamped at 72');

  const sessionSrc = fs.readFileSync('src/components/V2DailySession.jsx', 'utf8');
  assert.equal(sessionSrc.includes('day.youtubeClip.end || 60'), false, 'V2DailySession must not default YouTube end crop to 60s');

  for (const file of [
    'src/components/Navbar.jsx',
    'src/components/V2JourneyHub.jsx',
    'src/components/ParentDashboard.jsx',
    'src/utils/leoProgressContext.js',
  ]) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(src.includes('Math.min(36,'), false, `${file} must not hardcode Math.min(36,)`);
    assert.equal(src.includes('/36'), false, `${file} must not hardcode /36`);
    assert.equal(src.includes('of 36'), false, `${file} must not hardcode "of 36"`);
  }
});
