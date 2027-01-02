/**
 * LocalStorage persistence layer for Lego English Adventure.
 */

import { getEffectiveGeminiApiKey } from './gemini.js';
import { ensureV2JourneyState } from './v2Migration.js';

const STORAGE_KEY = 'lego_english_adventure_state_v1';

export const VALID_KID_TABS = new Set([
  'island',
  'daily',
  'discovery',
  'phonics',
  'differences',
  'story',
  'books',
  'games',
  'silly_sentences',
  'balloons',
  'memory',
  'sound_pairs',
  'rhymes',
  'questions',
  'quick_speak',
  'smart_review',
  'listen_color',
  'put_it',
  'tiger_prep',
  'detective_5w',
  'stickers',
  'collection',
  'arena',
]);

export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKeyNoon(dateKey) {
  const match = typeof dateKey === 'string' && dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const parsed = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function computeNextStreak(lastActiveDate, todayKey, currentStreak = 1) {
  const baseStreak = Math.max(1, Number(currentStreak) || 1);
  if (!lastActiveDate || lastActiveDate === todayKey) return baseStreak;

  const lastDate = parseDateKeyNoon(lastActiveDate);
  const currentDate = parseDateKeyNoon(todayKey);
  if (!lastDate || !currentDate) return baseStreak;

  const diffDays = Math.round((currentDate - lastDate) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return baseStreak + 1;
  if (diffDays > 1) return 1;
  return baseStreak;
}

export const INITIAL_STATE = {
  childName: 'Deniz', // Customizable for white-labeling / selling as a product
  childAge: 7,
  stars: 0,
  bricks: 4, // Initial starter bricks so child can immediately explore builder!
  streak: 1,
  lastActiveDate: getLocalDateKey(),
  playtimeMinutes: 1,
  totalQuestionsAnswered: 0,
  masteredWords: [], // IDs of words mastered without hints
  practicingWords: [], // IDs of words where hints/retries occurred
  unlockedStages: {
    rocket: [1], // First stage starts unlocked to demonstrate builder!
    racecar: [],
    castle: []
  },
  unlockedAccessories: ['cap'],
  equippedAccessory: 'cap',
  customWords: [],
  personalNotes: '',
  soundMuted: false,
  geminiApiKey: getEffectiveGeminiApiKey(),
  // Guru features persistence:
  lastTab: 'island',
  selectedDayId: 'day-1',
  roadProgress: { 'stage-1': 3 }, // stage-1 unlocked with 3 stars by default
  dailyChecklist: {},
  dailyQuizAnswers: {},
  questProgress: {},
  discoveryResults: {},
  cardLevels: {},
  dioramaItems: [
    { id: 'd-1', word: 'Red Brick', emoji: '🧱', x: 20, y: 65, size: 64 },
    { id: 'd-2', word: 'School Bus', emoji: '🚌', x: 50, y: 55, size: 80 },
    { id: 'd-3', word: 'Cat', emoji: '🐱', x: 75, y: 70, size: 55 }
  ],
  profiles: [
    { id: 'p-1', name: 'Deniz', age: 7, avatar: '👦', targetLanguage: 'en', nativeLanguages: ['de', 'tr'] }
  ],
  activeProfileId: 'p-1',
  profileSnapshots: {},
};

/**
 * Load state from localStorage with safe fallback
 */
export function loadSavedState() {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    
    // Update streak if it's a new local day
    const today = getLocalDateKey();
    const streak = computeNextStreak(parsed.lastActiveDate, today, parsed.streak);

    return ensureV2JourneyState({
      ...INITIAL_STATE,
      ...parsed,
      childName: (parsed.childName && parsed.childName.trim()) || 'Deniz',
      childAge: Number(parsed.childAge) || 7,
      geminiApiKey: (parsed.geminiApiKey && parsed.geminiApiKey.trim()) || getEffectiveGeminiApiKey(),
      lastTab:
        parsed.lastTab && VALID_KID_TABS.has(parsed.lastTab)
          ? parsed.lastTab
          : 'island',
      selectedDayId: parsed.selectedDayId || 'day-1',
      dailyChecklist: parsed.dailyChecklist || {},
      dailyQuizAnswers: parsed.dailyQuizAnswers || {},
      questProgress: parsed.questProgress || {},
      discoveryResults: parsed.discoveryResults || {},
      cardLevels: parsed.cardLevels || {},
      streak,
      lastActiveDate: today,
    }, window.localStorage);
  } catch (err) {
    console.warn('Failed to parse saved state, using initial state:', err);
    return INITIAL_STATE;
  }
}

/**
 * Save updated state to localStorage
 */
export function saveState(state) {
  if (typeof window === 'undefined') return;
  try {
    const { geminiApiKey: _geminiApiKey, ...persistedState } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedState));
  } catch (err) {
    console.error('Failed to save state to localStorage:', err);
  }
}

export function exportStateSnapshot(state) {
  const { geminiApiKey: _geminiApiKey, ...safeState } = state || {};
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      state: safeState,
    },
    null,
    2
  );
}

export function validateImportedState(rawJson) {
  try {
    const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    const candidate = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return null;
    }
    if (!('stars' in candidate) && !('childName' in candidate) && !('questProgress' in candidate)) {
      return null;
    }
    return ensureV2JourneyState({
      ...INITIAL_STATE,
      ...candidate,
      lastTab:
        candidate.lastTab && VALID_KID_TABS.has(candidate.lastTab)
          ? candidate.lastTab
          : 'island',
      dailyChecklist: candidate.dailyChecklist || {},
      dailyQuizAnswers: candidate.dailyQuizAnswers || {},
      questProgress: candidate.questProgress || {},
      discoveryResults: candidate.discoveryResults || {},
      cardLevels: candidate.cardLevels || {},
      profileSnapshots: candidate.profileSnapshots || {},
    });
  } catch {
    return null;
  }
}
