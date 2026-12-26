import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, ArrowRight, ArrowLeft, BookOpen, CheckCircle2, Sparkles, Mic } from 'lucide-react';
import { VOCAB_BANK_500 } from '../data/vocabularyBank500';
import { speakEnglish, stopSpeech, triggerHoverSpeech, cancelHoverSpeech, prefetchSpeech, stripOptionTrailingPunctuation } from '../utils/speech';
import { playSnap, playStarSparkle, playTap, playDiDit, playGentleWobble } from '../utils/soundEffects';
import { loadCompletedSet, markCompletedId } from '../utils/seenTracker';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';

const COMPLETED_MINIBOOKS_KEY = 'lego_completed_minibooks_v1';
const VOCAB_EMOJI_BY_WORD = Object.fromEntries(
  VOCAB_BANK_500.map((item) => [String(item.word || '').toLowerCase(), item.emoji || '⭐'])
);

function cleanOptionForSpeech(text) {
  return String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[0-9]+[^\p{L}\p{N}\s]/gu, '')
    .replace(/[^\p{L}\p{N}\s.,'’"-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getMiniBooks(childName = 'Deniz') {
  const rawBooks = [
    {
      id: 'antalya_book',
      title: `${childName} Goes to Antalya`,
      emoji: '✈️',
      color: 'from-sky-500 to-cyan-500',
      pages: [
        { emoji: '🧳', text: `${childName} packs a red suitcase.` },
        { emoji: '✈️', text: 'The big airplane flies to Antalya.' },
        { emoji: '🌊', text: `${childName} goes down the fast water slide!` },
        { emoji: '🍔', text: 'Then we eat a yummy burger and fries.' },
      ],
      question: `Where did ${childName} go on the airplane?`,
      options: [
        { text: 'Antalya ☀️', isCorrect: true },
        { text: 'Istanbul ⛴️', isCorrect: false },
        { text: 'Aachen 🏫', isCorrect: false },
      ],
    },
    {
      id: 'ballorig_book',
      title: `${childName} at Ballorig`,
      emoji: '🎂',
      color: 'from-pink-500 to-fuchsia-500',
      pages: [
        { emoji: '🎈', text: `Today is a birthday party at Ballorig!` },
        { emoji: '🔴', text: `${childName} jumps into the colorful ball pit.` },
        { emoji: '🤸', text: 'Friends bounce high on the trampoline.' },
        { emoji: '🎂', text: 'Everyone sings Happy Birthday and eats cake!' },
      ],
      question: `What did ${childName} jump into at Ballorig?`,
      options: [
        { text: 'The ball pit 🔴', isCorrect: true },
        { text: 'The water slide 🌊', isCorrect: false },
        { text: 'The sandbox 🏖️', isCorrect: false },
      ],
    },
    {
      id: 'lost_ball_book',
      title: 'Where Is the Ball?',
      emoji: '⚽',
      color: 'from-emerald-500 to-teal-500',
      pages: [
        { emoji: '🐱', text: 'The orange cat sleeps on the blue sofa.' },
        { emoji: '🧸', text: 'The teddy bear sits in the purple box.' },
        { emoji: '🐶', text: 'The puppy hides behind the big tree.' },
        { emoji: '⚽', text: 'Aha! The soccer ball is under the table!' },
      ],
      question: 'Where is the soccer ball hiding?',
      options: [
        { text: 'Under the table ⬇️', isCorrect: true },
        { text: 'On the sofa 🛋️', isCorrect: false },
        { text: 'Behind the tree 🌳', isCorrect: false },
      ],
    },
    {
      id: 'istanbul_book',
      title: 'Istanbul Ferry Adventure',
      emoji: '⛴️',
      color: 'from-blue-600 to-indigo-600',
      pages: [
        { emoji: '⛴️', text: `${childName} rides a big white ferry in Istanbul.` },
        { emoji: '🕊️', text: 'Hungry seagulls fly next to the boat!' },
        { emoji: '🥯', text: 'We eat warm sesame simit on the deck.' },
        { emoji: '🌉', text: 'Look at the tall Galata Tower and bridge!' },
      ],
      question: 'What flies next to the ferry in Istanbul?',
      options: [
        { text: 'Seagulls 🕊️', isCorrect: true },
        { text: 'Elephants 🐘', isCorrect: false },
        { text: 'Penguins 🐧', isCorrect: false },
      ],
    },
    {
      id: 'parents_work_book',
      title: "Mom and Dad's Super Jobs",
      emoji: '💻',
      color: 'from-rose-500 to-amber-500',
      pages: [
        { emoji: '📡', text: 'Dad is a clever engineer building fast networks.' },
        { emoji: '💻', text: `${childName} presses keys on Dad's big computer monitor.` },
        { emoji: '🏥', text: 'Mom is a kind doctor working at the big hospital.' },
        { emoji: '🩺', text: 'Mom helps patients stay calm and feel better safely!' },
      ],
      question: 'Where does Mom care for her patients?',
      options: [
        { text: 'At the big hospital 🏥', isCorrect: true },
        { text: 'At a bakery 🧁', isCorrect: false },
        { text: 'At a fire station 🚒', isCorrect: false },
      ],
    },
    {
      id: 'swimming_silver_book',
      title: `${childName}'s Silver Medal Swim`,
      emoji: '🏊',
      color: 'from-cyan-500 to-blue-600',
      pages: [
        { emoji: '🏊', text: `Every Sunday, ${childName} practices at the swimming pool.` },
        { emoji: '🥽', text: `${childName} wears cool goggles and swims fast laps!` },
        { emoji: '🤿', text: 'He dives deep down to pick up diving rings.' },
        { emoji: '🥈', text: 'He is working hard to earn the shiny Silver Medal!' },
      ],
      question: `What medal is ${childName} working hard to earn?`,
      options: [
        { text: 'Silver Medal 🥈', isCorrect: true },
        { text: 'Bronze Trophy 🥉', isCorrect: false },
        { text: 'Swimming Cap 🧢', isCorrect: false },
      ],
    },
    {
      id: 'lego_master_book',
      title: `${childName} the Lego Master`,
      emoji: '🧱',
      color: 'from-amber-500 to-red-600',
      pages: [
        { emoji: '🧱', text: `${childName} has built huge Lego sets with thousands of bricks!` },
        { emoji: '🏰', text: 'He snaps bricks together to create grand castles and towers.' },
        { emoji: '🚀', text: 'He designs speedy rockets and futuristic spaceships.' },
        { emoji: '🏆', text: 'Everyone says: Deniz is a real Lego Master Builder!' },
      ],
      question: `What does ${childName} build with thousands of bricks?`,
      options: [
        { text: 'Castles, towers and rockets 🚀', isCorrect: true },
        { text: 'Wooden tables and chairs 🪑', isCorrect: false },
        { text: 'Paper airplanes 📄', isCorrect: false },
      ],
    },
    {
      id: 'baking_treats_book',
      title: 'Baking Cake and Pudding',
      emoji: '🍮',
      color: 'from-amber-400 to-orange-500',
      pages: [
        { emoji: '👨‍🍳', text: `${childName}, Mom, and Dad bake treats in the kitchen.` },
        { emoji: '🎂', text: 'Together, they stir sweet batter to bake a fluffy cake.' },
        { emoji: '🍫', text: 'Then they cook warm, chocolatey pudding on the stove!' },
        { emoji: '😋', text: 'Yum! Baking together at home is so sweet!' },
      ],
      question: `What do ${childName} and his parents bake together?`,
      options: [
        { text: 'Fluffy cake and pudding 🎂', isCorrect: true },
        { text: 'Pepperoni pizza 🍕', isCorrect: false },
        { text: 'Apple pie and tea 🥧', isCorrect: false },
      ],
    },
    {
      id: 'piano_monday_book',
      title: 'Monday Piano Music',
      emoji: '🎹',
      color: 'from-indigo-500 to-purple-600',
      pages: [
        { emoji: '🎹', text: `Every Monday, ${childName} has piano class with his music teacher.` },
        { emoji: '🎼', text: 'He places his fingers on the black and white keys.' },
        { emoji: '🎶', text: 'He plays cheerful notes: Do, Re, Mi, Fa, Sol!' },
        { emoji: '👏', text: 'His teacher smiles and claps for the beautiful melody!' },
      ],
      question: `Which instrument does ${childName} play every Monday?`,
      options: [
        { text: 'The piano 🎹', isCorrect: true },
        { text: 'The guitar 🎸', isCorrect: false },
        { text: 'The drums 🥁', isCorrect: false },
      ],
    },
    {
      id: 'nirvana_hotel_book',
      title: 'Holiday at Nirvana Cosmopolitan',
      emoji: '🏨',
      color: 'from-teal-400 to-emerald-600',
      pages: [
        { emoji: '🇹🇷', text: `${childName} loves flying to Turkey for holiday trips!` },
        { emoji: '🏨', text: 'He loves staying at the big Nirvana Cosmopolitan hotel.' },
        { emoji: '🌊', text: 'He zooms down giant water slides in the aquapark!' },
        { emoji: '🍝', text: 'At dinner, he enjoys delicious spaghetti bolognese!' },
      ],
      question: `Which hotel does ${childName} love staying at in Turkey?`,
      options: [
        { text: 'Nirvana Cosmopolitan 🏨', isCorrect: true },
        { text: 'A mountain cabin 🏔️', isCorrect: false },
        { text: 'A forest tent ⛺', isCorrect: false },
      ],
    },
    {
      id: 'checker_science_book',
      title: 'Science & Wild Inventions',
      emoji: '📺',
      color: 'from-violet-500 to-fuchsia-600',
      pages: [
        { emoji: '📺', text: `${childName} loves watching fun science shows on TV!` },
        { emoji: '❓', text: 'They ask exciting science questions about how things work.' },
        { emoji: '🧪', text: 'Clever inventors test wild experiments in the lab!' },
        { emoji: '💡', text: `${childName} learns amazing facts about science and nature!` },
      ],
      question: `What does ${childName} learn about from science shows?`,
      options: [
        { text: 'Science and nature 💡', isCorrect: true },
        { text: 'Baking bread 🥖', isCorrect: false },
        { text: 'Driving trucks 🚚', isCorrect: false },
      ],
    },
    {
      id: 'school_1b_book',
      title: 'Class 1 at Primary School',
      emoji: '🏫',
      color: 'from-blue-500 to-indigo-600',
      pages: [
        { emoji: '🏫', text: `${childName} goes to primary school in class one.` },
        { emoji: '👩‍🏫', text: 'His kind teacher teaches reading, writing, and math.' },
        { emoji: '🧮', text: `${childName} solves two-digit addition math challenges!` },
        { emoji: '🏃', text: 'At recess, he plays outside with his best friends!' },
      ],
      question: `What does ${childName} do at recess?`,
      options: [
        { text: 'Plays with his best friends 🏃', isCorrect: true },
        { text: 'Takes a long nap 😴', isCorrect: false },
        { text: 'Reads in the library 📖', isCorrect: false },
      ],
    },
    {
      id: 'weather_book',
      title: 'Rain and Snow Fun',
      emoji: '🌦️',
      color: 'from-cyan-500 to-sky-600',
      pages: [
        { emoji: '☔', text: 'On a rainy day, we hold a red umbrella.' },
        { emoji: '🌈', text: 'After the rain, a bright rainbow appears!' },
        { emoji: '⛄', text: 'In winter, we build a snowman with a carrot nose.' },
        { emoji: '🛷', text: 'Then we sled fast down the snowy hill!' },
      ],
      question: 'What appears in the sky after the rain?',
      options: [
        { text: 'A rainbow 🌈', isCorrect: true },
        { text: 'A snowman ⛄', isCorrect: false },
        { text: 'A submarine 🚤', isCorrect: false },
      ],
    },
    {
      id: 'dino_museum_book',
      title: 'Dinosaur Museum',
      emoji: '🦕',
      color: 'from-lime-500 to-emerald-600',
      pages: [
        { emoji: '🦕', text: `${childName} walks into the big Dinosaur Museum.` },
        { emoji: '🦴', text: 'Look at the giant dinosaur bones!' },
        { emoji: '🥚', text: 'We see a round dinosaur egg in the glass case.' },
        { emoji: '🦖', text: `${childName} roars like a friendly dinosaur!` },
      ],
      question: `What giant bones did ${childName} see at the museum?`,
      options: [
        { text: 'Dinosaur bones 🦴', isCorrect: true },
        { text: 'A bicycle 🚲', isCorrect: false },
        { text: 'A banana 🍌', isCorrect: false },
      ],
    },
    {
      id: 'space_rocket_book',
      title: 'Trip to the Moon',
      emoji: '🚀',
      color: 'from-indigo-600 to-slate-800',
      pages: [
        { emoji: '👩‍🚀', text: `${childName} puts on a shiny space helmet.` },
        { emoji: '🚀', text: 'Three, two, one, blast off to space!' },
        { emoji: '🌙', text: 'He floats and bounces on the dusty moon.' },
        { emoji: '🌍', text: 'Look! Blue Earth looks like a little marble!' },
      ],
      question: `How does ${childName} move on the moon?`,
      options: [
        { text: 'Floats and bounces 🌙', isCorrect: true },
        { text: 'Swims in a pool 🏊', isCorrect: false },
        { text: 'Rides a bus 🚌', isCorrect: false },
      ],
    },
    {
      id: 'pizza_night_book',
      title: 'Friday Pizza Night',
      emoji: '🍕',
      color: 'from-orange-500 to-red-500',
      pages: [
        { emoji: '🥣', text: 'Tonight we make homemade pizza together!' },
        { emoji: '🍅', text: `${childName} spreads red tomato sauce on the dough.` },
        { emoji: '🧀', text: 'We sprinkle lots of yummy yellow cheese.' },
        { emoji: '🍕', text: 'Hot out of the oven! Everyone grabs a slice!' },
      ],
      question: `What does ${childName} spread on the pizza dough?`,
      options: [
        { text: 'Red tomato sauce 🍅', isCorrect: true },
        { text: 'Blue paint 🎨', isCorrect: false },
        { text: 'Cold snow ❄️', isCorrect: false },
      ],
    },
    {
      id: 'fire_truck_book',
      title: 'The Red Fire Truck',
      emoji: '🚒',
      color: 'from-red-600 to-rose-600',
      pages: [
        { emoji: '🚒', text: 'Beep beep! A bright red fire truck zooms past.' },
        { emoji: '🪜', text: 'The firefighters lift a tall ladder.' },
        { emoji: '🐱', text: 'A little orange cat is stuck in the tree!' },
        { emoji: '🥳', text: 'They rescue the kitty safely. Hurray!' },
      ],
      question: 'Who was stuck up in the tree?',
      options: [
        { text: 'A little orange cat 🐱', isCorrect: true },
        { text: 'A green frog 🐸', isCorrect: false },
        { text: 'A big whale 🐳', isCorrect: false },
      ],
    },
    {
      id: 'pirate_map_book',
      title: 'The Treasure Map',
      emoji: '🏴‍☠️',
      color: 'from-amber-600 to-yellow-600',
      pages: [
        { emoji: '🗺️', text: `${childName} finds an old treasure map in a bottle.` },
        { emoji: '⛵', text: 'We sail across the blue waves on a boat.' },
        { emoji: '🌴', text: 'X marks the spot under a tall palm tree!' },
        { emoji: '🪙', text: 'Dig, dig, dig! A chest full of gold coins!' },
      ],
      question: 'Where was the treasure hidden?',
      options: [
        { text: 'Under a palm tree 🌴', isCorrect: true },
        { text: 'Inside a fridge 🧊', isCorrect: false },
        { text: 'On a cloud ☁️', isCorrect: false },
      ],
    },
    {
      id: 'pet_vet_book',
      title: 'At the Animal Doctor',
      emoji: '🩺',
      color: 'from-teal-500 to-emerald-500',
      pages: [
        { emoji: '🐶', text: 'Little puppy Milo has a sore paw today.' },
        { emoji: '🩺', text: 'The kind animal doctor checks his heartbeat.' },
        { emoji: '🩹', text: 'She wraps a blue bandage around his paw.' },
        { emoji: '🦴', text: 'Milo gets a crunchy treat and wags his tail!' },
      ],
      question: 'What color bandage did Milo get?',
      options: [
        { text: 'A blue bandage 🩹', isCorrect: true },
        { text: 'A paper hat 🎩', isCorrect: false },
        { text: 'A red shoe 👟', isCorrect: false },
      ],
    },
    {
      id: 'supermarket_book',
      title: 'Supermarket Shopping',
      emoji: '🛒',
      color: 'from-green-500 to-lime-600',
      pages: [
        { emoji: '🛒', text: `${childName} pushes the little shopping cart.` },
        { emoji: '🍎', text: 'We pick five crunchy red apples.' },
        { emoji: '🥕', text: 'Next we put orange carrots and milk in the cart.' },
        { emoji: '🧁', text: 'And one sweet cupcake as a special treat!' },
      ],
      question: `How many red apples did ${childName} pick?`,
      options: [
        { text: 'Five apples 🍎', isCorrect: true },
        { text: 'Fifty cars 🚗', isCorrect: false },
        { text: 'Zero bananas 🍌', isCorrect: false },
      ],
    },
    {
      id: 'garden_butterfly_book',
      title: 'The Little Butterfly',
      emoji: '🦋',
      color: 'from-fuchsia-500 to-pink-500',
      pages: [
        { emoji: '🐛', text: 'A tiny green caterpillar munches on a leaf.' },
        { emoji: '🌿', text: 'Soon it builds a cozy little house.' },
        { emoji: '😴', text: 'It sleeps quietly for many days.' },
        { emoji: '🦋', text: 'Pop! Out flies a colorful butterfly!' },
      ],
      question: 'What did the caterpillar turn into?',
      options: [
        { text: 'A colorful butterfly 🦋', isCorrect: true },
        { text: 'A yellow bus 🚌', isCorrect: false },
        { text: 'A big rock 🪨', isCorrect: false },
      ],
    },
    {
      id: 'train_trip_book',
      title: 'Fast Train Ride',
      emoji: '🚆',
      color: 'from-sky-600 to-blue-700',
      pages: [
        { emoji: '🎟️', text: `${childName} holds his train ticket tightly.` },
        { emoji: '🚆', text: 'Choo choo! The fast silver train leaves the station.' },
        { emoji: '🐄', text: 'Through the window, we wave at cows on green hills.' },
        { emoji: '👵', text: 'Hooray! Grandma and Grandpa hug us at the platform!' },
      ],
      question: `Who did ${childName} wave at through the train window?`,
      options: [
        { text: 'Cows on green hills 🐄', isCorrect: true },
        { text: 'Sharks in the sky 🦈', isCorrect: false },
        { text: 'Robots on Mars 🤖', isCorrect: false },
      ],
    },
    {
      id: 'camping_tent_book',
      title: 'Camping Under Stars',
      emoji: '⛺',
      color: 'from-emerald-600 to-teal-700',
      pages: [
        { emoji: '⛺', text: `${childName} helps Dad put up a blue camping tent.` },
        { emoji: '🔥', text: 'At night, we sit around a warm campfire.' },
        { emoji: '✨', text: 'Glowing fireflies dance in the dark woods.' },
        { emoji: '😴', text: 'Good night! Sleeping in a tent is so cozy!' },
      ],
      question: 'What danced in the dark woods at night?',
      options: [
        { text: 'Glowing fireflies ✨', isCorrect: true },
        { text: 'Pink elephants 🐘', isCorrect: false },
        { text: 'Ice cream trucks 🍦', isCorrect: false },
      ],
    },
    {
      id: 'basketball_team_book',
      title: 'Basketball Teamwork',
      emoji: '🏀',
      color: 'from-orange-500 to-amber-600',
      pages: [
        { emoji: '🏀', text: `${childName} bounces the orange basketball fast.` },
        { emoji: '🏃', text: 'He passes the ball to his teammate on the court.' },
        { emoji: '🥅', text: 'Swish! The ball flies right through the hoop!' },
        { emoji: '🙌', text: 'High five! Teamwork makes the game so fun!' },
      ],
      question: `What did ${childName} do before the ball went in the hoop?`,
      options: [
        { text: 'Passed to his teammate 🙌', isCorrect: true },
        { text: 'Took a nap 😴', isCorrect: false },
        { text: 'Baked a cake 🎂', isCorrect: false },
      ],
    },
  ];

  return rawBooks.map((b, bIdx) => {
    const shift = bIdx % b.options.length;
    const rotatedOptions = shift === 0
      ? b.options
      : b.options.slice(shift).concat(b.options.slice(0, shift));
    return { ...b, options: rotatedOptions };
  });
}

export default function MiniBooksReader({ onRewardEarned, isMuted = false, childName = 'Deniz' }) {
  const books = useMemo(() => getMiniBooks(childName), [childName]);
  const [bookIdx, setBookIdx] = useState(0);
  const [isShelfView, setIsShelfView] = useState(true);
  const [pageIdx, setPageIdx] = useState(0); // 0..pages.length (last index = question)
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [isReading, setIsReading] = useState(false);
  const [quizSolved, setQuizSolved] = useState(false);
  const [completedBookIds, setCompletedBookIds] = useState(() => loadCompletedSet(COMPLETED_MINIBOOKS_KEY));
  const [wrongOptions, setWrongOptions] = useState(new Set());
  const [tappedWordInfo, setTappedWordInfo] = useState(null);
  const [isReadAloudListening, setIsReadAloudListening] = useState(false);
  const [readAloudHeard, setReadAloudHeard] = useState('');
  const [readAloudFeedback, setReadAloudFeedback] = useState('');
  const [readAloudPassedPages, setReadAloudPassedPages] = useState(() => new Set());
  const timerRef = useRef(null);
  const karaokeTimeoutsRef = useRef([]);
  const readingSessionRef = useRef(0);
  const readAloudListenerRef = useRef(null);
  const micSupported = isSpeechRecognitionSupported();

  const book = books[bookIdx];
  const isQuestionPage = pageIdx >= book.pages.length;
  const currentPage = !isQuestionPage ? book.pages[pageIdx] : null;
  const currentPageText = currentPage?.text || '';

  const clearReadingTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    for (const id of karaokeTimeoutsRef.current) {
      clearTimeout(id);
    }
    karaokeTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      readingSessionRef.current += 1;
      if (readAloudListenerRef.current) readAloudListenerRef.current.abort();
      stopSpeech();
      clearReadingTimers();
    };
  }, [clearReadingTimers]);

  const readLine = useCallback((sentence) => {
    const readingSession = ++readingSessionRef.current;
    clearReadingTimers();
    if (!sentence) return;

    setIsReading(true);
    const words = sentence.split(' ').filter(Boolean);
    let hasStarted = false;
    let idx = 0;
    const startHighlight = (meta = {}) => {
      if (readingSession !== readingSessionRef.current || hasStarted || words.length === 0) return;
      hasStarted = true;
      setHighlightIdx(0);
      const durationMs = meta?.duration && meta.duration > 0.2 ? meta.duration * 1000 * 0.92 : 0;
      if (durationMs > 0 && words.length > 1) {
        const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        let elapsed = 0;
        for (let i = 1; i < words.length; i += 1) {
          elapsed += (weights[i - 1] / totalWeight) * durationMs;
          const tId = setTimeout(() => {
            if (readingSession === readingSessionRef.current) setHighlightIdx(i);
          }, Math.round(elapsed));
          karaokeTimeoutsRef.current.push(tId);
        }
      } else {
        timerRef.current = setInterval(() => {
          if (readingSession !== readingSessionRef.current) return;
          idx++;
          if (idx < words.length) setHighlightIdx(idx);
        }, 360);
      }
    };
    const finishReading = () => {
      if (readingSession !== readingSessionRef.current) return;
      clearReadingTimers();
      setHighlightIdx(-1);
      setIsReading(false);
      // Wait on page so the child hears the full story; continue with button!
    };

    if (isMuted) {
      startHighlight();
      const duration = Math.max(1800, words.length * 360);
      timerRef.current = setTimeout(finishReading, duration);
      return;
    }

    speakEnglish(sentence, finishReading, { onStart: startHighlight });
  }, [isMuted, clearReadingTimers]);

  useEffect(() => {
    if (isMuted || !book) return;
    prefetchSpeech([
      ...(book.pages || []).map((p) => p.text),
      book.question,
      ...(book.options || []).map((o) => cleanOptionForSpeech(o.text)),
    ]);
  }, [book, isMuted]);

  useEffect(() => {
    if (isShelfView || isQuestionPage || !currentPageText) return undefined;
    const timer = setTimeout(() => readLine(currentPageText), 350);
    return () => {
      clearTimeout(timer);
      readingSessionRef.current += 1;
      clearReadingTimers();
      stopSpeech();
    };
  }, [isShelfView, bookIdx, pageIdx, isQuestionPage, currentPageText, readLine, clearReadingTimers]);

  const handlePrevPage = () => {
    playTap(isMuted);
    stopSpeech();
    if (readAloudListenerRef.current) readAloudListenerRef.current.abort();
    setIsReadAloudListening(false);
    setReadAloudHeard('');
    setReadAloudFeedback('');
    setTappedWordInfo(null);
    readingSessionRef.current += 1;
    clearReadingTimers();
    setHighlightIdx(-1);
    setIsReading(false);
    setPageIdx((p) => Math.max(0, p - 1));
  };

  const handleNextPage = () => {
    playTap(isMuted);
    stopSpeech();
    if (readAloudListenerRef.current) readAloudListenerRef.current.abort();
    setIsReadAloudListening(false);
    setReadAloudHeard('');
    setReadAloudFeedback('');
    setTappedWordInfo(null);
    readingSessionRef.current += 1;
    clearReadingTimers();
    setHighlightIdx(-1);
    setIsReading(false);
    setPageIdx((p) => Math.min(book.pages.length, p + 1));
  };

  const handleReadAloud = () => {
    if (!currentPageText) return;
    if (!micSupported) {
      setReadAloudFeedback('Read the sentence aloud with Leo!');
      return;
    }
    if (isReadAloudListening) {
      if (readAloudListenerRef.current) readAloudListenerRef.current.stop();
      setIsReadAloudListening(false);
      return;
    }
    if (readAloudListenerRef.current) readAloudListenerRef.current.abort();
    playTap(isMuted);
    stopSpeech();
    setReadAloudHeard('');
    setReadAloudFeedback('');
    setIsReadAloudListening(true);

    const pageKey = `${book.id}:${pageIdx}`;
    readAloudListenerRef.current = createSpeechListener({
      lang: 'en-US',
      onInterim: (t) => setReadAloudHeard(t),
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal) return;
        setIsReadAloudListening(false);
        const finalText = transcript || '';
        setReadAloudHeard(finalText);
        const res = await evaluateKidPronunciation({
          targetPhrase: currentPageText,
          transcript: finalText,
          childName,
        });
        if (res?.isAccepted) {
          playStarSparkle(isMuted);
          if (!readAloudPassedPages.has(pageKey)) {
            setReadAloudPassedPages((prev) => new Set([...prev, pageKey]));
            if (onRewardEarned) {
              onRewardEarned({ stars: 1, bricks: 0, bookTitle: book?.title || 'Mini Book' });
            }
          }
          setReadAloudFeedback('Super reading! (+1 ⭐)');
        } else {
          playGentleWobble(isMuted);
          setReadAloudFeedback(res?.feedbackEn || 'Nice try! Listen and read it again.');
        }
      },
      onError: () => {
        setIsReadAloudListening(false);
        setReadAloudFeedback('Could not hear clearly. Try again!');
      },
      onEnd: () => setIsReadAloudListening(false),
    });
    readAloudListenerRef.current?.start();
  };

  const selectBook = (idx) => {
    playTap(isMuted);
    stopSpeech();
    readingSessionRef.current += 1;
    clearReadingTimers();
    setBookIdx(idx);
    setPageIdx(0);
    setHighlightIdx(-1);
    setIsReading(false);
    setQuizSolved(false);
    setWrongOptions(new Set());
    setIsShelfView(false);
  };

  const backToShelf = () => {
    playTap(isMuted);
    stopSpeech();
    readingSessionRef.current += 1;
    clearReadingTimers();
    setHighlightIdx(-1);
    setIsReading(false);
    setIsShelfView(true);
  };

  const handleAnswer = (opt) => {
    cancelHoverSpeech();
    if (opt.isCorrect) {
      playStarSparkle(isMuted);
      setQuizSolved(true);
      setCompletedBookIds((prev) => markCompletedId(COMPLETED_MINIBOOKS_KEY, prev, book?.id));
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.65 } });
      if (onRewardEarned) {
        onRewardEarned({ stars: 4, bricks: 1, bookTitle: book?.title || 'Mini Book' });
      }
      if (!isMuted) speakEnglish('Great reading! You got it!');
    } else {
      stopSpeech();
      playDiDit(isMuted);
      setWrongOptions((prev) => new Set([...prev, opt.text]));
    }
  };

  const nextUnreadIdx = books.findIndex((b) => !completedBookIds.has(b.id));
  const recommendedIdx = nextUnreadIdx >= 0 ? nextUnreadIdx : 0;
  const recommendedBook = books[recommendedIdx];

  return (
    <div className="w-full max-w-5xl mx-auto px-3 py-4">
      {isShelfView ? (
        <div className="space-y-5">
          {/* Reading Trail Hero Banner */}
          <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 rounded-3xl p-5 sm:p-6 text-white shadow-xl border-4 border-white/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-4xl flex-shrink-0">
                {recommendedBook.emoji}
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-black uppercase tracking-wide mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{childName}’s Reading Trail • {completedBookIds.size} / {books.length} Read</span>
                </div>
                <h2 className="font-display font-black text-xl sm:text-2xl leading-tight">
                  Next Book #{recommendedIdx + 1}: {recommendedBook.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => selectBook(recommendedIdx)}
              className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black text-base shadow-lg border-b-4 border-amber-600 flex items-center gap-2 cursor-pointer transition active:scale-95 flex-shrink-0"
            >
              <BookOpen className="w-5 h-5" />
              <span>Open Book</span>
            </button>
          </div>

          {/* Visual Book Cover Grid (24 Colorful Storybooks with Trail Numbers & Read Badges) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {books.map((b, idx) => {
              const isDone = completedBookIds.has(b.id);
              const isNext = idx === recommendedIdx && !isDone;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => selectBook(idx)}
                  className={`group relative rounded-3xl p-4 text-left border-3 transition cursor-pointer flex flex-col justify-between gap-3 min-h-[148px] shadow-sm hover:-translate-y-1 hover:shadow-lg ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-400 text-slate-900'
                      : isNext
                      ? `bg-gradient-to-br ${b.color} text-white border-yellow-300 ring-4 ring-yellow-300/60 shadow-md`
                      : `bg-gradient-to-br ${b.color} text-white border-white/60`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-7 h-7 rounded-full font-display font-black text-xs flex items-center justify-center ${
                        isDone ? 'bg-emerald-500 text-white' : 'bg-black/25 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Read</span>
                      </span>
                    ) : isNext ? (
                      <span className="px-2 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-[10px] font-black uppercase">
                        Next!
                      </span>
                    ) : null}
                  </div>

                  <div className="text-4xl sm:text-5xl leading-none drop-shadow-sm group-hover:scale-110 transition-transform">
                    {b.emoji}
                  </div>

                  <div className={`font-display font-black text-sm leading-snug line-clamp-2 ${isDone ? 'text-emerald-950' : 'text-white'}`}>
                    {b.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Open Storybook Reader */
        <div className="bg-white rounded-3xl shadow-xl border-4 border-slate-200 overflow-hidden">
          <div className={`bg-gradient-to-r ${book.color} px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2`}>
            <button
              type="button"
              onClick={backToShelf}
              className="px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/35 text-white font-display font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Bookshelf</span>
            </button>
            <div className="flex items-center gap-2 font-display font-black text-base sm:text-xl truncate">
              <span>{book.emoji}</span>
              <span className="truncate">{book.title}</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-900/40 text-xs sm:text-sm font-black flex-shrink-0">
              {isQuestionPage ? 'Quiz' : `Page ${pageIdx + 1} / ${book.pages.length}`}
            </span>
          </div>

        <div className="p-6 sm:p-10 text-center">
          {!isQuestionPage && currentPage ? (
            <>
              <div className="text-7xl sm:text-8xl mb-5 leading-none">{currentPage.emoji}</div>
              <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
                {currentPage.text.split(' ').map((word, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      readingSessionRef.current += 1;
                      clearReadingTimers();
                      setIsReading(false);
                      setHighlightIdx(idx);
                      playSnap(isMuted);
                      const cleanWord = word.replace(/[^a-zA-Z0-9'’-]/g, '');
                      const emojiHint = VOCAB_EMOJI_BY_WORD[cleanWord.toLowerCase()];
                      setTappedWordInfo(cleanWord ? { word: cleanWord, emoji: emojiHint || '📖' } : null);
                      if (!isMuted && cleanWord) {
                        speakEnglish(cleanWord, () => {
                          setHighlightIdx((curr) => (curr === idx ? -1 : curr));
                        });
                      }
                    }}
                    className={`font-display font-black text-2xl sm:text-4xl px-2 py-1 rounded-xl transition cursor-pointer ${
                      highlightIdx === idx
                        ? 'bg-yellow-300 text-slate-950 scale-110 shadow-sm'
                        : 'text-slate-900 hover:bg-blue-50'
                    }`}
                  >
                    {word}
                  </button>
                ))}
              </div>

              {tappedWordInfo && (
                <div className="mb-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-sm font-display font-black text-slate-900">
                  <span>{tappedWordInfo.emoji}</span>
                  <span>{tappedWordInfo.word}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 flex-wrap">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={handlePrevPage}
                  className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-black flex items-center gap-1 cursor-pointer transition transform active:scale-95"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => readLine(currentPage.text)}
                  className={`px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-black text-lg shadow-md flex items-center gap-2 cursor-pointer transition transform active:scale-95 ${
                    isReading ? 'ring-4 ring-blue-300' : ''
                  }`}
                >
                  <Volume2 className={`w-6 h-6 ${isReading ? 'animate-bounce' : ''}`} />
                  <span>Read to Me</span>
                </button>

                {micSupported && (
                  <button
                    type="button"
                    onClick={handleReadAloud}
                    className={`px-5 py-3.5 rounded-2xl font-display font-black text-base shadow-md flex items-center gap-2 cursor-pointer transition active:scale-95 ${
                      isReadAloudListening
                        ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-300'
                        : readAloudPassedPages.has(`${book.id}:${pageIdx}`)
                        ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                    <span>
                      {isReadAloudListening
                        ? 'Listening...'
                        : readAloudPassedPages.has(`${book.id}:${pageIdx}`)
                        ? 'Read Aloud ✓'
                        : 'Read Aloud (+1 ⭐)'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNextPage}
                  className={`px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-lg shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer transition transform active:scale-95 ${
                    !isReading ? 'ring-4 ring-emerald-300 scale-105' : ''
                  }`}
                >
                  <span>{pageIdx === book.pages.length - 1 ? 'Go to Quiz' : 'Next'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {(readAloudHeard || readAloudFeedback) && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {readAloudHeard && (
                    <span className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                      Heard: “{readAloudHeard}”
                    </span>
                  )}
                  {readAloudFeedback && (
                    <span className="px-3 py-1 rounded-xl bg-amber-100 border border-amber-300 text-xs font-black text-amber-900">
                      {readAloudFeedback}
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="max-w-xl mx-auto">
              <div className="text-5xl mb-3">❓</div>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-slate-900 mb-5">
                {book.question}
              </h3>
              <button
                type="button"
                onClick={() => !isMuted && speakEnglish(book.question)}
                className="mb-5 px-4 py-2 rounded-xl bg-blue-100 text-blue-900 font-black text-sm inline-flex items-center gap-1.5 cursor-pointer hover:bg-blue-200 transition"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen to Question</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {book.options.map((opt, idx) => {
                  const cleanText = cleanOptionForSpeech(opt.text);
                  const isWrong = wrongOptions.has(opt.text);
                  const isDisabled = isWrong || quizSolved;
                  return (
                    <div
                      key={idx}
                      role="button"
                      tabIndex={isDisabled ? -1 : 0}
                      aria-disabled={isDisabled}
                      onPointerEnter={(e) => {
                        if (isDisabled) return;
                        triggerHoverSpeech(cleanText, {
                          isMuted,
                          pointerType: e.pointerType,
                          delayMs: 110,
                        });
                      }}
                      onPointerLeave={cancelHoverSpeech}
                      onFocus={() => {
                        if (isDisabled) return;
                        triggerHoverSpeech(cleanText, {
                          isMuted,
                          delayMs: 110,
                        });
                      }}
                      onBlur={cancelHoverSpeech}
                      onKeyDown={(e) => {
                        if (isDisabled) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          cancelHoverSpeech();
                          handleAnswer(opt);
                        }
                      }}
                      onClick={() => {
                        if (isDisabled) return;
                        cancelHoverSpeech();
                        handleAnswer(opt);
                      }}
                      className={`p-5 rounded-2xl border-3 font-display font-black text-lg transition shadow-sm flex items-center justify-between gap-2 text-left group ${
                        quizSolved && opt.isCorrect
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900 scale-105'
                          : isWrong
                          ? 'bg-slate-100 border-slate-300 text-slate-400 opacity-50 line-through cursor-not-allowed scale-95'
                          : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-900 hover:border-blue-300 cursor-pointer hover:scale-[1.02]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isWrong && <span className="text-rose-500 no-underline font-bold text-sm">❌</span>}
                        <span>{stripOptionTrailingPunctuation(opt.text)}</span>
                      </span>
                      {!isDisabled && (
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelHoverSpeech();
                            playTap(isMuted);
                            if (!isMuted) speakEnglish(cleanText);
                          }}
                          title="Listen to choice"
                          aria-label={`Listen to ${cleanText}`}
                          className="w-8 h-8 rounded-xl bg-blue-100 group-hover:bg-blue-200 text-blue-700 flex items-center justify-center flex-shrink-0 transition active:scale-90 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {quizSolved && (
                <div className="mt-6 flex flex-col items-center gap-3">
                  <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 px-5 py-2.5 rounded-2xl font-black">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Book Complete! (+4 ⭐)</span>
                  </div>
                  {bookIdx < books.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => selectBook(bookIdx + 1)}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-display font-black text-lg shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition flex items-center gap-2 cursor-pointer"
                    >
                      <span>Next Book ({books[bookIdx + 1].title}) 📚</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectBook(0)}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-display font-black text-lg shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition flex items-center gap-2 cursor-pointer"
                    >
                      <span>Back to First Book 🌟</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
