import { V2_UNITS, getCumulativeVocabularySet } from './v2WordSchedule.js';
import { V2_DAYS_1_TO_12 } from './v2Units/unit1_2.js';
import { V2_DAYS_13_TO_24 } from './v2Units/unit3_4.js';
import { V2_DAYS_25_TO_36 } from './v2Units/unit5_6.js';

export { V2_UNITS, getCumulativeVocabularySet };

export const V2_CURRICULUM_DAYS = [
  ...V2_DAYS_1_TO_12,
  ...V2_DAYS_13_TO_24,
  ...V2_DAYS_25_TO_36,
].sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0));

/**
 * Returns the full V2 day object for a given dayNumber (1..36), or null if not found.
 */
export function getV2DayByNumber(dayNumber) {
  const num = Number(dayNumber);
  if (!Number.isFinite(num)) return null;
  return V2_CURRICULUM_DAYS.find((d) => d.dayNumber === num) || null;
}

/**
 * Returns up to 3 cumulative warm-up words from Days 1..(dayNumber - 1).
 * Returns [] on Day 1.
 * Prioritizes due items in `reviewItems` whose word matches `getCumulativeVocabularySet(dayNumber - 1)`,
 * then fills any remaining slots from prior days' `newWords`.
 */
export function getWarmupItemsForDay(dayNumber, reviewItems = []) {
  const num = Math.trunc(Number(dayNumber) || 1);
  if (num <= 1) return [];

  const prevDay = num - 1;
  const cumulativeSet = getCumulativeVocabularySet(prevDay);
  const now = Date.now();

  // Index prior days' newWords for rich metadata (emoji, exampleEn, tr, de)
  const priorWordsByKey = new Map();
  const priorWordsOrdered = [];

  for (let d = prevDay; d >= 1; d -= 1) {
    const dayObj = getV2DayByNumber(d);
    if (!dayObj || !Array.isArray(dayObj.newWords)) continue;
    for (const w of dayObj.newWords) {
      const key = String(w.en || '').trim().toLowerCase();
      if (!key || priorWordsByKey.has(key)) continue;
      priorWordsByKey.set(key, w);
      priorWordsOrdered.push(w);
    }
  }

  const picked = [];
  const seenKeys = new Set();

  // 1. Prioritize due items from reviewItems that belong to Days 1..(dayNumber - 1)
  if (Array.isArray(reviewItems)) {
    const dueByKey = new Map();
    for (const item of reviewItems) {
      const key = String(item?.word || '').trim().toLowerCase();
      if (!key || !cumulativeSet.has(key)) continue;
      const isDue = item.nextReviewAt == null || Number(item.nextReviewAt) <= now;
      if (!isDue) continue;
      const prev = dueByKey.get(key);
      if (!prev || (Number(item.misses) || 0) > (Number(prev.misses) || 0)) {
        dueByKey.set(key, item);
      }
    }

    const dueCandidates = [...dueByKey.values()].sort(
      (a, b) => (Number(b.misses) || 0) - (Number(a.misses) || 0)
    );

    if (dueCandidates.length > 0) {
      // Rotate starting offset by dayNumber so the same top-missed words don't repeat every day
      const offset = ((num - 1) * 3) % dueCandidates.length;
      for (let i = 0; i < dueCandidates.length && picked.length < 3; i += 1) {
        const item = dueCandidates[(offset + i) % dueCandidates.length];
        const key = String(item.word).trim().toLowerCase();
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const rich = priorWordsByKey.get(key);
        if (rich) {
          picked.push({ ...rich, isDueReview: true });
        } else {
          picked.push({
            id: `warmup-${key}`,
            en: String(item.word).trim(),
            tr: item.tr || '',
            de: item.de || '',
            emoji: item.emoji || '⭐',
            exampleEn: item.phraseEn || `I know the word ${String(item.word).trim()}!`,
            isDueReview: true,
          });
        }
      }
    }
  }

  // 2. Fill remaining slots from prior days' newWords
  if (picked.length < 3 && priorWordsOrdered.length > 0) {
    // Rotate starting offset by dayNumber so warm-ups stay varied across days
    const offset = (num * 3) % priorWordsOrdered.length;
    for (let i = 0; i < priorWordsOrdered.length && picked.length < 3; i += 1) {
      const candidate = priorWordsOrdered[(offset + i) % priorWordsOrdered.length];
      const key = String(candidate.en || '').trim().toLowerCase();
      if (!key || seenKeys.has(key)) continue;
      seenKeys.add(key);
      picked.push({ ...candidate, isDueReview: false });
    }
  }

  return picked;
}
