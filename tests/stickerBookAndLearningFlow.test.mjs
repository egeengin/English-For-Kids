import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { V2_STICKERS, V2_BACKDROPS, V2_PET_STAGES } from '../src/data/v2RewardsData.js';
import {
  isUltraSticker,
  personalizeStickerLine,
  clampStageCoord,
  getStickerProgressStats,
  filterStickers,
  sortStickers,
  getAutoArrangeLayout,
  buildSceneStoryEn,
  pickStickerQuizRound,
  getBackdropImageUrl,
  renderSceneSnapshotCanvas,
} from '../src/utils/stickerBookHelpers.js';
import {
  V2_SESSION_PET_XP,
  ensureV2JourneyState,
  completeV2DaySession,
  movePinnedV2Sticker,
  updateV2StickerTransform,
  replacePlacedV2Stickers,
  normalizeWordResultPayload,
} from '../src/utils/v2Migration.js';
import { mergeProgress } from '../src/utils/familyProgress.js';
import {
  recordMissedWord,
  recordMasteredWord,
  getReviewWords,
  getAllReviewItems,
  getDueReviewCount,
  getWeeklySummary,
  clearReviewTracker,
} from '../src/utils/reviewTracker.js';

function withMockLocalStorage(fn) {
  const store = new Map();
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
  };
  try {
    return fn(store);
  } finally {
    globalThis.window = prevWindow;
  }
}

test('StickerBook helpers: ultra detection, personalization, clamping, and progress stats', () => {
  assert.equal(isUltraSticker({ costStars: 349 }), false);
  assert.equal(isUltraSticker({ costStars: 350 }), true);
  assert.equal(personalizeStickerLine('Go Deniz! Deniz rocks!', 'Aylin'), 'Go Aylin! Aylin rocks!');
  assert.equal(personalizeStickerLine('Hi Deniz!', ''), 'Hi Deniz!');

  assert.equal(clampStageCoord(-10, 'x'), 8);
  assert.equal(clampStageCoord(120, 'x'), 92);
  assert.equal(clampStageCoord(2, 'y'), 16);
  assert.equal(clampStageCoord(99, 'y'), 84);
  assert.equal(clampStageCoord(Number.NaN, 'x'), 50);

  const ownedSample = ['founder_brick', 'shop_royal_crown'];
  const stats = getStickerProgressStats(ownedSample, V2_STICKERS);
  assert.equal(stats.owned, 2);
  assert.equal(stats.total, V2_STICKERS.length);
  assert.equal(stats.byRarity.starter.owned, 1);
  assert.equal(stats.byRarity.ultra.owned, 1);
  assert.ok(stats.byRarity.ultra.total >= 5);
  assert.ok(stats.pct > 0 && stats.pct <= 100);
});

test('StickerBook helpers: filtering, search, sorting, auto-arrange, story builder, and quiz round', () => {
  const ownedSet = new Set(['founder_brick', 'leo_pal', 'shop_royal_crown']);
  const placedMap = { founder_brick: { x: 20, y: 30, scale: 'lg', flip: true } };

  assert.equal(filterStickers(V2_STICKERS, { filter: 'owned', ownedSet, placedMap }).length, 3);
  assert.equal(filterStickers(V2_STICKERS, { filter: 'placed', ownedSet, placedMap }).length, 1);
  assert.ok(filterStickers(V2_STICKERS, { filter: 'ultra', ownedSet, placedMap }).length >= 5);
  assert.ok(filterStickers(V2_STICKERS, { filter: 'drops', ownedSet, placedMap }).length >= 20);
  const searched = filterStickers(V2_STICKERS, { query: 'crown', ownedSet, placedMap });
  assert.ok(searched.some((s) => s.id === 'shop_royal_crown'));

  const byPriceAsc = sortStickers(V2_STICKERS, 'price-asc');
  assert.ok((byPriceAsc[0].costStars || 0) <= (byPriceAsc.at(-1).costStars || 0));
  const byPriceDesc = sortStickers(V2_STICKERS, 'price-desc');
  assert.ok((byPriceDesc[0].costStars || 0) >= (byPriceDesc.at(-1).costStars || 0));
  const byRarity = sortStickers(V2_STICKERS, 'rarity');
  assert.equal(byRarity[0].rarity, 'legendary');
  const byName = sortStickers(V2_STICKERS, 'name');
  assert.ok(byName[0].titleEn.localeCompare(byName[1].titleEn) <= 0);

  const arranged = getAutoArrangeLayout(['founder_brick', 'leo_pal'], placedMap);
  assert.equal(arranged.founder_brick.scale, 'lg');
  assert.equal(arranged.founder_brick.flip, true);
  assert.ok(arranged.leo_pal.x >= 8 && arranged.leo_pal.x <= 92);

  assert.ok(buildSceneStoryEn({ backdropTitle: 'Space Station', placedIds: [], stickers: V2_STICKERS, childName: 'Deniz' }).includes('Place some stickers'));
  assert.ok(buildSceneStoryEn({ backdropTitle: 'Treehouse Club', placedIds: ['founder_brick'], stickers: V2_STICKERS, childName: 'Deniz' }).includes('Founder Brick'));
  assert.ok(buildSceneStoryEn({ backdropTitle: 'Treehouse Club', placedIds: ['founder_brick', 'leo_pal'], stickers: V2_STICKERS, childName: 'Aylin' }).includes('Aylin plays with Founder Brick and Leo the Pal'));
  const manyIds = V2_STICKERS.slice(0, 7).map((s) => s.id);
  assert.ok(buildSceneStoryEn({ backdropTitle: 'Dino Jungle', placedIds: manyIds, stickers: V2_STICKERS, childName: 'Deniz' }).includes('2 more friends'));

  assert.equal(pickStickerQuizRound([V2_STICKERS[0]], 0), null);
  const ownedObjs = V2_STICKERS.slice(0, 4);
  const round = pickStickerQuizRound(ownedObjs, 2, 'Aylin');
  assert.ok(round);
  assert.equal(round.options.length, 3);
  assert.ok(round.options.some((o) => o.id === round.target.id));
  assert.equal(round.clueEn.toLowerCase().includes(round.target.titleEn.toLowerCase()), false, 'Clue must mask target title');
  const leoRound = pickStickerQuizRound([V2_STICKERS[0], V2_STICKERS[1], V2_STICKERS[2]], 1, 'Deniz');
  assert.equal(leoRound.target.id, 'leo_pal');
  assert.equal(/\bleo\b/i.test(leoRound.clueEn), false, 'Clue must mask distinctive word "Leo"');
  assert.equal(renderSceneSnapshotCanvas({ placedEntries: [] }), null);
});

test('Sticker transforms, undo replace, session pet XP parity, and cloud merge', () => {
  let state = ensureV2JourneyState({ childName: 'Deniz', stars: 100 });
  const xpBefore = state.v2Journey.petXp;
  state = completeV2DaySession(state, { dayNumber: 7, accuracy: 95, starsEarned: 12 });
  assert.equal(state.v2Journey.petXp, xpBefore + V2_SESSION_PET_XP);
  assert.equal(V2_SESSION_PET_XP, 15);

  const transformed = updateV2StickerTransform(state.v2Journey, 'founder_brick', { scale: 'lg', flip: true });
  assert.equal(transformed.placedStickers.founder_brick.scale, 'lg');
  assert.equal(transformed.placedStickers.founder_brick.flip, true);
  // Invalid values are ignored
  const ignored = updateV2StickerTransform(transformed, 'founder_brick', { scale: 'huge', flip: 'yes' });
  assert.equal(ignored.placedStickers.founder_brick.scale, 'lg');
  assert.equal(ignored.placedStickers.founder_brick.flip, true);

  // Moving preserves scale & flip
  const moved = movePinnedV2Sticker(transformed, 'founder_brick', { x: 42, y: 66 });
  assert.deepEqual(moved.placedStickers.founder_brick, { x: 42, y: 66, scale: 'lg', flip: true });

  // Bulk replace (Clear / Undo / Place All)
  const cleared = replacePlacedV2Stickers(moved, {});
  assert.deepEqual(cleared.placedStickers, {});
  assert.equal(Object.keys(moved.placedStickers).length > 0, true);

  // Cloud merge handles two devices transforming different stickers cleanly
  const base = ensureV2JourneyState({ childName: 'Deniz', stars: 50 });
  const devA = { ...base, v2Journey: updateV2StickerTransform(base.v2Journey, 'founder_brick', { scale: 'lg' }) };
  const devB = { ...base, v2Journey: updateV2StickerTransform(base.v2Journey, 'leo_pal', { flip: true }) };
  const snap = (s) => ({ version: 1, state: { stars: s.stars, v2Journey: s.v2Journey }, activity: {} });
  const merged = mergeProgress(snap(base), snap(devA), snap(devB));
  assert.equal(merged.state.v2Journey.placedStickers.founder_brick.scale, 'lg');
  assert.equal(merged.state.v2Journey.placedStickers.leo_pal.flip, true);
});

test('normalizeWordResultPayload handles both V1 GameArena and V2 DailySession payloads', () => {
  assert.equal(normalizeWordResultPayload(null), null);
  assert.equal(normalizeWordResultPayload({}), null);

  const v1 = normalizeWordResultPayload({ wordId: 'apple', isMastered: true });
  assert.equal(v1.wordId, 'apple');
  assert.equal(v1.isMastered, true);

  const v2 = normalizeWordResultPayload({
    word: 'Rocket',
    isCorrect: false,
    question: { promptEn: 'What flies to space?', promptTr: 'Uzaya ne uçar?', audioPromptEn: 'Rocket flies high' },
  });
  assert.equal(v2.wordId, 'Rocket');
  assert.equal(v2.word, 'Rocket');
  assert.equal(v2.isMastered, false);
  assert.equal(v2.tr, 'Uzaya ne uçar?');
  assert.equal(v2.phraseEn, 'Rocket flies high');
});

test('reviewTracker: case-insensitive deduplication and 1d -> 3d -> 7d SRS intervals', () => {
  withMockLocalStorage(() => {
    clearReviewTracker();
    recordMissedWord('Apple', '🍎', 'Elma');
    recordMissedWord('apple', '🍎', 'Elma');
    let all = getAllReviewItems();
    assert.equal(all.length, 1, 'Case variants must deduplicate into one record');
    assert.equal(all[0].misses, 2);
    assert.equal(all[0].streak, 0);
    assert.equal(getDueReviewCount(), 1);

    // Master once decrements misses from 2 to 1 (still due now)
    recordMasteredWord('APPLE', '🍎', 'Elma');
    all = getAllReviewItems();
    assert.equal(all[0].misses, 1);
    assert.equal(all[0].streak, 0);
    assert.equal(getDueReviewCount(), 1);

    // Second master clears misses -> streak 1 (+1 day)
    const before = Date.now();
    recordMasteredWord('apple', '🍎', 'Elma');
    all = getAllReviewItems();
    assert.equal(all[0].misses, 0);
    assert.equal(all[0].streak, 1);
    assert.ok(all[0].nextReviewAt >= before + 23 * 3600 * 1000);
    assert.equal(getDueReviewCount(), 0);

    // Streak 2 -> +3 days, Streak 3 -> +7 days
    recordMasteredWord('Apple', '🍎', 'Elma');
    assert.equal(getAllReviewItems()[0].streak, 2);
    recordMasteredWord('apple', '🍎', 'Elma');
    all = getAllReviewItems();
    assert.equal(all[0].streak, 3);
    assert.ok(all[0].nextReviewAt >= before + 6 * 24 * 3600 * 1000);

    // Custom word deduplication
    const words = getReviewWords(5, [{ word: 'APPLE', translation: 'Elma' }, { word: 'Comet', translation: 'Kuyruklu yıldız' }]);
    assert.equal(words.some((w) => w.word.toLowerCase() === 'apple' && w.isCustom), false);
    assert.equal(words.some((w) => w.word === 'Comet' && w.isCustom), true);

    const summary = getWeeklySummary();
    assert.equal(summary.practicedCount, 1);
    assert.equal(summary.masteredWords.length, 1);
  });
});

test('UI Regression Guards: StarShop stage count, StickerBook features, Banner no-teleport, V2DailySession fixes', () => {
  const starShop = fs.readFileSync('src/components/StarShopModal.jsx', 'utf8');
  assert.equal(starShop.includes('/ 5'), false, 'StarShopModal must not hardcode Stage X / 5');
  assert.ok(starShop.includes('V2_PET_STAGES.length'), 'StarShopModal must use V2_PET_STAGES.length');
  assert.ok(V2_PET_STAGES.length === 8);

  const banner = fs.readFileSync('src/components/StickerSceneBanner.jsx', 'utf8');
  assert.equal(banner.includes('CYCLE_POSITIONS'), false, 'StickerSceneBanner must not randomly teleport stickers on tap');
  assert.ok(banner.includes('SceneBackdropDecor'), 'StickerSceneBanner must use SceneBackdropDecor');
  assert.ok(banner.includes('setPointerCapture'), 'StickerSceneBanner must use pointer capture for smooth dragging');

  const book = fs.readFileSync('src/components/StickerBookPage.jsx', 'utf8');
  assert.ok(book.includes('Find the Sticker'), 'StickerBookPage must include listening quest game');
  assert.ok(book.includes('Tell Story'), 'StickerBookPage must include scene storytelling');
  assert.ok(book.includes('Save Card'), 'StickerBookPage must include PNG postcard export');
  assert.ok(book.includes('Undo'), 'StickerBookPage must include undo support');
  assert.ok(book.includes('V2_PET_STAGES.length'), 'StickerBookPage must display dynamic Sparky stage total');

  const app = fs.readFileSync('src/App.jsx', 'utf8');
  assert.ok(app.includes('normalizeWordResultPayload'), 'App.jsx must normalize V1/V2 word result payloads');
  assert.ok(app.includes('recordMissedWord') && app.includes('recordMasteredWord'), 'App.jsx must feed V2 answers into reviewTracker');
  assert.ok(app.includes('petXpGained: V2_SESSION_PET_XP'), 'App.jsx must use V2_SESSION_PET_XP constant');

  const session = fs.readFileSync('src/components/V2DailySession.jsx', 'utf8');
  assert.equal(session.includes('Say these 4 phrases out loud!'), false, 'V2DailySession must not hardcode 4 speak phrases');
  assert.ok(session.includes('Knew It!'), 'V2DailySession warm-up must offer honest self-rating');
  assert.ok(session.includes('💡 Hint'), 'V2DailySession build step must include Hint button');
});

test('Sticker Book backdrops: all 6 real WebP scene illustrations exist on disk and are wired into UI', () => {
  assert.equal(V2_BACKDROPS.length, 6);
  for (const bd of V2_BACKDROPS) {
    assert.ok(bd.imagePath, `Backdrop ${bd.id} missing imagePath`);
    const diskPath = `public/${bd.imagePath}`;
    assert.equal(fs.existsSync(diskPath), true, `Missing backdrop image on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 20_000, `Backdrop image ${diskPath} looks unexpectedly small (${stat.size} bytes)`);
    assert.ok(getBackdropImageUrl(bd).endsWith(bd.imagePath));
    assert.ok(getBackdropImageUrl(bd.id).endsWith(`images/backdrops/${bd.id}.webp`));
  }

  const decor = fs.readFileSync('src/components/SceneBackdropDecor.jsx', 'utf8');
  assert.ok(decor.includes('getBackdropImageUrl'), 'SceneBackdropDecor must load real backdrop image');
  assert.ok(decor.includes('<img'), 'SceneBackdropDecor must render full-bleed <img>');

  const book = fs.readFileSync('src/components/StickerBookPage.jsx', 'utf8');
  assert.ok(book.includes('backdropImage'), 'StickerBookPage must pass backdropImage to postcard exporter');
  assert.ok(book.includes('thumbUrl'), 'StickerBookPage switcher must show thumbnail previews');

  const shop = fs.readFileSync('src/components/StarShopModal.jsx', 'utf8');
  assert.ok(shop.includes('getBackdropImageUrl'), 'StarShopModal must show real backdrop thumbnail previews');
});
