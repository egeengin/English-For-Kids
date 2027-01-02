import { V2_DAY_SCHEDULE, V2_TOTAL_DAYS } from '../data/v2WordSchedule.js';
import { V2_PET_ITEMS, V2_STICKERS } from '../data/v2RewardsData.js';

export const DEFAULT_DENIZ_START_DAY = 7;
export const V2_SESSION_PET_XP = 15;
const V1_BACKUP_KEY = 'lego_english_v1_backup';
const MAX_DAY_NUMBER = V2_TOTAL_DAYS;

const DEFAULT_OWNED_STICKERS = ['founder_brick', 'leo_pal', 'sunny_explorer'];
const DEFAULT_PLACED_STICKERS = {
  founder_brick: { x: 26, y: 38 },
  leo_pal: { x: 52, y: 36 },
  sunny_explorer: { x: 78, y: 38 },
};

function clampDay(day) {
  const num = Number(day);
  if (!Number.isFinite(num)) return 1;
  return Math.max(1, Math.min(MAX_DAY_NUMBER, Math.trunc(num)));
}

function isQuizPassed(entry) {
  if (typeof entry === 'number') return entry >= 50;
  if (!entry || typeof entry !== 'object') return false;
  if (typeof entry.total === 'number' && entry.total > 0) {
    return ((entry.correct ?? entry.score ?? 0) / entry.total) >= 0.5;
  }
  if (typeof entry.accuracy === 'number') return entry.accuracy >= 50;
  if (typeof entry.score === 'number') return entry.score >= 50;
  return entry.correct === true;
}

function isStage1DiscoveryDone(discoveryResults) {
  const stage1 = discoveryResults?.['stage-1'];
  if (!stage1) return false;
  if (Array.isArray(stage1)) return stage1.length >= 5;
  if (typeof stage1 === 'number') return stage1 >= 5;
  if (typeof stage1 === 'object') {
    return (stage1.answered || 0) >= 5 || (stage1.total || 0) >= 5 || Object.keys(stage1).length >= 5;
  }
  return false;
}

function hasLegacyProgress(state) {
  if (!state || typeof state !== 'object') return false;
  return (
    (state.stars || 0) > 0 ||
    Object.keys(state.questProgress || {}).length > 0 ||
    Object.keys(state.dailyQuizAnswers || {}).length > 0 ||
    Object.keys(state.discoveryResults || {}).length > 0
  );
}

function mergeLegacyCompletions(state, existingCompletedDays = {}) {
  const completedDays = { ...existingCompletedDays };
  const questProgress = state?.questProgress || {};
  const dailyQuizAnswers = state?.dailyQuizAnswers || {};

  for (const day of V2_DAY_SCHEDULE) {
    if (completedDays[day.dayNumber]) continue;
    const legacyIds = Array.isArray(day.legacyIds) ? day.legacyIds : [];
    const isCompleted = legacyIds.some((legacyId) => {
      const qp = questProgress[legacyId];
      const questDone = Boolean(qp?.learn && qp?.song && qp?.quiz && qp?.speak);
      const quizDone = isQuizPassed(dailyQuizAnswers[legacyId]);
      return questDone || quizDone;
    });
    if (isCompleted) {
      completedDays[day.dayNumber] = { stars: 3, accuracy: 100, migratedFromV1: true };
    }
  }

  if (isStage1DiscoveryDone(state?.discoveryResults)) {
    for (let d = 1; d <= 6; d += 1) {
      if (!completedDays[d]) {
        completedDays[d] = { stars: 3, accuracy: 100, migratedFromV1: true };
      }
    }
  }

  return completedDays;
}

function findFirstUncompletedDay(completedDays, minDay = 1) {
  for (let d = minDay; d <= MAX_DAY_NUMBER; d += 1) {
    if (!completedDays[d]) return d;
  }
  return MAX_DAY_NUMBER;
}

export function ensureV2JourneyState(state, storage = null) {
  const safeState = state && typeof state === 'object' ? state : {};
  const hasV1 = hasLegacyProgress(safeState);
  const isFirstMigration = safeState.v2Journey?.schemaVersion !== 2;

  if (isFirstMigration && hasV1 && storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function') {
    try {
      if (storage.getItem(V1_BACKUP_KEY) === null) {
        storage.setItem(V1_BACKUP_KEY, JSON.stringify(safeState));
      }
    } catch {
      // Ignore storage quota or access errors during backup
    }
  }

  const existingV2 = safeState.v2Journey && typeof safeState.v2Journey === 'object' ? safeState.v2Journey : {};
  const completedDays = mergeLegacyCompletions(safeState, existingV2.completedDays || {});

  const isDeniz = !safeState.childName || safeState.childName.trim().toLowerCase() === 'deniz';
  if (isDeniz) {
    for (let d = 1; d <= 6; d += 1) {
      if (!completedDays[d]) {
        completedDays[d] = { stars: 3, accuracy: 100, migratedBaseline: true };
      }
    }
  }

  let currentDayNumber;
  if (!isFirstMigration && existingV2.currentDayNumber) {
    currentDayNumber = clampDay(existingV2.currentDayNumber);
  } else if (isDeniz) {
    currentDayNumber = clampDay(findFirstUncompletedDay(completedDays, DEFAULT_DENIZ_START_DAY));
  } else {
    currentDayNumber = hasV1 || Object.keys(completedDays).length > 0
      ? clampDay(findFirstUncompletedDay(completedDays, 1))
      : 1;
  }

  const completedCount = Object.keys(completedDays).length;
  const baseOwnedStickers = Array.isArray(existingV2.ownedStickers)
    ? existingV2.ownedStickers
    : [...DEFAULT_OWNED_STICKERS];
  const ownedStickerSet = new Set(baseOwnedStickers);
  for (const sticker of V2_STICKERS) {
    if (sticker.dropDay != null && completedDays[sticker.dropDay]) {
      ownedStickerSet.add(sticker.id);
    }
  }
  const minEarnedPetXp = completedCount * 10;
  const rawPetXp = typeof existingV2.petXp === 'number' ? existingV2.petXp : (hasV1 ? 30 : 0);

  const v2Journey = {
    schemaVersion: 2,
    currentDayNumber,
    completedDays,
    daySteps: existingV2.daySteps && typeof existingV2.daySteps === 'object' ? existingV2.daySteps : {},
    ownedStickers: [...ownedStickerSet],
    placedStickers: existingV2.placedStickers && typeof existingV2.placedStickers === 'object'
      ? existingV2.placedStickers
      : { ...DEFAULT_PLACED_STICKERS },
    activeBackdrop: typeof existingV2.activeBackdrop === 'string' ? existingV2.activeBackdrop : 'treehouse',
    ownedBackdrops: Array.isArray(existingV2.ownedBackdrops) ? existingV2.ownedBackdrops : ['treehouse'],
    unlockedEpisodes: Array.isArray(existingV2.unlockedEpisodes) ? existingV2.unlockedEpisodes : ['ep-1'],
    petXp: Math.max(rawPetXp, minEarnedPetXp),
    ownedPetItems: Array.isArray(existingV2.ownedPetItems) ? existingV2.ownedPetItems : [],
    redeemedCoupons: Array.isArray(existingV2.redeemedCoupons) ? existingV2.redeemedCoupons : [],
    bonusStars: typeof existingV2.bonusStars === 'number' ? existingV2.bonusStars : (hasV1 ? 25 : 15),
    starsSpent: typeof existingV2.starsSpent === 'number' ? existingV2.starsSpent : 0,
    welcomeSeen: typeof existingV2.welcomeSeen === 'boolean' ? existingV2.welcomeSeen : false,
  };

  return {
    ...safeState,
    v2Journey,
  };
}

export function getAvailableStars(state) {
  return Math.max(0, (state?.stars || 0) + (state?.v2Journey?.bonusStars || 0) - (state?.v2Journey?.starsSpent || 0));
}

export function markV2DayStep(v2Journey, dayNumber, stepKey) {
  const safe = v2Journey || {};
  const daySteps = safe.daySteps || {};
  const currentDaySteps = daySteps[dayNumber] || {};
  return {
    ...safe,
    daySteps: {
      ...daySteps,
      [dayNumber]: {
        ...currentDaySteps,
        [stepKey]: true,
      },
    },
  };
}

export function completeV2DaySession(state, { dayNumber, accuracy = 100, starsEarned = 0, earnedStickerId = null, unlockedEpisodeId = null }) {
  const ensured = ensureV2JourneyState(state);
  const v2 = ensured.v2Journey;
  const prevEntry = v2.completedDays?.[dayNumber];
  const nextCompletedDays = {
    ...(v2.completedDays || {}),
    [dayNumber]: {
      stars: Math.max(prevEntry?.stars || 0, starsEarned || 0),
      accuracy: Math.max(prevEntry?.accuracy || 0, accuracy || 0),
      completedAt: new Date().toISOString(),
    },
  };

  const ownedStickers = earnedStickerId && !v2.ownedStickers.includes(earnedStickerId)
    ? [...v2.ownedStickers, earnedStickerId]
    : v2.ownedStickers;

  const unlockedEpisodes = unlockedEpisodeId && !v2.unlockedEpisodes.includes(unlockedEpisodeId)
    ? [...v2.unlockedEpisodes, unlockedEpisodeId]
    : v2.unlockedEpisodes;

  const nextDayNumber = dayNumber >= (v2.currentDayNumber || 1)
    ? clampDay(dayNumber + 1)
    : v2.currentDayNumber;

  return {
    ...ensured,
    stars: (ensured.stars || 0) + (starsEarned || 0),
    v2Journey: {
      ...v2,
      currentDayNumber: nextDayNumber,
      completedDays: nextCompletedDays,
      ownedStickers,
      unlockedEpisodes,
      petXp: (v2.petXp || 0) + V2_SESSION_PET_XP,
    },
  };
}

export function setV2PlacementDay(v2Journey, targetDayNumber) {
  const safe = v2Journey || {};
  const target = clampDay(targetDayNumber);
  const completedDays = { ...(safe.completedDays || {}) };
  for (let d = 1; d < target; d += 1) {
    if (!completedDays[d]) {
      completedDays[d] = { stars: 3, accuracy: 100, migratedBaseline: true };
    }
  }
  return {
    ...safe,
    currentDayNumber: target,
    completedDays,
  };
}

export function purchaseV2ShopItem(state, { kind, itemId, costStars = 0, xpGain = null }) {
  const ensured = ensureV2JourneyState(state);
  const normalizedKind = kind === 'petItem' ? 'pet_item' : kind;
  const cost = Math.max(0, Number(costStars) || 0);
  if (!itemId || getAvailableStars(ensured) < cost) {
    return ensured;
  }

  const v2 = ensured.v2Journey;

  if (normalizedKind === 'sticker' && v2.ownedStickers.includes(itemId)) {
    return ensured;
  }
  if (normalizedKind === 'backdrop' && v2.ownedBackdrops.includes(itemId)) {
    return ensured;
  }
  if (normalizedKind === 'episode' && v2.unlockedEpisodes.includes(itemId)) {
    return ensured;
  }
  if (
    normalizedKind === 'coupon' &&
    (v2.redeemedCoupons || []).some((c) => (typeof c === 'string' ? c === itemId : c?.id === itemId && !c?.fulfilled))
  ) {
    return ensured;
  }

  let nextV2 = {
    ...v2,
    starsSpent: (v2.starsSpent || 0) + cost,
  };

  if (normalizedKind === 'sticker') {
    nextV2.ownedStickers = [...v2.ownedStickers, itemId];
    const placed = { ...(v2.placedStickers || {}) };
    if (!placed[itemId]) {
      const idx = Object.keys(placed).length;
      placed[itemId] = {
        x: 18 + ((idx * 17) % 64),
        y: 35 + ((idx * 19) % 45),
      };
      nextV2.placedStickers = placed;
    }
  } else if (normalizedKind === 'backdrop') {
    nextV2.ownedBackdrops = [...v2.ownedBackdrops, itemId];
    nextV2.activeBackdrop = itemId;
  } else if (normalizedKind === 'episode') {
    nextV2.unlockedEpisodes = [...v2.unlockedEpisodes, itemId];
  } else if (normalizedKind === 'pet_item') {
    if (!v2.ownedPetItems.includes(itemId)) {
      nextV2.ownedPetItems = [...v2.ownedPetItems, itemId];
    }
    const resolvedXp =
      xpGain != null
        ? Math.max(0, Number(xpGain) || 0)
        : (V2_PET_ITEMS.find((p) => p.id === itemId)?.xpGain || 0);
    nextV2.petXp = (v2.petXp || 0) + resolvedXp;
  } else if (normalizedKind === 'coupon') {
    const redeemedAt = new Date().toISOString();
    nextV2.redeemedCoupons = [
      ...v2.redeemedCoupons,
      { key: `${itemId}_${Date.now()}`, id: itemId, redeemedAt, fulfilled: false },
    ];
  }

  return {
    ...ensured,
    v2Journey: nextV2,
  };
}

export function togglePinV2Sticker(v2Journey, stickerId) {
  const safe = v2Journey || {};
  const placed = { ...(safe.placedStickers || {}) };
  if (placed[stickerId]) {
    delete placed[stickerId];
  } else {
    placed[stickerId] = { x: 50, y: 50 };
  }
  return {
    ...safe,
    placedStickers: placed,
  };
}

export function movePinnedV2Sticker(v2Journey, stickerId, position = { x: 50, y: 50 }) {
  const safe = v2Journey || {};
  const placed = { ...(safe.placedStickers || {}) };
  const prev = placed[stickerId];
  const nextPos = {
    x: Math.max(5, Math.min(95, Number(position?.x ?? 50))),
    y: Math.max(5, Math.min(95, Number(position?.y ?? 50))),
  };
  if (prev && typeof prev === 'object') {
    if (prev.scale != null) nextPos.scale = prev.scale;
    if (prev.flip != null) nextPos.flip = prev.flip;
  }
  placed[stickerId] = nextPos;
  return {
    ...safe,
    placedStickers: placed,
  };
}

export function updateV2StickerTransform(v2Journey, stickerId, patch = {}) {
  const safe = v2Journey || {};
  const placed = { ...(safe.placedStickers || {}) };
  const prev = placed[stickerId];
  if (!prev) return safe;
  const next = { ...prev };
  if (patch.scale === 'sm' || patch.scale === 'md' || patch.scale === 'lg') {
    next.scale = patch.scale;
  }
  if (typeof patch.flip === 'boolean') {
    next.flip = patch.flip;
  }
  placed[stickerId] = next;
  return {
    ...safe,
    placedStickers: placed,
  };
}

export function replacePlacedV2Stickers(v2Journey, nextPlacedMap = {}) {
  const safe = v2Journey || {};
  return {
    ...safe,
    placedStickers: nextPlacedMap && typeof nextPlacedMap === 'object' ? { ...nextPlacedMap } : {},
  };
}

/**
 * Normalizes both V1 GameArena ({ wordId, isMastered }) and V2 DailySession
 * ({ word, isCorrect, question }) answer payloads into a single consistent shape.
 */
export function normalizeWordResultPayload(payload = {}) {
  if (!payload || typeof payload !== 'object') return null;
  const rawId = payload.wordId ?? payload.word ?? payload.question?.audioPromptEn ?? payload.question?.promptEn;
  const cleanId = String(rawId || '').trim();
  if (!cleanId) return null;
  const isMastered =
    typeof payload.isMastered === 'boolean'
      ? payload.isMastered
      : Boolean(payload.isCorrect);
  const tr = String(payload.tr ?? payload.question?.promptTr ?? '').trim();
  const emoji = String(payload.emoji || '⭐');
  const phraseEn = String(payload.question?.audioPromptEn || payload.phraseEn || '').trim();
  return {
    wordId: cleanId,
    word: String(payload.word || cleanId).trim(),
    isMastered,
    tr,
    emoji,
    phraseEn,
  };
}

export function grantParentBonusStars(v2Journey, amount) {
  const safe = v2Journey || {};
  const add = Math.max(0, Number(amount) || 0);
  return {
    ...safe,
    bonusStars: (safe.bonusStars || 0) + add,
  };
}

export function fulfillV2FamilyCoupon(v2Journey, redemptionKey) {
  const safe = v2Journey || {};
  const coupons = Array.isArray(safe.redeemedCoupons) ? safe.redeemedCoupons : [];
  return {
    ...safe,
    redeemedCoupons: coupons.map((coupon) => {
      if (typeof coupon === 'string') {
        return coupon === redemptionKey ? { id: coupon, fulfilled: true } : coupon;
      }
      if (coupon && (coupon.key === redemptionKey || coupon.id === redemptionKey || coupon.redeemedAt === redemptionKey)) {
        return { ...coupon, fulfilled: true };
      }
      return coupon;
    }),
  };
}
