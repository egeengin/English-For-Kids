import { writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

import { CURRICULUM_LEVELS } from '../src/data/curriculum.js';
import { DAILY_EXPEDITION_DAYS, DISCOVERY_STAGES } from '../src/data/dailyMissionsData.js';
import { EXTRA_LEVELS } from '../src/data/extraLevelsData.js';
import { SCENES_DATA } from '../src/data/scenesData.js';
import { getStoryWorlds } from '../src/data/storyData.js';
import { VOCAB_BANK_500 } from '../src/data/vocabularyBank500.js';
import { DAY_LESSONS } from '../src/data/dailyLessonsData.js';
import { ISLAND_STOPS_BY_DAY_ID } from '../src/data/islandMapData.js';
import { V2_CURRICULUM_DAYS } from '../src/data/v2CurriculumData.js';
import {
  V2_STICKERS,
  V2_PET_ITEMS,
  V2_PRAISE_EPISODES,
} from '../src/data/v2RewardsData.js';
import { LEO_MISSIONS, getOfflineLeoResponse } from '../src/utils/gemini.js';
import { cleanTextForTTS } from '../src/utils/speech.js';
import { isPureTurkishText, splitBilingualSegments } from '../src/utils/bilingualSpeech.js';
import {
  LEO_TICKLE_LINES,
  KID_JOKES,
  ISLAND_CRITTERS,
  SILLY_SURPRISE_GUESTS,
  SILLY_SENTENCE_PARTS,
  SILLY_VOICE_CHALLENGES,
} from '../src/data/funnyData.js';

function cleanText(text) {
  return cleanTextForTTS(text);
}

function cleanOptionForSpeech(text) {
  return String(text || '')
    .replace(/[^\p{L}\p{N}\s']/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function hashClip(text) {
  return createHash('sha256').update(`en\0${text}`).digest('hex').slice(0, 16);
}

const en = new Set();
const voiceStyleByText = new Map();
const add = (val, voiceStyle = null) => {
  const cleaned = cleanText(val);
  if (cleaned && cleaned.length > 0) {
    en.add(cleaned);
    if (voiceStyle) {
      voiceStyleByText.set(cleaned, voiceStyle);
    }
  }
};

// 1. Curriculum Levels
for (const lvl of CURRICULUM_LEVELS || []) {
  for (const it of lvl.items || []) {
    add(it.word);
    add(it.hintSentence);
    add(it.dadPrompt);
  }
}

// 2. Extra Levels
for (const lvl of EXTRA_LEVELS || []) {
  for (const it of lvl.items || []) {
    add(it.word);
    add(it.hintSentence);
  }
}

// 3. Vocab bank 500 (Balloon Pop words, clues, and repeat phrases)
for (const it of VOCAB_BANK_500 || []) {
  add(it.word);
  if (it.questionEn) add(it.questionEn);
  if (it.repeatPhrase) {
    add(it.repeatPhrase);
    add(`Great job! ${it.repeatPhrase}`);
  }
}

// 4. Daily Lessons
for (const day of Object.values(DAY_LESSONS || {})) {
  for (const cl of day.chantLines || []) add(cl.en);
  for (const vc of day.visualCards || []) add(vc.en);
  for (const sp of day.patterns || []) {
    for (const opt of sp.options || []) add(opt.fullEn);
  }
}

// 5. Daily Missions
for (const day of DAILY_EXPEDITION_DAYS || []) {
  for (const v of day.vocabFocus || []) {
    add(v.en);
    if (v.exampleEn) add(v.exampleEn);
  }
  for (const q of day.questions || []) {
    add(q.promptEn);
    for (const opt of q.options || []) add(opt.textEn);
  }
}
for (const stg of DISCOVERY_STAGES || []) {
  add(stg.introSpeechEn);
  for (const q of stg.questions || []) {
    add(q.promptEn);
    for (const opt of q.options || []) add(opt.textEn);
  }
}

// 6. Scenes
for (const sc of Object.values(SCENES_DATA || {})) {
  for (const d of sc.differences || []) {
    add(d.audioKey || d.targetWord);
    add(d.targetWord);
    add(d.sentence);
    if (d.differenceText) {
      add(`${d.name}! ${d.differenceText}`);
    }
  }
}

// 7. Story Worlds
for (const w of getStoryWorlds('Deniz') || []) {
  for (const ch of w.chapters || []) {
    add(ch.characterLine);
    for (const rawWord of String(ch.characterLine || '').split(' ')) {
      const cleanWord = rawWord.toLowerCase().replace(/[^a-z]/g, '');
      if (cleanWord) add(cleanWord);
    }
    for (const c of ch.choices || []) {
      add(c.text);
      if (c.characterReply) add(c.characterReply.text);
    }
    for (const p of ch.sceneBackdrop?.props || []) {
      add(p.name);
      add(`Find the ${p.name}!`);
      add(`Great job! ${p.name}!`);
    }
    for (const spot of ch.sceneBackdrop?.hotspots || []) {
      add(spot.speakText || spot.name);
      add(spot.name);
      add(`Find the ${spot.name}!`);
      add(`Great job! ${spot.name}!`);
    }
    if (ch.sentenceBuilder?.words) {
      add(ch.sentenceBuilder.words.join(' '));
      for (const word of ch.sentenceBuilder.words) {
        add(word.replace(/[^a-zA-Z]/g, ''));
      }
    }
  }
}

// 8. Phonics
const phonemes = [
  'ah', 'buh', 'kuh', 'duh', 'eh', 'fff', 'guh', 'huh', 'ih', 'juh',
  'lll', 'mmm', 'nnn', 'aw', 'puh', 'kwuh', 'rrr', 'sss', 'tuh', 'uh',
  'vvv', 'wuh', 'ks', 'yuh', 'zzz'
];
for (const p of phonemes) add(p);

// 9. Phonics words
const phonicsWords = [
  'cat', 'dog', 'sun', 'bus', 'pen', 'cup', 'fox', 'pig', 'hat', 'box', 'bug', 'van'
];
for (const pw of phonicsWords) add(pw);

// 10. Common
const common = [
  'Awesome!', 'Great job!', 'Try again!', 'Almost there!', 'You can do it!',
  'Awesome memory! You matched them all!', 'Great reading! You got it!',
  "Good try! Let's listen again.", 'Awesome! That is right!',
  'Level up! Great speaking!', 'Max level! Awesome!',
  'Hello Leo!', 'Time for school!', 'Breakfast time!',
  'Milk and bread, please!', 'No, thank you.', 'Yes, please!',
  'Are you ready?', "Yes, let's go!", 'How are you today?',
  'I am happy!', 'I am sleepy.', 'What is your name?',
  'My name is Leo!', "Yes, let's play!", 'See you tomorrow!',
  'Goodbye!', 'Welcome to school!', 'Teacher', 'Friend', 'School',
  'Hello Deniz!', 'My name is Deniz!',
  'Awesome speaking!', 'Almost there, try again!', 'Great!',
  'Good morning, Deniz! Time for school!',
  'Good morning, Deniz! How are you today?',
  'Good morning, sunshine! Breakfast is ready on the table!',
  'Goodbye Deniz!'
];
for (const c of common) add(c);

// 10b. QuestionQuizGame
try {
  const qqCode = readFileSync('src/components/QuestionQuizGame.jsx', 'utf8');
  const startIdx = qqCode.indexOf('const QUESTION_BANK = [');
  const endIdx = qqCode.indexOf('export default function QuestionQuizGame');
  if (startIdx !== -1 && endIdx !== -1) {
    const bankCode = qqCode.slice(startIdx, endIdx).replace('const QUESTION_BANK =', 'return');
    const bank = new Function(bankCode)();
    for (const item of bank || []) {
      add(item.q);
      add(item.word);
      for (const opt of item.options || []) {
        add(cleanOptionForSpeech(opt.text));
      }
    }
  }
} catch {
  // ignore
}

// 11. Mini Books
try {
  const mbCode = readFileSync('src/components/MiniBooksReader.jsx', 'utf8');
  const startIdx = mbCode.indexOf('function getMiniBooks');
  const endIdx = mbCode.indexOf('export default function MiniBooksReader');
  if (startIdx !== -1 && endIdx !== -1) {
    const fnCode = mbCode.slice(startIdx, endIdx);
    const getMiniBooksFn = new Function(fnCode + "; return getMiniBooks('Deniz');")();
    for (const b of getMiniBooksFn || []) {
      for (const p of b.pages || []) {
        add(p.text);
        for (const rawWord of String(p.text || '').split(' ')) {
          const cleanWord = rawWord.replace(/[^a-zA-Z']/g, '');
          if (cleanWord) add(cleanWord);
        }
      }
      add(b.question);
      for (const opt of b.options || []) {
        add(opt.text);
        const cleanOpt = cleanOptionForSpeech(opt.text);
        if (cleanOpt) {
          add(cleanOpt);
          add(`That is ${cleanOpt}. I am asking: ${b.question}`);
        }
        const alphaOnlyOpt = String(opt.text || '').replace(/[^\p{L}\p{N}\s]/gu, '').trim();
        if (alphaOnlyOpt) {
          add(alphaOnlyOpt);
          add(`That is ${alphaOnlyOpt}. I am asking: ${b.question}`);
        }
      }
    }
  }
} catch {
  // ignore
}

// 12. Adventure Island stops & Leo greetings/celebrations
for (const stop of Object.values(ISLAND_STOPS_BY_DAY_ID || {})) {
  add(stop.titleEn);
  add(String(stop.taglineEn || '').replace(/&/g, ' and '));
  add(`Hi Deniz! Ready for Stop ${stop.stopNumber}: ${stop.titleEn}?`);
  add(`Woohoo, Deniz! Stop ${stop.stopNumber} is complete!`);
  add(`Amazing job Deniz! You finished Stop ${stop.stopNumber}!`);
}
for (const n of [1, 2, 3]) {
  add(`Great going, Deniz! Just ${n} more to open the chest!`);
}
add('Awesome job Deniz! You opened the treasure chest!');
add('Welcome to Arcade Pier, Deniz! Pick a game to win stars!');
add('Pick a game, Deniz! Your progress is saved automatically!');
add('Pick the REAL Action and Place to build a true English sentence!');
add('Listen to all 4 phrases, or tap Say It to echo me!');
add('Listen to all 6 phrases, or tap Say It to echo me!');
add('Watch the fireworks!');
add('Your turn, Deniz! Listen and say this aloud!');
add('Superstar Deniz! You spoke every phrase!');
add('Great speaking!');

// 13. Walkie-Talkie Leo Missions
for (const m of LEO_MISSIONS || []) {
  if (typeof m.starterEn === 'function') add(m.starterEn('Deniz'));
  for (const h of m.starterHints || []) add(h);
  for (const sp of m.stepPrompts || []) {
    add(sp.en);
    for (const h of sp.hints || []) add(h);
  }
}

// 14. QuickSpeakGame
try {
  const qsCode = readFileSync('src/components/QuickSpeakGame.jsx', 'utf8');
  for (const match of qsCode.matchAll(/phrase:\s*'([^']+)'/g)) {
    add(match[1]);
  }
} catch {
  // ignore
}

// 15. ListenColorGame
for (const prompt of [
  'Color the car red!',
  'Color the elephant blue!',
  'Color the umbrella yellow!',
  'Color the dinosaur green!',
  'Color the backpack purple!',
  'Red',
  'Blue',
  'Yellow',
  'Green',
  'Purple',
  'Awesome! red Car!',
  'Awesome! blue Elephant!',
  'Awesome! yellow Umbrella!',
  'Awesome! green Dinosaur!',
  'Awesome! purple Backpack!',
]) {
  add(prompt);
}

// 16. PutItThereGame
for (const prompt of [
  'Put the soccer ball UNDER the table!',
  'Put the orange cat ON the sofa!',
  'Put the teddy bear IN the box!',
  'Put the puppy BEHIND the tree!',
  'Put the shoes UNDER the chair!',
  'Great! On the sofa!',
  'Great! Under the table!',
  'Great! In the box!',
  'Great! Behind the tree!',
  'Great! Under the chair!',
]) {
  add(prompt);
}

// 17. StickerCollection
try {
  const scCode = readFileSync('src/components/StickerCollection.jsx', 'utf8');
  const startIdx = scCode.indexOf('const STICKER_BADGES = [');
  const endIdx = scCode.indexOf('export default function StickerCollection');
  if (startIdx !== -1 && endIdx !== -1) {
    const badgesCode = scCode.slice(startIdx, endIdx).replace('const STICKER_BADGES =', 'return');
    const badges = new Function(badgesCode)();
    for (const b of badges || []) {
      for (const line of b.powerLines || []) add(line);
      add(`Earn ${b.cost} bricks to unlock ${b.title}!`);
      add(`Max level! Awesome ${b.title}!`);
    }
  }
} catch {
  // ignore
}

// 18. RhymingPairsGame & SoundDetectiveGame
try {
  const rpCode = readFileSync('src/components/RhymingPairsGame.jsx', 'utf8');
  for (const match of rpCode.matchAll(/left:\s*\{\s*word:\s*'([^']+)'[^}]*\},\s*right:\s*\{\s*word:\s*'([^']+)'/g)) {
    add(match[1]);
    add(match[2]);
    add(`${match[1]} and ${match[2]} rhyme!`);
  }
  const sdCode = readFileSync('src/components/SoundDetectiveGame.jsx', 'utf8');
  for (const match of sdCode.matchAll(/word:\s*'([^']+)'/g)) {
    add(match[1]);
  }
} catch {
  // ignore
}

// 19. Silly Island, Jokes, Critters, Surprise Guests, Tickles & Sentence Lab
for (const line of LEO_TICKLE_LINES || []) add(line, 'comic');
for (const joke of KID_JOKES || []) {
  add(joke.setup);
  add(joke.punchline, 'comic');
}
for (const critter of ISLAND_CRITTERS || []) {
  add(critter.line, critter.voiceStyle || 'comic');
}
for (const guest of SILLY_SURPRISE_GUESTS || []) {
  add(guest.line, guest.voiceStyle || 'comic');
}
for (const group of Object.values(SILLY_SENTENCE_PARTS || {})) {
  for (const part of group || []) add(part.text);
}
for (const vc of SILLY_VOICE_CHALLENGES || []) {
  add(vc.prompt, vc.voiceStyle || 'comic');
}
add('Mix crazy bricks to build a funny English sentence!');

// 20. Carrier phrases used by resolveSequentialAssets
for (const carrier of [
  'Find',
  'Find the',
  'I am asking for',
  'I am asking:',
  'Not there!',
  'That word does not fit. I am asking for',
  'That is',
  'Good try! Find',
  'Not this one. I am asking for',
  'Great!',
  'Great job!',
  'Awesome!',
]) {
  add(carrier);
}

// 21. DailySingLearn 64 Sandbox sentence combinations
for (const subj of ['I', 'My friend', 'The fox', 'Dad']) {
  for (const act of ['can swim', 'have got a rocket', 'played basketball', 'is faster than a car']) {
    for (const extra of ['every day', 'in the park', 'at 8 o’clock', 'tomorrow']) {
      add(`${subj} ${act} ${extra}!`);
    }
  }
}

// 22. Offline Leo companion replies & hints
for (const msg of ['', 'hello', 'color', 'name', 'how are you', 'car', 'rocket', 'cat', 'pizza', 'lego']) {
  for (const stepIdx of [0, 1, 2]) {
    const res = getOfflineLeoResponse(msg, 'Deniz', 'free', stepIdx);
    add(res.replyEn);
    for (const h of res.hints || []) add(h);
  }
}

// 23. Individual letters A-Z (PhonicsBuilder sequential spelling)
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  add(letter);
}

// 24. LegoDiorama sticker palette words
for (const word of [
  'Deniz',
  'Leo the Builder',
  'School Bus',
  'Race Car',
  'Rocket',
  'Dog',
  'Cat',
  'Tree',
  'Balloons',
  'Trophy',
  'Ice Cream',
  'Red Brick',
  'Star',
  'Sun',
]) {
  add(word);
}

// 25. PutItThereGame spot labels
for (const label of [
  'On the sofa',
  'Under the table',
  'In the box',
  'Behind the tree',
  'Under the chair',
]) {
  add(label);
}

// 26. DailyRecallModal greeting phrases
for (const phrase of [
  'Welcome back, Deniz!',
  'Great job yesterday!',
  'Great job last time!',
  "I am excited to learn with you today! Let's read mini-books, practice new words, and build awesome Lego models!",
  "Let's build and learn today!",
]) {
  add(phrase);
}
for (let streak = 1; streak <= 30; streak++) {
  add(`You are on a ${streak}-day streak!`);
}

// 27. Version 2.0 Single-Track Curriculum, Stickers, Pet & Deniz Praise Cinema
for (const day of V2_CURRICULUM_DAYS || []) {
  add(day.titleEn);
  add(`Day ${day.dayNumber}: ${day.titleEn}`);
  if (day.grammarSpotlight?.exampleEn) {
    add(day.grammarSpotlight.exampleEn);
  }
  for (const w of day.newWords || []) {
    add(w.en);
    add(w.exampleEn);
  }
  for (const c of day.miniChantLines || []) {
    add(c.en);
  }
  for (const q of day.questions || []) {
    add(q.promptEn);
    if (q.audioPromptEn) add(q.audioPromptEn);
    for (const opt of q.options || []) {
      add(opt.textEn);
    }
  }
  for (const sb of day.sentenceBuilder || []) {
    add(sb.fullEn);
    for (const word of sb.targetWords || []) {
      add(word.replace(/[.,!?:;]+$/g, ''));
    }
    for (const word of sb.distractorWords || []) {
      add(word.replace(/[.,!?:;]+$/g, ''));
    }
  }
  for (const st of day.speakTargets || []) {
    add(st.en);
  }
}

for (const sticker of V2_STICKERS || []) {
  add(sticker.voiceLineEn);
}
for (const petItem of V2_PET_ITEMS || []) {
  add(petItem.voiceLineEn);
}
for (const ep of V2_PRAISE_EPISODES || []) {
  add(ep.titleEn);
  for (const scene of ep.scenes || []) {
    add(scene.headlineEn);
    add(scene.narrationEn);
  }
}
add('Great! Tap the green button to finish!');
add('Try again! Tap Listen or Speak again!');

const all = [...en].map((t) => {
  const entry = {
    text: t,
    hash: hashClip(t),
    isPureTurkish: isPureTurkishText(t),
    segments: splitBilingualSegments(t),
  };
  const style = voiceStyleByText.get(t);
  if (style) entry.voiceStyle = style;
  return entry;
});
console.log('Total unique English speech texts:', all.length);
await writeFile('scripts/speech_targets.json', `${JSON.stringify(all, null, 2)}\n`);
console.log('Saved to scripts/speech_targets.json');
