import { getCumulativeVocabularySet } from '../data/v2WordSchedule.js';
import { getV2DayByNumber } from '../data/v2CurriculumData.js';

/**
 * Builds a structured, progress-aware learning context for Leo (Gemini Live,
 * Gemini text chat, and Offline fallback) based on Deniz's current V2 journey.
 */
export function buildLeoLearningContext({
  v2Journey = {},
  reviewItems = [],
  personalNotes = '',
  childName = 'Deniz',
} = {}) {
  const currentDayNumber = Math.max(1, Math.min(36, Number(v2Journey?.currentDayNumber || 1)));
  const currentDay = getV2DayByNumber(currentDayNumber);
  const completedCount = Object.keys(v2Journey?.completedDays || {}).length;

  const todayWords = (currentDay?.newWords || []).map((w) => w.en).filter(Boolean);
  const cumulativeSet = getCumulativeVocabularySet(currentDayNumber);

  // Collect recently learned words from the previous 2 days
  const recentWords = [];
  for (let d = Math.max(1, currentDayNumber - 2); d < currentDayNumber; d += 1) {
    const prevDay = getV2DayByNumber(d);
    for (const w of prevDay?.newWords || []) {
      if (w?.en) recentWords.push(w.en);
    }
  }

  // Pick up to 5 tricky/review words that Deniz has already encountered (in cumulativeSet)
  const trickyWords = (Array.isArray(reviewItems) ? reviewItems : [])
    .filter((item) => {
      if (!item?.word) return false;
      const clean = String(item.word).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      return clean && cumulativeSet.has(clean) && ((item.misses || 0) > 0 || (item.mastered || 0) < 2);
    })
    .slice(0, 5)
    .map((item) => item.word);

  const lines = [
    `Student progress: ${childName} is on Day ${currentDayNumber} of 36 ("${currentDay?.titleEn || 'English Adventure'}"), with ${completedCount} days completed and ${cumulativeSet.size} cumulative English words unlocked.`,
  ];
  if (todayWords.length > 0) {
    lines.push(`Today's Day ${currentDayNumber} target words: ${todayWords.join(', ')}.`);
  }
  if (recentWords.length > 0) {
    lines.push(`Recently learned words (Days ${Math.max(1, currentDayNumber - 2)}-${currentDayNumber - 1}): ${recentWords.slice(0, 10).join(', ')}.`);
  }
  if (trickyWords.length > 0) {
    lines.push(`Words ${childName} needs extra practice on: ${trickyWords.join(', ')}.`);
  }
  if (typeof personalNotes === 'string' && personalNotes.trim()) {
    lines.push(`Parent notes: ${personalNotes.trim().slice(0, 300)}`);
  }

  const starterSamples = (currentDay?.speakTargets || []).map((s) => s.en).filter(Boolean);

  return {
    currentDayNumber,
    currentTopic: currentDay?.titleEn || 'English Adventure',
    todayWords,
    recentWords: recentWords.slice(0, 10),
    trickyWords,
    starterSamples,
    promptContext: lines.join('\n'),
  };
}

/**
 * Generates a dynamic, progress-aware opening greeting for Leo in Walkie-Talkie.
 */
export function buildDynamicLeoGreeting({
  childName = 'Deniz',
  learningContext = null,
} = {}) {
  if (!learningContext) {
    return `Hi ${childName}! Ready to speak English with Leo today?`;
  }
  const { currentDayNumber, currentTopic, todayWords = [], trickyWords = [] } = learningContext;
  if (todayWords.length >= 2) {
    const w1 = todayWords[0];
    const w2 = todayWords[1];
    return `Hi ${childName}! You are on Day ${currentDayNumber}: ${currentTopic}! Let us practice ${w1} and ${w2}. Which one do you like?`;
  }
  if (trickyWords.length > 0) {
    return `Hi ${childName}! Great job reaching Day ${currentDayNumber}! Can you say ${trickyWords[0]} for me?`;
  }
  return `Hi ${childName}! Welcome to Day ${currentDayNumber}: ${currentTopic}! What did you learn today?`;
}
