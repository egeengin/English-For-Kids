/**
 * Kid-friendly comedy data & pure helpers (100% English immersion)
 * Designed for 7-year-old learners to laugh while listening, reading, and speaking!
 */

export const LEO_COSTUMES = [
  { id: 'cap', emoji: '🧢', labelEn: 'Explorer' },
  { id: 'crown', emoji: '👑', labelEn: 'King' },
  { id: 'dino', emoji: '🦖', labelEn: 'Dino' },
  { id: 'pirate', emoji: '🏴‍☠️', labelEn: 'Pirate' },
  { id: 'party', emoji: '🥳', labelEn: 'Party' },
  { id: 'astronaut', emoji: '👩‍🚀', labelEn: 'Space' },
];

export const LEO_TICKLE_LINES = [
  'Hehe! Stop tickling my whiskers!',
  'Roar-haha! That really tickles!',
  'Boing! My mane is super bouncy!',
  'Hey! Did a giggly bug bite my nose?',
  'Whoa! I almost dropped my Lego brick!',
  'Giggle power activated! Let us learn!',
  'Haha! Do lions even wear silly hats?',
  'Tickle attack! Now give me a high five!',
];

export const KID_JOKES = [
  {
    id: 'banana',
    emoji: '🍌',
    setup: 'Why did the banana go to the doctor?',
    punchline: 'Because it was not peeling very well!',
    sfx: 'giggle',
  },
  {
    id: 'math',
    emoji: '📘',
    setup: 'Why was the math book sad?',
    punchline: 'Because it had too many problems!',
    sfx: 'boing',
  },
  {
    id: 'lego-car',
    emoji: '🧱',
    setup: 'What do you call a sleeping dinosaur?',
    punchline: 'A dino-snore!',
    sfx: 'toot',
  },
  {
    id: 'teddy',
    emoji: '🧸',
    setup: 'Why was the teddy bear never hungry?',
    punchline: 'Because it was always stuffed!',
    sfx: 'pop',
  },
  {
    id: 'shark',
    emoji: '🦈',
    setup: 'What is a shark’s favorite sandwich?',
    punchline: 'Peanut butter and jellyfish!',
    sfx: 'giggle',
  },
  {
    id: 'clock',
    emoji: '⏰',
    setup: 'Why did the boy throw his clock out the window?',
    punchline: 'He wanted to see time fly!',
    sfx: 'boing',
  },
  {
    id: 'egg',
    emoji: '🥚',
    setup: 'Why do eggs never tell jokes?',
    punchline: 'Because they might crack up!',
    sfx: 'pop',
  },
  {
    id: 'cow',
    emoji: '🐮',
    setup: 'Where do cows go on Friday night?',
    punchline: 'To the moo-vies!',
    sfx: 'toot',
  },
  {
    id: 'spaghetti',
    emoji: '🍝',
    setup: 'What do you call fake spaghetti?',
    punchline: 'An im-pasta!',
    sfx: 'giggle',
  },
  {
    id: 'frog',
    emoji: '🐸',
    setup: 'What happens to a frog’s car when it breaks?',
    punchline: 'It gets toad away!',
    sfx: 'boing',
  },
  {
    id: 'bike',
    emoji: '🚲',
    setup: 'Why cannot a bicycle stand up by itself?',
    punchline: 'Because it is two-tired!',
    sfx: 'pop',
  },
  {
    id: 'pirate',
    emoji: '🏴‍☠️',
    setup: 'What is a pirate’s favorite letter in English?',
    punchline: 'You think R, but it is the C!',
    sfx: 'toot',
  },
];

export const ISLAND_CRITTERS = [
  {
    id: 'crab',
    emoji: '🦀',
    name: 'Captain Pinch',
    line: 'Snap snap! Watch my sideways dance!',
    sfx: 'squeak',
    voiceStyle: 'crab',
    animation: 'crab-scuttle',
    gagProps: ['🫧', '🦀', '✨'],
    actionCaption: 'Snapping claws sideways!',
    accentClass: 'from-rose-100 via-orange-50 to-amber-100 border-rose-400',
  },
  {
    id: 'frog',
    emoji: '🐸',
    name: 'Bouncy Frog',
    line: 'Ribbit boing! Jump high like me!',
    sfx: 'boing',
    voiceStyle: 'frog',
    animation: 'bounce-drop',
    gagProps: ['🪰', '💦', '⭐'],
    actionCaption: 'Boinging super high!',
    accentClass: 'from-emerald-100 via-lime-50 to-teal-100 border-emerald-400',
  },
  {
    id: 'duck',
    emoji: '🦆',
    name: 'Giggle Duck',
    line: 'Quack quack! I hid the bananas!',
    sfx: 'quack',
    voiceStyle: 'duck',
    animation: 'peek-right',
    gagProps: ['🍌', '🍌', '💥'],
    actionCaption: 'Dropping secret bananas!',
    accentClass: 'from-yellow-100 via-amber-50 to-orange-100 border-amber-400',
  },
  {
    id: 'ufo',
    emoji: '🛸',
    name: 'Mini Alien',
    line: 'Beep boop! Take me to spaghetti!',
    sfx: 'robot',
    voiceStyle: 'alien',
    animation: 'ufo-zoom',
    gagProps: ['🍝', '🛸', '⚡'],
    actionCaption: 'Beaming up spaghetti!',
    accentClass: 'from-violet-100 via-fuchsia-50 to-sky-100 border-violet-400',
  },
  {
    id: 'dino',
    emoji: '🦖',
    name: 'Disco Dino',
    line: 'Roar-boogie! My tiny arms are doing a victory dance!',
    sfx: 'toot',
    voiceStyle: 'dino',
    animation: 'disco-spin',
    gagProps: ['🪩', '🎵', '💥'],
    actionCaption: 'Tiny-arm disco dance!',
    accentClass: 'from-lime-100 via-emerald-50 to-yellow-100 border-lime-500',
  },
  {
    id: 'dragon',
    emoji: '🐉',
    name: 'Sneezy Dragon',
    line: 'Ah-choo! Oops, I sneezed rainbow bubbles on your screen!',
    sfx: 'slide',
    voiceStyle: 'dragon',
    animation: 'dragon-sneeze',
    gagProps: ['🌈', '🫧', '✨'],
    actionCaption: 'Sneezing rainbow bubbles!',
    accentClass: 'from-sky-100 via-indigo-50 to-pink-100 border-indigo-400',
  },
];

export const SILLY_SURPRISE_GUESTS = [
  {
    id: 'banana',
    emoji: '🍌',
    name: 'Slippery Banana',
    line: 'Whoa! Watch out, I am slipping on my own peel! Wee!',
    sfx: 'slide',
    voiceStyle: 'duck',
    animation: 'zoom-across',
    gagProps: ['🍌', '💨', '⭐'],
    actionCaption: 'Slipping across your screen!',
    accentClass: 'from-yellow-100 via-amber-50 to-yellow-200 border-amber-400',
  },
  {
    id: 'goofy-bot',
    emoji: '🤖',
    name: 'Goofy Bot',
    line: 'Beep boop! Error! Too many smart answers! Initiating silly dance!',
    sfx: 'robot',
    voiceStyle: 'robot',
    animation: 'disco-spin',
    gagProps: ['⚡', '🔩', '🪩'],
    actionCaption: 'Short-circuiting with giggles!',
    accentClass: 'from-cyan-100 via-sky-50 to-indigo-100 border-cyan-400',
  },
  {
    id: 'rocket-frog',
    emoji: '🐸',
    name: 'Rocket Frog',
    line: 'Ribbit boing! Your brain is faster than my giant frog tongue!',
    sfx: 'boing',
    voiceStyle: 'frog',
    animation: 'bounce-drop',
    gagProps: ['🚀', '🫧', '⭐'],
    actionCaption: 'Super-boinging over your quiz!',
    accentClass: 'from-emerald-100 via-green-50 to-lime-100 border-emerald-400',
  },
  {
    id: 'prof-quack',
    emoji: '🦆',
    name: 'Professor Quack',
    line: 'Quack quack! You just earned a golden rubber duck award!',
    sfx: 'quack',
    voiceStyle: 'duck',
    animation: 'peek-right',
    gagProps: ['🎓', '🍌', '✨'],
    actionCaption: 'Honking a duck diploma!',
    accentClass: 'from-amber-100 via-yellow-50 to-orange-100 border-amber-400',
  },
  {
    id: 'disco-dino',
    emoji: '🦖',
    name: 'Disco Dino',
    line: 'Roar-boogie! My tiny arms are doing a victory dance!',
    sfx: 'toot',
    voiceStyle: 'dino',
    animation: 'disco-spin',
    gagProps: ['🪩', '🎵', '💥'],
    actionCaption: 'Stomping a victory boogie!',
    accentClass: 'from-lime-100 via-emerald-50 to-yellow-100 border-lime-500',
  },
  {
    id: 'sneezy-dragon',
    emoji: '🐉',
    name: 'Sneezy Dragon',
    line: 'Ah-choo! Oops, I sneezed rainbow bubbles on your screen!',
    sfx: 'slide',
    voiceStyle: 'dragon',
    animation: 'dragon-sneeze',
    gagProps: ['🌈', '🫧', '✨'],
    actionCaption: 'Sneezing rainbow bubbles!',
    accentClass: 'from-sky-100 via-indigo-50 to-pink-100 border-indigo-400',
  },
  {
    id: 'pasta-alien',
    emoji: '🛸',
    name: 'Spaghetti Alien',
    line: 'Bleep bloop! Earth kid brain power is off the charts!',
    sfx: 'robot',
    voiceStyle: 'alien',
    animation: 'ufo-zoom',
    gagProps: ['🍝', '🛸', '🌟'],
    actionCaption: 'Abducting a plate of pasta!',
    accentClass: 'from-purple-100 via-fuchsia-50 to-sky-100 border-purple-400',
  },
  {
    id: 'captain-pinch',
    emoji: '🦀',
    name: 'Captain Pinch',
    line: 'Snap snap! High claw for an awesome English superstar!',
    sfx: 'squeak',
    voiceStyle: 'crab',
    animation: 'crab-scuttle',
    gagProps: ['🦀', '🫧', '🎉'],
    actionCaption: 'Clapping with giant claws!',
    accentClass: 'from-rose-100 via-orange-50 to-pink-100 border-rose-400',
  },
];

export const SILLY_SENTENCE_PARTS = {
  subjects: [
    { emoji: '🦁', text: 'A flying lion' },
    { emoji: '🦖', text: 'A tiny T-Rex' },
    { emoji: '🤖', text: 'A ticklish robot' },
    { emoji: '🦆', text: 'A grumpy duck' },
    { emoji: '👽', text: 'A cheeky alien' },
    { emoji: '🐶', text: 'A super puppy' },
  ],
  verbs: [
    { emoji: '🍽️', text: 'ate' },
    { emoji: '💃', text: 'danced with' },
    { emoji: '🚀', text: 'launched' },
    { emoji: '🎨', text: 'painted' },
    { emoji: '🫧', text: 'tickled' },
    { emoji: '⚽', text: 'kicked' },
  ],
  objects: [
    { emoji: '🍝', text: 'giant spaghetti' },
    { emoji: '🧱', text: 'a bouncy Lego shoe' },
    { emoji: '🍌', text: 'ten yellow bananas' },
    { emoji: '🧦', text: 'stinky green socks' },
    { emoji: '🍕', text: 'a sparkly pizza' },
    { emoji: '🎈', text: 'a purple balloon' },
  ],
  places: [
    { emoji: '🛁', text: 'in the bathtub!' },
    { emoji: '🌙', text: 'on the moon!' },
    { emoji: '🏊', text: 'inside the swimming pool!' },
    { emoji: '🏫', text: 'under the school desk!' },
    { emoji: '🏝️', text: 'behind a coconut tree!' },
    { emoji: '⚽', text: 'on top of the soccer goal!' },
  ],
};

export const SILLY_VOICE_CHALLENGES = [
  { id: 'robot', emoji: '🤖', label: 'Robot Voice', voiceStyle: 'robot', prompt: 'Say it like a silly beep-boop robot!' },
  { id: 'dino', emoji: '🦖', label: 'Giant Dino', voiceStyle: 'dino', prompt: 'Say it like a giant stomping dinosaur!' },
  { id: 'mouse', emoji: '🐭', label: 'Tiny Mouse', voiceStyle: 'duck', prompt: 'Say it in a tiny squeaky mouse voice!' },
  { id: 'pirate', emoji: '🏴‍☠️', label: 'Pirate Captain', voiceStyle: 'pirate', prompt: 'Say it like a cheerful pirate captain!' },
  { id: 'opera', emoji: '🎤', label: 'Superstar', voiceStyle: 'superstar', prompt: 'Sing it like a pop superstar on stage!' },
];

export const FUNNY_COMBO_CHEERS = [
  '🚀 Brain turbo mode!',
  '🦁 Lion-tastic!',
  '🍕 Pizza power!',
  '🦖 Dino-mite!',
  '⚡ Super silly genius!',
  '🎩 Hats off to you!',
];

export const FUNNY_OOPS_LINES = [
  'Oopsie daisy! Even lions sneeze!',
  'Boing! Try another one!',
  'Whoops! That one was ticklish!',
  'Haha, nice try! Peek again!',
];

export function getNextCyclicIndex(current, length) {
  if (!Number.isFinite(length) || length <= 0) return 0;
  return (Math.max(0, Number(current) || 0) + 1) % length;
}

export function getRandomSillyIndices(rng = Math.random) {
  return {
    s: Math.floor(rng() * SILLY_SENTENCE_PARTS.subjects.length),
    v: Math.floor(rng() * SILLY_SENTENCE_PARTS.verbs.length),
    o: Math.floor(rng() * SILLY_SENTENCE_PARTS.objects.length),
    p: Math.floor(rng() * SILLY_SENTENCE_PARTS.places.length),
  };
}

export function buildSillySentence(indices = { s: 0, v: 0, o: 0, p: 0 }) {
  const s = SILLY_SENTENCE_PARTS.subjects[(indices.s || 0) % SILLY_SENTENCE_PARTS.subjects.length];
  const v = SILLY_SENTENCE_PARTS.verbs[(indices.v || 0) % SILLY_SENTENCE_PARTS.verbs.length];
  const o = SILLY_SENTENCE_PARTS.objects[(indices.o || 0) % SILLY_SENTENCE_PARTS.objects.length];
  const p = SILLY_SENTENCE_PARTS.places[(indices.p || 0) % SILLY_SENTENCE_PARTS.places.length];

  const parts = [s.text, v.text, o.text, p.text];
  return {
    slots: { s, v, o, p },
    parts,
    fullText: parts.join(' '),
    emojis: `${s.emoji} ${v.emoji} ${o.emoji} ${p.emoji}`,
  };
}

export function getFunnyLineByIndex(list = [], idx = 0) {
  if (!Array.isArray(list) || list.length === 0) return '';
  const safeIdx = Math.abs(Math.floor(Number(idx) || 0)) % list.length;
  return list[safeIdx];
}

export function pickSillySurpriseGuest(seedIndex = 0) {
  const safeIdx = Math.abs(Math.floor(Number(seedIndex) || 0)) % SILLY_SURPRISE_GUESTS.length;
  return SILLY_SURPRISE_GUESTS[safeIdx];
}

export function shouldTriggerQuizSurprise(correctCount = 0, streak = 0) {
  const count = Math.floor(Number(correctCount) || 0);
  const s = Math.floor(Number(streak) || 0);
  return s === 3 || s === 6 || (count > 0 && count % 4 === 0);
}
