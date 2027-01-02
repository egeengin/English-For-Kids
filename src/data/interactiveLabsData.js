/**
 * Pure data & evaluation helpers for the interactive grammar labs:
 * 1. Tiger Prepositions Lab (Move/drag the tiger -> Pick -> Write -> Say)
 * 2. 5W Question Detective (Choose Who/What/Where/When/Why/Whose -> Build & Speak)
 * 3. Spaced Refresher Schedule wired into V2DailySession
 *
 * Kept pure (no React/DOM imports) so unit tests run directly in Node.
 */

export const TIGER_ROOM_VIEWBOX = { width: 680, height: 320 };

export const TIGER_BUDDIES = [
  { id: 'tiger', name: 'tiger', label: 'Tiger', emoji: '🐯' },
  { id: 'cat', name: 'cat', label: 'Cat', emoji: '🐱' },
  { id: 'puppy', name: 'puppy', label: 'Puppy', emoji: '🐶' },
  { id: 'dino', name: 'dino', label: 'Dino', emoji: '🦖' },
  { id: 'panda', name: 'panda', label: 'Panda', emoji: '🐼' },
];

export const PREPOSITION_SPOTS = [
  {
    id: 'in_box',
    preposition: 'in',
    anchor: 'the box',
    targetPhrase: 'in the box',
    shortLabel: 'Toy Box (Inside)',
    x: 432,
    y: 206,
    layer: 'inside_box',
    isCore: true,
    hintTr: 'kutunun İÇİNDE',
    hintDe: 'IN der Kiste',
  },
  {
    id: 'on_table',
    preposition: 'on',
    anchor: 'the table',
    targetPhrase: 'on the table',
    shortLabel: 'Table (Top)',
    x: 295,
    y: 158,
    layer: 'front',
    isCore: true,
    hintTr: 'masanın ÜSTÜNDE',
    hintDe: 'AUF dem Tisch',
  },
  {
    id: 'under_table',
    preposition: 'under',
    anchor: 'the table',
    targetPhrase: 'under the table',
    shortLabel: 'Table (Bottom)',
    x: 295,
    y: 234,
    layer: 'front',
    isCore: true,
    hintTr: 'masanın ALTINDA',
    hintDe: 'UNTER dem Tisch',
  },
  {
    id: 'next_to_box',
    preposition: 'next to',
    anchor: 'the box',
    targetPhrase: 'next to the box',
    shortLabel: 'Beside the Box',
    x: 508,
    y: 232,
    layer: 'front',
    isCore: true,
    hintTr: 'kutunun YANINDA',
    hintDe: 'NEBEN der Kiste',
  },
  {
    id: 'behind_tree',
    preposition: 'behind',
    anchor: 'the tree',
    targetPhrase: 'behind the tree',
    shortLabel: 'Tree (Behind)',
    x: 568,
    y: 206,
    layer: 'behind_tree',
    isCore: false,
    hintTr: 'ağacın ARKASINDA',
    hintDe: 'HINTER dem Baum',
  },
  {
    id: 'on_sofa',
    preposition: 'on',
    anchor: 'the sofa',
    targetPhrase: 'on the sofa',
    shortLabel: 'Sofa (Top)',
    x: 84,
    y: 174,
    layer: 'front',
    isCore: false,
    hintTr: 'kanepenin ÜSTÜNDE',
    hintDe: 'AUF dem Sofa',
  },
  {
    id: 'between_sofa_table',
    preposition: 'between',
    anchor: 'the sofa and the table',
    targetPhrase: 'between the sofa and the table',
    shortLabel: 'Sofa & Table Gap',
    x: 186,
    y: 226,
    layer: 'front',
    isCore: false,
    hintTr: 'kanepe ile masanın ARASINDA',
    hintDe: 'ZWISCHEN dem Sofa und dem Tisch',
  },
  {
    id: 'in_front_of_sofa',
    preposition: 'in front of',
    anchor: 'the sofa',
    targetPhrase: 'in front of the sofa',
    shortLabel: 'Sofa (Front)',
    x: 84,
    y: 254,
    layer: 'front',
    isCore: false,
    hintTr: 'kanepenin ÖNÜNDE',
    hintDe: 'VOR dem Sofa',
  },
];

export const CORE_PREPOSITION_CHOICES = ['in', 'on', 'under', 'next to'];
export const ALL_PREPOSITION_CHOICES = [
  'in',
  'on',
  'under',
  'next to',
  'behind',
  'between',
  'in front of',
];

export const TIGER_MISSIONS = [
  { id: 'm_in_box', spotId: 'in_box', isCore: true, instructionEn: 'Put the tiger IN the box!' },
  { id: 'm_on_table', spotId: 'on_table', isCore: true, instructionEn: 'Put the tiger ON the table!' },
  { id: 'm_under_table', spotId: 'under_table', isCore: true, instructionEn: 'Put the tiger UNDER the table!' },
  { id: 'm_next_to_box', spotId: 'next_to_box', isCore: true, instructionEn: 'Put the tiger NEXT TO the box!' },
  { id: 'm_behind_tree', spotId: 'behind_tree', isCore: false, instructionEn: 'Put the tiger BEHIND the tree!' },
  { id: 'm_between', spotId: 'between_sofa_table', isCore: false, instructionEn: 'Put the tiger BETWEEN the sofa and the table!' },
  { id: 'm_on_sofa', spotId: 'on_sofa', isCore: false, instructionEn: 'Put the tiger ON the sofa!' },
  { id: 'm_in_front', spotId: 'in_front_of_sofa', isCore: false, instructionEn: 'Put the tiger IN FRONT OF the sofa!' },
];

export function getPrepositionSpotById(spotId) {
  return PREPOSITION_SPOTS.find((s) => s.id === spotId) || null;
}

export function getTigerQuestion(animalName = 'tiger') {
  const safeName = String(animalName || 'tiger').trim().toLowerCase() || 'tiger';
  return `Where is the ${safeName}?`;
}

export function describeTigerPosition(spotOrId, animalName = 'tiger') {
  const spot = typeof spotOrId === 'string' ? getPrepositionSpotById(spotOrId) : spotOrId;
  if (!spot) return '';
  const safeName = String(animalName || 'tiger').trim().toLowerCase() || 'tiger';
  return `The ${safeName} is ${spot.targetPhrase}.`;
}

export function formatMissionInstruction(mission, animalName = 'tiger') {
  if (!mission) return '';
  const safeName = String(animalName || 'tiger').trim().toLowerCase() || 'tiger';
  return mission.instructionEn.replace(/\btiger\b/i, safeName);
}

export function findNearestPrepositionSpot(svgX, svgY, spots = PREPOSITION_SPOTS, maxDist = 72) {
  let best = null;
  let bestDist = Infinity;
  for (const spot of spots) {
    const dx = svgX - spot.x;
    const dy = svgY - spot.y;
    const d = Math.hypot(dx, dy);
    if (d < bestDist) {
      bestDist = d;
      best = spot;
    }
  }
  return best && bestDist <= maxDist ? best : null;
}

export function normalizeAnswerText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripOptionalArticles(text) {
  return normalizeAnswerText(text).replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Friendly, strict-on-preposition checker for written answers in Tiger Prepositions Lab.
 * Accepts:
 *  - exact preposition ("under", "next to", "in front of")
 *  - target phrase ("under the table", or without articles: "under table")
 *  - full sentence ("the tiger is under the table", "it is under the table", "he's under the table")
 */
export function evaluateWrittenPrepositionAnswer(inputText, spot, animalName = 'tiger') {
  if (!spot) {
    return { isCorrect: false, matchKind: 'invalid', feedback: 'Pick a spot first!' };
  }
  const clean = normalizeAnswerText(inputText);
  if (!clean) {
    return {
      isCorrect: false,
      matchKind: 'empty',
      feedback: `Type "${spot.preposition}" or "${spot.targetPhrase}"!`,
    };
  }

  const prep = normalizeAnswerText(spot.preposition);
  const phrase = normalizeAnswerText(spot.targetPhrase);
  const phraseNoArt = stripOptionalArticles(phrase);
  const cleanNoArt = stripOptionalArticles(clean);
  const safeAnimal = normalizeAnswerText(animalName || 'tiger');
  const fullSentence = describeTigerPosition(spot, safeAnimal);

  // Full sentence patterns
  const sentencePrefixes = [
    `the ${safeAnimal} is `,
    `${safeAnimal} is `,
    'it is ',
    "it's ",
    'its ',
    'he is ',
    "he's ",
    'she is ',
    "she's ",
    'the animal is ',
  ];

  for (const prefix of sentencePrefixes) {
    if (clean.startsWith(prefix)) {
      const rest = clean.slice(prefix.length).trim();
      const restNoArt = stripOptionalArticles(rest);
      if (rest === phrase || restNoArt === phraseNoArt) {
        return {
          isCorrect: true,
          matchKind: 'full',
          feedback: `Amazing full sentence! "${fullSentence}"`,
        };
      }
    }
  }

  // Exact target phrase (with or without articles)
  if (clean === phrase || cleanNoArt === phraseNoArt) {
    return {
      isCorrect: true,
      matchKind: 'phrase',
      feedback: `Awesome writing! Full sentence: "${fullSentence}"`,
    };
  }

  // Just the preposition itself (must match exactly so "in" != "on")
  if (clean === prep) {
    return {
      isCorrect: true,
      matchKind: 'prep',
      feedback: `Nice! "${spot.preposition}" is right! Full sentence: "${fullSentence}"`,
    };
  }

  // Check if they typed a different preposition to give targeted coaching
  const otherPrep = [...ALL_PREPOSITION_CHOICES]
    .sort((a, b) => b.length - a.length)
    .find((p) => p !== prep && (clean === p || clean.startsWith(`${p} `) || clean.includes(` is ${p}`)));

  if (otherPrep) {
    return {
      isCorrect: false,
      matchKind: 'wrong',
      feedback: `Close! You wrote "${otherPrep}", but look closely — the ${safeAnimal} is "${spot.preposition}" (${spot.anchor}).`,
    };
  }

  return {
    isCorrect: false,
    matchKind: 'wrong',
    feedback: `Good try! Hint: write "${spot.preposition}" or "${spot.targetPhrase}".`,
  };
}

// =============================================================================
// 5W QUESTION DETECTIVE
// =============================================================================

export const FIVE_W_WORDS = [
  {
    id: 'Who',
    label: 'Who',
    emoji: '🕵️',
    colorClass: 'bg-orange-500 border-orange-700 text-white hover:bg-orange-400',
    softClass: 'bg-orange-50 border-orange-300 text-orange-950',
    ruleEn: 'person or animal',
    ruleTr: 'kim? (kişi veya hayvan)',
    ruleDe: 'wer? (Person oder Tier)',
  },
  {
    id: 'Where',
    label: 'Where',
    emoji: '📍',
    colorClass: 'bg-emerald-500 border-emerald-700 text-white hover:bg-emerald-400',
    softClass: 'bg-emerald-50 border-emerald-300 text-emerald-950',
    ruleEn: 'place or position',
    ruleTr: 'nerede? (yer)',
    ruleDe: 'wo? (Ort)',
  },
  {
    id: 'When',
    label: 'When',
    emoji: '⏰',
    colorClass: 'bg-sky-500 border-sky-700 text-white hover:bg-sky-400',
    softClass: 'bg-sky-50 border-sky-300 text-sky-950',
    ruleEn: 'time or day',
    ruleTr: 'ne zaman? (zaman)',
    ruleDe: 'wann? (Zeit)',
  },
  {
    id: 'What',
    label: 'What',
    emoji: '🎁',
    colorClass: 'bg-purple-500 border-purple-700 text-white hover:bg-purple-400',
    softClass: 'bg-purple-50 border-purple-300 text-purple-950',
    ruleEn: 'thing or action',
    ruleTr: 'ne? (nesne veya eylem)',
    ruleDe: 'was? (Ding oder Aktion)',
  },
  {
    id: 'Why',
    label: 'Why',
    emoji: '💡',
    colorClass: 'bg-rose-500 border-rose-700 text-white hover:bg-rose-400',
    softClass: 'bg-rose-50 border-rose-300 text-rose-950',
    ruleEn: 'reason (because...)',
    ruleTr: 'neden? (sebep, çünkü...)',
    ruleDe: 'warum? (Grund, weil...)',
  },
  {
    id: 'Whose',
    label: 'Whose',
    emoji: '🔑',
    colorClass: 'bg-amber-500 border-amber-700 text-slate-950 hover:bg-amber-400',
    softClass: 'bg-amber-50 border-amber-300 text-amber-950',
    ruleEn: 'owner (whose thing?)',
    ruleTr: 'kimin? (sahiplik)',
    ruleDe: 'wessen? (Besitzer)',
  },
];

export function getFiveWInfo(word) {
  const norm = String(word || '').trim().toLowerCase();
  return FIVE_W_WORDS.find((w) => w.id.toLowerCase() === norm) || null;
}

export const FIVE_W_SCENARIOS = [
  {
    id: 'w_tiger_who',
    emoji: '🐯',
    clueLabel: 'Animal / Character',
    situationEn: 'You hear a loud roar! Answer: "It is a tiger!"',
    promptGoalEn: 'Pick the word to ask about the tiger:',
    answerPreviewEn: 'It is a tiger!',
    correctW: 'Who',
    options: ['Who', 'Where', 'When', 'What'],
    questionBlankEn: '___ is behind the tree?',
    fullQuestionEn: 'Who is behind the tree?',
    hintTr: 'Bir karakteri veya hayvanı sorarken "Who" (Kim) seçeriz!',
    hintDe: 'Für eine Figur oder ein Tier fragen wir "Who" (Wer)!',
    isCore: true,
  },
  {
    id: 'w_tiger_where',
    emoji: '🌳🐯',
    clueLabel: 'Place / Spot',
    situationEn: 'Look at the garden! Answer: "Behind the tree!"',
    promptGoalEn: 'Pick the word to ask where the tiger is:',
    answerPreviewEn: 'Behind the tree!',
    correctW: 'Where',
    options: ['Where', 'Who', 'When', 'Whose'],
    questionBlankEn: '___ is the tiger?',
    fullQuestionEn: 'Where is the tiger?',
    hintTr: 'Yerini sormak için "Where" (Nerede) seçeriz!',
    hintDe: 'Nach dem Ort fragen wir mit "Where" (Wo)!',
    isCore: true,
  },
  {
    id: 'w_time_when',
    emoji: '🕗☀️',
    clueLabel: 'Time',
    situationEn: 'Time for school! Answer: "At eight o\'clock!"',
    promptGoalEn: 'Pick the word to ask about the time:',
    answerPreviewEn: "At eight o'clock!",
    correctW: 'When',
    options: ['When', 'Where', 'Who', 'What'],
    questionBlankEn: '___ do we go to school?',
    fullQuestionEn: 'When do we go to school?',
    hintTr: 'Saati veya günü sormak için "When" (Ne zaman) seçeriz!',
    hintDe: 'Nach der Zeit fragen wir mit "When" (Wann)!',
    isCore: true,
  },
  {
    id: 'w_object_what',
    emoji: '⚽',
    clueLabel: 'Thing / Toy',
    situationEn: 'Look in the toy box! Answer: "A red soccer ball!"',
    promptGoalEn: 'Pick the word to ask about the toy:',
    answerPreviewEn: 'A red soccer ball!',
    correctW: 'What',
    options: ['What', 'Who', 'Where', 'When'],
    questionBlankEn: '___ is in the box?',
    fullQuestionEn: 'What is in the box?',
    hintTr: 'Bir eşya veya oyuncağı sorarken "What" (Ne) seçeriz!',
    hintDe: 'Nach einem Ding fragen wir mit "What" (Was)!',
    isCore: true,
  },
  {
    id: 'w_owner_whose',
    emoji: '🎒',
    clueLabel: 'Owner',
    situationEn: 'A backpack on the chair! Answer: "It is Deniz\'s backpack!"',
    promptGoalEn: 'Pick the word to ask who owns it:',
    answerPreviewEn: "It is Deniz's backpack!",
    correctW: 'Whose',
    options: ['Whose', 'Who', 'Where', 'When'],
    questionBlankEn: '___ backpack is this?',
    fullQuestionEn: 'Whose backpack is this?',
    hintTr: 'Kime ait olduğunu sormak için "Whose" (Kimin) seçeriz!',
    hintDe: 'Wem etwas gehört, fragst du mit "Whose" (Wessen)!',
    isCore: true,
  },
  {
    id: 'w_reason_why',
    emoji: '🌧️☔',
    clueLabel: 'Reason',
    situationEn: 'Leo has an umbrella! Answer: "Because it is raining!"',
    promptGoalEn: 'Pick the word to ask the reason:',
    answerPreviewEn: 'Because it is raining!',
    correctW: 'Why',
    options: ['Why', 'When', 'Where', 'Who'],
    questionBlankEn: '___ do you have an umbrella?',
    fullQuestionEn: 'Why do you have an umbrella?',
    hintTr: '"Because" (çünkü) ile başlayan cevaplar için "Why" (Neden) sorarız!',
    hintDe: 'Auf "Because" (weil) fragen wir mit "Why" (Warum)!',
    isCore: true,
  },
  {
    id: 'w_doctor_who',
    emoji: '👩‍⚕️',
    clueLabel: 'Person',
    situationEn: 'At the clinic! Answer: "Doctor Mia!"',
    promptGoalEn: 'Pick the word to ask about the person:',
    answerPreviewEn: 'Doctor Mia helps sick kids!',
    correctW: 'Who',
    options: ['Who', 'What', 'Where', 'Whose'],
    questionBlankEn: '___ helps sick kids?',
    fullQuestionEn: 'Who helps sick kids?',
    hintTr: 'Bir insanı sorarken "Who" (Kim) kullanırız!',
    hintDe: 'Nach einer Person fragen wir mit "Who" (Wer)!',
    isCore: true,
  },
  {
    id: 'w_under_bed_where',
    emoji: '🛏️📦',
    clueLabel: 'Hiding Spot',
    situationEn: 'Hide & seek clue! Answer: "Under the table!"',
    promptGoalEn: 'Pick the word to ask for the hiding spot:',
    answerPreviewEn: 'Under the table!',
    correctW: 'Where',
    options: ['Where', 'What', 'Who', 'Why'],
    questionBlankEn: '___ is the cat hiding?',
    fullQuestionEn: 'Where is the cat hiding?',
    hintTr: 'Saklanma yerini sormak için "Where" (Nerede) kullanırız!',
    hintDe: 'Nach dem Versteck fragen wir mit "Where" (Wo)!',
    isCore: true,
  },
  {
    id: 'w_birthday_when',
    emoji: '🎂📅',
    clueLabel: 'Day',
    situationEn: 'Party invitation! Answer: "On Friday!"',
    promptGoalEn: 'Pick the word to ask which day:',
    answerPreviewEn: 'On Friday!',
    correctW: 'When',
    options: ['When', 'Why', 'Whose', 'Where'],
    questionBlankEn: '___ is the birthday party?',
    fullQuestionEn: 'When is the birthday party?',
    hintTr: 'Gün sorarken "When" (Ne zaman) seçeriz!',
    hintDe: 'Nach dem Tag fragen wir mit "When" (Wann)!',
    isCore: false,
  },
  {
    id: 'w_food_what',
    emoji: '🍕',
    clueLabel: 'Food',
    situationEn: 'Dinner time! Answer: "I like cheese pizza!"',
    promptGoalEn: 'Pick the word to ask about the food:',
    answerPreviewEn: 'I like cheese pizza!',
    correctW: 'What',
    options: ['What', 'Who', 'When', 'Why'],
    questionBlankEn: '___ do you want to eat?',
    fullQuestionEn: 'What do you want to eat?',
    hintTr: 'Ne yemek istediğini sormak için "What" (Ne) seçeriz!',
    hintDe: 'Nach dem Essen fragen wir mit "What" (Was)!',
    isCore: false,
  },
  {
    id: 'w_key_whose',
    emoji: '🔑',
    clueLabel: 'Belonging',
    situationEn: 'A shiny key! Answer: "It is Leo\'s key!"',
    promptGoalEn: 'Pick the word to ask whose key it is:',
    answerPreviewEn: "It is Leo's key!",
    correctW: 'Whose',
    options: ['Whose', 'Who', 'What', 'Where'],
    questionBlankEn: '___ key is on the table?',
    fullQuestionEn: 'Whose key is on the table?',
    hintTr: 'Eşyanın sahibini sorarken "Whose" (Kimin) kullanırız!',
    hintDe: 'Nach dem Besitzer fragen wir mit "Whose" (Wessen)!',
    isCore: false,
  },
  {
    id: 'w_float_why',
    emoji: '🎈💧',
    clueLabel: 'Science Reason',
    situationEn: 'Checker Deniz lab! Answer: "Because it is light!"',
    promptGoalEn: 'Pick the word to ask why it floats:',
    answerPreviewEn: 'Because it is light!',
    correctW: 'Why',
    options: ['Why', 'Where', 'When', 'What'],
    questionBlankEn: '___ does the ball float?',
    fullQuestionEn: 'Why does the ball float?',
    hintTr: 'Bilimsel sebep sorarken "Why" (Neden) kullanırız!',
    hintDe: 'Nach dem Grund fragen wir mit "Why" (Warum)!',
    isCore: false,
  },
  {
    id: 'w_library_where',
    emoji: '📚🏛️',
    clueLabel: 'Town Place',
    situationEn: 'Leo is reading! Answer: "At the library!"',
    promptGoalEn: 'Pick the word to ask which place:',
    answerPreviewEn: 'At the library!',
    correctW: 'Where',
    options: ['Where', 'Who', 'When', 'Why'],
    questionBlankEn: '___ is Leo reading books?',
    fullQuestionEn: 'Where is Leo reading books?',
    hintTr: 'Mekân sorarken "Where" (Nerede) seçeriz!',
    hintDe: 'Nach dem Ort fragen wir mit "Where" (Wo)!',
    isCore: false,
  },
  {
    id: 'w_singer_who',
    emoji: '🦁🎤',
    clueLabel: 'Friend',
    situationEn: 'On the stage! Answer: "Leo the Lion!"',
    promptGoalEn: 'Pick the word to ask about the singer:',
    answerPreviewEn: 'Leo the Lion!',
    correctW: 'Who',
    options: ['Who', 'Where', 'When', 'Whose'],
    questionBlankEn: '___ loves to sing songs?',
    fullQuestionEn: 'Who loves to sing songs?',
    hintTr: 'Şarkı söyleyen kişiyi/karakteri sorarken "Who" (Kim) seçeriz!',
    hintDe: 'Nach dem Sänger fragen wir mit "Who" (Wer)!',
    isCore: false,
  },
];

export const FIVE_W_BUILDER_SCENES = [
  {
    w: 'Who',
    questionEn: 'Who is hiding behind the tree?',
    answerEn: 'The playful tiger is hiding there!',
    emoji: '🐯',
  },
  {
    w: 'Where',
    questionEn: 'Where is the playful tiger?',
    answerEn: 'The tiger is under the table!',
    emoji: '🪑',
  },
  {
    w: 'When',
    questionEn: 'When does the tiger wake up?',
    answerEn: 'At seven o\'clock in the morning!',
    emoji: '⏰',
  },
  {
    w: 'What',
    questionEn: 'What does the tiger like to play with?',
    answerEn: 'A bouncy red soccer ball!',
    emoji: '⚽',
  },
  {
    w: 'Why',
    questionEn: 'Why is the tiger smiling?',
    answerEn: 'Because it found its toy box!',
    emoji: '📦',
  },
  {
    w: 'Whose',
    questionEn: 'Whose toy box is next to the table?',
    answerEn: 'It is Deniz\'s toy box!',
    emoji: '🔑',
  },
];

export function normalizeQuestionChoice(text = '') {
  return String(text).toLowerCase().replace(/[^a-z]/g, '').trim();
}

export function buildWrongWCoachMessage(chosenW, correctW) {
  const chosen = getFiveWInfo(chosenW);
  const right = getFiveWInfo(correctW);
  if (!right) return 'Try another question word!';
  if (!chosen) return `Use "${right.id}" for ${right.ruleEn}.`;
  return `We use "${chosen.id}" for ${chosen.ruleEn}, not here! Try "${right.id}" for ${right.ruleEn}!`;
}

// =============================================================================
// SPACED REFRESHER LAB SCHEDULE (attached to V2DailySession Step 2)
// =============================================================================

export const REFRESHER_LAB_BY_DAY = {
  16: {
    labId: 'tiger_prep',
    isRefresher: false,
    mode: 'core',
    titleEn: 'Tiger Prepositions Lab',
    titleTr: 'Kaplanla Edat Oyunu',
    badgeLabel: 'Interactive Lab',
    introEn: 'Move the tiger around the room! Say and write where the tiger is.',
  },
  18: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'core',
    titleEn: 'Quick Refresher: Where Is the Tiger?',
    titleTr: 'Hızlı Hatırlatma: Kaplan Nerede?',
    badgeLabel: 'Refresher Game',
    introEn: 'Remember in, on, under & next to! Move the tiger and tell Leo.',
  },
  20: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Room Refresher: Tiger Hide & Seek',
    titleTr: 'Oda Tekrarı: Kaplan Saklambaç',
    badgeLabel: 'Refresher Game',
    introEn: 'Bonus spots unlocked: behind the tree, on the sofa & between!',
  },
  24: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Boss Refresher: Tiger Prepositions',
    titleTr: 'Boss Hatırlatma: Kaplan Edatları',
    badgeLabel: 'Refresher Game',
    introEn: 'Warm up your room & preposition superpowers before the Boss Show!',
  },
  25: {
    labId: 'detective_5w',
    isRefresher: false,
    mode: 'core',
    titleEn: '5W Question Detective',
    titleTr: '5W Soru Dedektifi',
    badgeLabel: 'Interactive Lab',
    introEn: 'Pick Who, Where, When, What, Why, or Whose — then ask the question!',
  },
  30: {
    labId: 'detective_5w',
    isRefresher: true,
    mode: 'core',
    titleEn: 'Boss Refresher: 5W Detective',
    titleTr: 'Boss Hatırlatma: 5W Dedektifi',
    badgeLabel: 'Refresher Game',
    introEn: 'Pick the right question word for each clue before the Unit 5 Boss Show!',
  },
  35: {
    labId: 'detective_5w',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Story Refresher: 5W Questions',
    titleTr: 'Hikâye Tekrarı: 5W Soruları',
    badgeLabel: 'Refresher Game',
    introEn: 'Great storytellers ask Who, Where, When, What, Why & Whose!',
  },
  36: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Finale Refresher: Tiger Hide & Seek',
    titleTr: 'Final Hatırlatma: Kaplan Saklambaç',
    badgeLabel: 'Refresher Game',
    introEn: 'Show how fast you can move, write & say every preposition!',
  },
  49: {
    labId: 'detective_5w',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Nature Refresher: Why & 5W Detective',
    titleTr: 'Doğa Hatırlatma: Why & 5W Dedektifi',
    badgeLabel: 'Refresher Game',
    introEn: 'Review all 6 question words while solving Why & Because clues!',
  },
  55: {
    labId: 'detective_5w',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Past Questions Refresher: 5W Detective',
    titleTr: 'Geçmiş Soru Tekrarı: 5W Dedektifi',
    badgeLabel: 'Refresher Game',
    introEn: 'Keep Who, What, Where, When, Why & Whose sharp!',
  },
  56: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Map Refresher: Where Is the Tiger?',
    titleTr: 'Harita Tekrarı: Kaplan Nerede?',
    badgeLabel: 'Refresher Game',
    introEn: 'Practice position words before following the treasure map!',
  },
  59: {
    labId: 'tiger_prep',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Castle Refresher: Tiger Hide & Seek',
    titleTr: 'Kale Tekrarı: Kaplan Saklambaç',
    badgeLabel: 'Refresher Game',
    introEn: 'Find every secret hiding spot and say it in English!',
  },
  60: {
    labId: 'detective_5w',
    isRefresher: true,
    mode: 'full',
    titleEn: 'Mystery Boss Refresher: 5W Detective',
    titleTr: 'Gizem Boss Tekrarı: 5W Dedektifi',
    badgeLabel: 'Refresher Game',
    introEn: 'Master every question word to solve the Castle Mystery!',
  },
};

export function getRefresherLabForDay(dayNumber) {
  const n = Number(dayNumber);
  if (!Number.isFinite(n)) return null;
  return REFRESHER_LAB_BY_DAY[n] || null;
}
