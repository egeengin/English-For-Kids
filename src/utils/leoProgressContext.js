import { V2_TOTAL_DAYS, clampV2DayNumber, getCumulativeVocabularySet } from '../data/v2WordSchedule.js';
import { getV2DayByNumber } from '../data/v2CurriculumData.js';

export const LEO_CHAT_MEMORY_KEY = 'lego_english_leo_chat_memory_v1';
const MAX_CHAT_MEMORY_ITEMS = 12;

export function readLeoChatMemory() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(LEO_CHAT_MEMORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && (m.sender === 'child' || m.sender === 'leo') && typeof m.text === 'string' && m.text.trim())
      .slice(-MAX_CHAT_MEMORY_ITEMS);
  } catch {
    return [];
  }
}

export function appendLeoChatMemory(sender, text) {
  const cleanSender = sender === 'leo' ? 'leo' : 'child';
  const cleanText = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  if (!cleanText || typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const current = readLeoChatMemory();
    const last = current[current.length - 1];
    if (last && last.sender === cleanSender && last.text.toLowerCase() === cleanText.toLowerCase()) {
      return current;
    }
    const next = [
      ...current,
      { sender: cleanSender, text: cleanText, date: new Date().toISOString().slice(0, 10) },
    ].slice(-MAX_CHAT_MEMORY_ITEMS);
    window.localStorage.setItem(LEO_CHAT_MEMORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearLeoChatMemory() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(LEO_CHAT_MEMORY_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Builds a structured, progress-aware learning context for Leo (Gemini Live,
 * Gemini text chat, and Offline fallback) based on Deniz's current V2 journey.
 */
export function buildLeoLearningContext({
  v2Journey = {},
  reviewItems = [],
  personalNotes = '',
  childName = 'Deniz',
  customWords = [],
  dailyLogs = null,
  recentChatMemory = [],
} = {}) {
  const currentDayNumber = clampV2DayNumber(v2Journey?.currentDayNumber);
  const currentDay = getV2DayByNumber(currentDayNumber);
  const completedDayNumbers = Object.keys(v2Journey?.completedDays || {})
    .map((k) => Number(k))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= currentDayNumber)
    .sort((a, b) => a - b);
  const completedCount = Object.keys(v2Journey?.completedDays || {}).length;

  const todayWords = (currentDay?.newWords || []).map((w) => w.en).filter(Boolean);
  const cumulativeSet = getCumulativeVocabularySet(currentDayNumber);

  // Completed V2 day topics (latest 12)
  const completedTopics = [];
  const seenTopics = new Set();
  for (const d of completedDayNumbers) {
    const dayObj = getV2DayByNumber(d);
    const title = String(dayObj?.titleEn || '').trim();
    if (title && !seenTopics.has(title.toLowerCase())) {
      seenTopics.add(title.toLowerCase());
      completedTopics.push(title);
    }
  }
  const cappedCompletedTopics = completedTopics.slice(-12);

  // Collect recently learned words from the previous 2 days
  const recentWords = [];
  for (let d = Math.max(1, currentDayNumber - 2); d < currentDayNumber; d += 1) {
    const prevDay = getV2DayByNumber(d);
    for (const w of prevDay?.newWords || []) {
      if (w?.en) recentWords.push(w.en);
    }
  }

  // Pick up to 5 tricky/review words that Deniz has already encountered (in cumulativeSet)
  const safeReviewItems = Array.isArray(reviewItems) ? reviewItems : [];
  const trickyWords = safeReviewItems
    .filter((item) => {
      if (!item?.word) return false;
      const clean = String(item.word).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      return clean && cumulativeSet.has(clean) && ((item.misses || 0) > 0 || (item.mastered || 0) < 2);
    })
    .slice(0, 5)
    .map((item) => item.word);

  // Words Deniz has already mastered well (deduplicated, up to 20)
  const masteredWords = [];
  const seenMastered = new Set();
  for (const item of safeReviewItems) {
    const w = String(item?.word || '').trim();
    if (!w) continue;
    const key = w.toLowerCase();
    if ((item.mastered || 0) > 0 && (item.misses || 0) === 0 && !seenMastered.has(key)) {
      seenMastered.add(key);
      masteredWords.push(w);
    }
    if (masteredWords.length >= 20) break;
  }

  // Special parent-added custom words (deduplicated, up to 12)
  const customWordList = [];
  const seenCustom = new Set();
  for (const entry of Array.isArray(customWords) ? customWords : []) {
    const raw = typeof entry === 'string' ? entry : entry?.word;
    const w = String(raw || '').trim();
    if (!w) continue;
    const key = w.toLowerCase();
    if (!seenCustom.has(key)) {
      seenCustom.add(key);
      customWordList.push(w);
    }
    if (customWordList.length >= 12) break;
  }

  // Recent books, games, and practiced words from the latest 7 active daily logs
  const recentBooks = [];
  const seenBooks = new Set();
  const recentGames = [];
  const seenGames = new Set();
  const recentPracticedWords = [];
  const seenPracticed = new Set();

  if (dailyLogs && typeof dailyLogs === 'object') {
    const recentDates = Object.keys(dailyLogs)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
      .sort()
      .reverse()
      .slice(0, 7);

    for (const dateKey of recentDates) {
      const log = dailyLogs[dateKey];
      if (!log || typeof log !== 'object') continue;
      for (const b of Array.isArray(log.booksRead) ? log.booksRead : []) {
        const title = String(b || '').trim();
        const key = title.toLowerCase();
        if (title && !seenBooks.has(key)) {
          seenBooks.add(key);
          recentBooks.push(title);
        }
      }
      for (const g of Array.isArray(log.games) ? log.games : []) {
        const name = String(g || '').trim();
        const key = name.toLowerCase();
        if (name && !seenGames.has(key)) {
          seenGames.add(key);
          recentGames.push(name);
        }
      }
      for (const w of Array.isArray(log.words) ? log.words : []) {
        const wordStr = String(typeof w === 'string' ? w : w?.word || '').trim();
        const key = wordStr.toLowerCase();
        if (wordStr && !seenPracticed.has(key)) {
          seenPracticed.add(key);
          recentPracticedWords.push(wordStr);
        }
      }
    }
  }

  // Collect all unlocked words, grammar patterns, and familiar phrases from Days 1..currentDayNumber
  const unlockedVocabSet = new Set();
  const unlockedPatterns = [];
  const seenPatterns = new Set();
  const unlockedPhrases = [];
  const seenPhrases = new Set();

  for (let d = 1; d <= currentDayNumber; d += 1) {
    const dayObj = getV2DayByNumber(d);
    for (const w of dayObj?.newWords || []) {
      const cleanWord = String(w?.en || '').trim();
      if (cleanWord) unlockedVocabSet.add(cleanWord);
    }
    const pattern = String(dayObj?.grammarSpotlight?.patternEn || '').trim();
    if (pattern && !seenPatterns.has(pattern.toLowerCase())) {
      seenPatterns.add(pattern.toLowerCase());
      unlockedPatterns.push(pattern);
    }
    if (d >= Math.max(1, currentDayNumber - 4)) {
      for (const s of dayObj?.speakTargets || []) {
        const phrase = String(s?.en || '').trim();
        if (phrase && !seenPhrases.has(phrase.toLowerCase())) {
          seenPhrases.add(phrase.toLowerCase());
          unlockedPhrases.push(phrase);
        }
      }
    }
  }

  const unlockedVocabulary = [...unlockedVocabSet].slice(-160);
  const cappedPatterns = unlockedPatterns.slice(-24);
  const cappedPhrases = unlockedPhrases.slice(-16);

  const lines = [
    `Student progress: ${childName} is on Day ${currentDayNumber} of ${V2_TOTAL_DAYS} ("${currentDay?.titleEn || 'English Adventure'}"), with ${completedCount} days completed and ${cumulativeSet.size} cumulative English words unlocked.`,
  ];
  if (cappedCompletedTopics.length > 0) {
    lines.push(`Topics ${childName} already completed: ${cappedCompletedTopics.join(', ')}.`);
  }
  if (todayWords.length > 0) {
    lines.push(`Today's Day ${currentDayNumber} target words: ${todayWords.join(', ')}.`);
  }
  if (recentWords.length > 0) {
    lines.push(`Recently learned words (Days ${Math.max(1, currentDayNumber - 2)}-${currentDayNumber - 1}): ${recentWords.slice(0, 10).join(', ')}.`);
  }
  if (trickyWords.length > 0) {
    lines.push(`Words ${childName} needs extra practice on: ${trickyWords.join(', ')}.`);
  }
  if (masteredWords.length > 0) {
    lines.push(`Words ${childName} already mastered well: ${masteredWords.join(', ')}.`);
  }
  if (customWordList.length > 0) {
    lines.push(`Special parent-added words ${childName} is learning: ${customWordList.join(', ')}.`);
  }
  if (unlockedVocabulary.length > 0) {
    lines.push(`Unlocked cumulative vocabulary (Days 1-${currentDayNumber}): ${unlockedVocabulary.join(', ')}.`);
  }
  if (cappedPatterns.length > 0) {
    lines.push(`Unlocked sentence patterns ${childName} already knows: ${cappedPatterns.join(' | ')}.`);
  }
  if (cappedPhrases.length > 0) {
    lines.push(`Familiar phrases from recent days: ${cappedPhrases.join(' | ')}.`);
  }
  if (recentBooks.length > 0) {
    lines.push(`Mini-books ${childName} read recently: ${recentBooks.slice(0, 6).join(', ')}.`);
  }
  if (recentGames.length > 0) {
    lines.push(`Games ${childName} played recently: ${recentGames.slice(0, 6).join(', ')}.`);
  }
  if (recentPracticedWords.length > 0) {
    lines.push(`Extra words practiced in recent sessions: ${recentPracticedWords.slice(0, 15).join(', ')}.`);
  }
  const safeChatMemory = Array.isArray(recentChatMemory)
    ? recentChatMemory
        .filter((m) => m && (m.sender === 'child' || m.sender === 'leo') && typeof m.text === 'string' && m.text.trim())
        .slice(-MAX_CHAT_MEMORY_ITEMS)
    : [];
  if (safeChatMemory.length > 0) {
    const summary = safeChatMemory
      .slice(-8)
      .map((m) => `${m.sender === 'leo' ? 'Leo' : childName}: ${m.text.trim()}`)
      .join(' | ');
    lines.push(`Recent chats you and ${childName} had: ${summary}.`);
  }
  if (typeof personalNotes === 'string' && personalNotes.trim()) {
    lines.push(`Parent notes: ${personalNotes.trim().slice(0, 300)}`);
  }

  const starterSamples = (currentDay?.speakTargets || []).map((s) => s.en).filter(Boolean);

  return {
    currentDayNumber,
    currentTopic: currentDay?.titleEn || 'English Adventure',
    completedTopics: cappedCompletedTopics,
    todayWords,
    recentWords: recentWords.slice(0, 10),
    trickyWords,
    masteredWords,
    customWords: customWordList,
    recentBooks: recentBooks.slice(0, 6),
    recentGames: recentGames.slice(0, 6),
    recentChatMemory: safeChatMemory,
    unlockedVocabulary,
    unlockedPatterns: cappedPatterns,
    unlockedPhrases: cappedPhrases,
    starterSamples,
    promptContext: lines.join('\n'),
  };
}

const FRIENDLY_GREETINGS = [
  (name) => `Roar! Hi ${name}! How are you today?`,
  (name) => `Hey ${name}! Guess what I built today! A rocket or a castle?`,
  (name) => `Ooh, hi ${name}! What are you playing today?`,
  (name) => `Roar! Hey ${name}! What did you eat today?`,
  (name) => `Hi ${name}! I am super happy! What is your favorite toy?`,
];

/**
 * Generates a playful, childish buddy greeting for Leo that references
 * what the child has learned and always ends with an easy question.
 */
export function buildDynamicLeoGreeting({
  childName = 'Deniz',
  learningContext = null,
} = {}) {
  const safeName = childName || 'Deniz';
  if (!learningContext) {
    return `Roar! Hi ${safeName}! How are you today?`;
  }

  const pool = [...FRIENDLY_GREETINGS];
  const todayWords = Array.isArray(learningContext.todayWords) ? learningContext.todayWords.filter(Boolean) : [];
  const recentWords = Array.isArray(learningContext.recentWords) ? learningContext.recentWords.filter(Boolean) : [];
  const trickyWords = Array.isArray(learningContext.trickyWords) ? learningContext.trickyWords.filter(Boolean) : [];
  const recentBooks = Array.isArray(learningContext.recentBooks) ? learningContext.recentBooks.filter(Boolean) : [];
  const completedTopics = Array.isArray(learningContext.completedTopics) ? learningContext.completedTopics.filter(Boolean) : [];

  if (todayWords.length > 0) {
    const word = todayWords[0];
    pool.push((name) => `Roar! Hi ${name}! I am playing with ${word}! What are you playing?`);
  }
  if (recentWords.length > 0) {
    const word = recentWords[0];
    pool.push((name) => `Ooh, hey ${name}! Remember ${word}? Can you tell me something fun about it?`);
  }
  if (trickyWords.length > 0) {
    const word = trickyWords[0];
    pool.push((name) => `Haha, hi ${name}! My silly lion brain wants to say ${word}! Can you say ${word}?`);
  }
  if (recentBooks.length > 0) {
    const book = recentBooks[0];
    pool.push((name) => `Hey ${name}! I love ${book}! What is your favorite part?`);
  }
  if (completedTopics.length > 0) {
    const topic = completedTopics[completedTopics.length - 1];
    pool.push((name) => `Roar! Hi ${name}! You know so much about ${topic}! What is your favorite thing?`);
  }

  const seed = Number(learningContext.currentDayNumber || 0) + new Date().getMinutes();
  const pick = pool[Math.abs(seed) % pool.length];
  return pick(safeName);
}
