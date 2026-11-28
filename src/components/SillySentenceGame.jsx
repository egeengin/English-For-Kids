import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Mic, CheckCircle2, ArrowRight } from 'lucide-react';
import LeoBuddy from './LeoBuddy';
import { speakEnglish, stopSpeech, unlockAudio, prefetchSpeech } from '../utils/speech';
import { playBoing, playStarSparkle, playTap, playVictoryFanfare } from '../utils/soundEffects';
import { createSpeechListener, evaluateKidPronunciation, isSpeechRecognitionSupported } from '../utils/speechRecognition';
import { loadGameProgress, saveGameProgress } from '../utils/arcadeProgress';

const REAL_SENTENCE_PUZZLES = [
  {
    id: 'cat_milk',
    subject: { emoji: '🐱', text: 'The cat' },
    actions: [
      { id: 'drinks_milk', emoji: '🥛', text: 'drinks milk', correct: true },
      { id: 'drives_car', emoji: '🚗', text: 'drives a car', correct: false, oops: 'Cats do not drive cars!' },
    ],
    places: [
      { id: 'in_kitchen', emoji: '🏠', text: 'in the kitchen', correct: true },
      { id: 'on_moon', emoji: '🌙', text: 'on the moon', correct: false, oops: 'Cats drink milk at home!' },
    ],
  },
  {
    id: 'fish_sea',
    subject: { emoji: '🐟', text: 'The fish' },
    actions: [
      { id: 'swims_fast', emoji: '🏊', text: 'swims fast', correct: true },
      { id: 'reads_book', emoji: '📖', text: 'reads a book', correct: false, oops: 'Fish do not read books!' },
    ],
    places: [
      { id: 'in_sea', emoji: '🌊', text: 'in the blue sea', correct: true },
      { id: 'in_bed', emoji: '🛏️', text: 'in a soft bed', correct: false, oops: 'Fish live in the water!' },
    ],
  },
  {
    id: 'bird_sky',
    subject: { emoji: '🐦', text: 'The bird' },
    actions: [
      { id: 'flies_high', emoji: '🪽', text: 'flies high', correct: true },
      { id: 'bakes_cake', emoji: '🎂', text: 'bakes a cake', correct: false, oops: 'Birds do not bake cakes!' },
    ],
    places: [
      { id: 'in_sky', emoji: '☁️', text: 'in the sky', correct: true },
      { id: 'under_bed', emoji: '🧦', text: 'under the bed', correct: false, oops: 'Birds fly up in the sky!' },
    ],
  },
  {
    id: 'dog_park',
    subject: { emoji: '🐶', text: 'The puppy' },
    actions: [
      { id: 'chases_ball', emoji: '⚽', text: 'chases a ball', correct: true },
      { id: 'paints_wall', emoji: '🎨', text: 'paints a wall', correct: false, oops: 'Puppies love to chase balls!' },
    ],
    places: [
      { id: 'in_park', emoji: '🌳', text: 'in the park', correct: true },
      { id: 'in_fridge', emoji: '🧊', text: 'in the fridge', correct: false, oops: 'Puppies play outside in the park!' },
    ],
  },
  {
    id: 'mom_book',
    subject: { emoji: '👩', text: 'Mom' },
    actions: [
      { id: 'reads_story', emoji: '📚', text: 'reads a story', correct: true },
      { id: 'eats_shoes', emoji: '👟', text: 'eats shoes', correct: false, oops: 'Nobody eats shoes!' },
    ],
    places: [
      { id: 'on_sofa', emoji: '🛋️', text: 'on the sofa', correct: true },
      { id: 'in_tree', emoji: '🌲', text: 'inside a tree', correct: false, oops: 'Mom reads comfortably on the sofa!' },
    ],
  },
  {
    id: 'boy_bike',
    subject: { emoji: '👦', text: 'The boy' },
    actions: [
      { id: 'rides_bike', emoji: '🚲', text: 'rides his bike', correct: true },
      { id: 'flies_cloud', emoji: '🌩️', text: 'rides a cloud', correct: false, oops: 'We ride bikes, not clouds!' },
    ],
    places: [
      { id: 'on_path', emoji: '🛤️', text: 'on the path', correct: true },
      { id: 'in_soup', emoji: '🍲', text: 'in the soup', correct: false, oops: 'Bikes go on the path!' },
    ],
  },
  {
    id: 'frog_pond',
    subject: { emoji: '🐸', text: 'The green frog' },
    actions: [
      { id: 'jumps_high', emoji: '⬆️', text: 'jumps up', correct: true },
      { id: 'types_laptop', emoji: '💻', text: 'types on a laptop', correct: false, oops: 'Frogs jump, they do not type!' },
    ],
    places: [
      { id: 'on_leaf', emoji: '🌿', text: 'on a big leaf', correct: true },
      { id: 'on_bus', emoji: '🚌', text: 'on a school bus', correct: false, oops: 'Frogs sit on green leaves!' },
    ],
  },
  {
    id: 'bee_honey',
    subject: { emoji: '🐝', text: 'The little bee' },
    actions: [
      { id: 'makes_honey', emoji: '🍯', text: 'makes sweet honey', correct: true },
      { id: 'plays_piano', emoji: '🎹', text: 'plays the piano', correct: false, oops: 'Bees make honey!' },
    ],
    places: [
      { id: 'in_garden', emoji: '🌸', text: 'in the flower garden', correct: true },
      { id: 'in_snow', emoji: '⛄', text: 'in the snow', correct: false, oops: 'Bees love sunny flower gardens!' },
    ],
  },
  {
    id: 'monkey_banana',
    subject: { emoji: '🐒', text: 'The monkey' },
    actions: [
      { id: 'eats_banana', emoji: '🍌', text: 'eats a banana', correct: true },
      { id: 'wears_glasses', emoji: '👓', text: 'drives a train', correct: false, oops: 'Monkeys love bananas!' },
    ],
    places: [
      { id: 'in_tree', emoji: '🌴', text: 'in the tall tree', correct: true },
      { id: 'in_bathtub', emoji: '🛁', text: 'in the bathtub', correct: false, oops: 'Monkeys climb tall trees!' },
    ],
  },
  {
    id: 'cow_farm',
    subject: { emoji: '🐄', text: 'The cow' },
    actions: [
      { id: 'eats_grass', emoji: '🌾', text: 'eats green grass', correct: true },
      { id: 'wears_hat', emoji: '🎩', text: 'flies a plane', correct: false, oops: 'Cows eat green grass!' },
    ],
    places: [
      { id: 'on_farm', emoji: '🚜', text: 'on the farm', correct: true },
      { id: 'in_ocean', emoji: '🦈', text: 'in the ocean', correct: false, oops: 'Cows live on a farm!' },
    ],
  },
  {
    id: 'dad_pasta',
    subject: { emoji: '👨', text: 'Dad' },
    actions: [
      { id: 'cooks_pasta', emoji: '🍝', text: 'cooks yummy pasta', correct: true },
      { id: 'sleeps_roof', emoji: '🏠', text: 'eats pencils', correct: false, oops: 'Dad cooks delicious food!' },
    ],
    places: [
      { id: 'in_kitchen', emoji: '🍳', text: 'in the kitchen', correct: true },
      { id: 'in_shoe', emoji: '👞', text: 'inside a shoe', correct: false, oops: 'We cook food in the kitchen!' },
    ],
  },
  {
    id: 'baby_bed',
    subject: { emoji: '👶', text: 'The baby' },
    actions: [
      { id: 'sleeps_peacefully', emoji: '😴', text: 'sleeps quietly', correct: true },
      { id: 'skates_fast', emoji: '🛼', text: 'rides a rocket', correct: false, oops: 'Babies need quiet sleep!' },
    ],
    places: [
      { id: 'in_bed', emoji: '🛏️', text: 'in a cozy bed', correct: true },
      { id: 'on_slide', emoji: '🛝', text: 'on a water slide', correct: false, oops: 'Babies sleep in a cozy bed!' },
    ],
  },
];

export default function SillySentenceGame({ onRewardEarned, isMuted = false, costume = 'cap' }) {
  const saved = loadGameProgress('silly_sentences');
  const [puzzleIdx, setPuzzleIdx] = useState(() => (saved?.current || 0) % REAL_SENTENCE_PUZZLES.length);
  const [completedCount, setCompletedCount] = useState(() => saved?.current || 0);
  const [pickedAction, setPickedAction] = useState(null);
  const [pickedPlace, setPickedPlace] = useState(null);
  const [oopsMessage, setOopsMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [leoMood, setLeoMood] = useState('happy');
  const listenerRef = useRef(null);
  const moodTimerRef = useRef(null);
  const micSupported = isSpeechRecognitionSupported();

  const puzzle = REAL_SENTENCE_PUZZLES[puzzleIdx % REAL_SENTENCE_PUZZLES.length];
  const isSentenceComplete = Boolean(pickedAction?.correct && pickedPlace?.correct);
  const fullSentence = isSentenceComplete
    ? `${puzzle.subject.text} ${pickedAction.text} ${pickedPlace.text}.`
    : `${puzzle.subject.text} ${pickedAction ? pickedAction.text : '...'} ${pickedPlace ? pickedPlace.text : '...'}`;

  useEffect(() => {
    if (!isMuted) {
      const texts = REAL_SENTENCE_PUZZLES.map(
        (p) => `${p.subject.text} ${p.actions.find((a) => a.correct).text} ${p.places.find((pl) => pl.correct).text}.`
      );
      prefetchSpeech(texts.slice(0, 4));
    }
  }, [isMuted]);

  useEffect(() => {
    return () => {
      if (listenerRef.current) listenerRef.current.abort();
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      stopSpeech();
    };
  }, []);

  const flashLeoMood = useCallback((mood, durationMs = 2000) => {
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    setLeoMood(mood);
    moodTimerRef.current = setTimeout(() => setLeoMood('happy'), durationMs);
  }, []);

  const checkCompleteAndSpeak = useCallback(
    (nextAction, nextPlace) => {
      if (nextAction?.correct && nextPlace?.correct) {
        const line = `${puzzle.subject.text} ${nextAction.text} ${nextPlace.text}.`;
        playStarSparkle(isMuted);
        flashLeoMood('cheering', 2500);
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
        } catch {
          // ignore
        }
        if (!isMuted) {
          speakEnglish(line);
        }
      }
    },
    [flashLeoMood, isMuted, puzzle.subject.text]
  );

  const handlePickAction = (act) => {
    unlockAudio();
    if (!act.correct) {
      playBoing(isMuted);
      setOopsMessage(act.oops);
      flashLeoMood('thinking', 1500);
      if (!isMuted) speakEnglish(act.oops);
      return;
    }
    playTap(isMuted);
    setOopsMessage('');
    setPickedAction(act);
    checkCompleteAndSpeak(act, pickedPlace);
  };

  const handlePickPlace = (pl) => {
    unlockAudio();
    if (!pl.correct) {
      playBoing(isMuted);
      setOopsMessage(pl.oops);
      flashLeoMood('thinking', 1500);
      if (!isMuted) speakEnglish(pl.oops);
      return;
    }
    playTap(isMuted);
    setOopsMessage('');
    setPickedPlace(pl);
    checkCompleteAndSpeak(pickedAction, pl);
  };

  const handleReadSentence = useCallback(() => {
    if (!isSentenceComplete) return;
    unlockAudio();
    playTap(isMuted);
    flashLeoMood('cheering', 1800);
    if (!isMuted) {
      speakEnglish(fullSentence);
    }
  }, [flashLeoMood, fullSentence, isMuted, isSentenceComplete]);

  const handleNextSentence = useCallback(() => {
    playVictoryFanfare(isMuted);
    const nextCompleted = completedCount + 1;
    const nextIdx = (puzzleIdx + 1) % REAL_SENTENCE_PUZZLES.length;
    setCompletedCount(nextCompleted);
    setPuzzleIdx(nextIdx);
    setPickedAction(null);
    setPickedPlace(null);
    setOopsMessage('');
    setFeedback('');
    setHeardText('');
    saveGameProgress('silly_sentences', nextIdx, REAL_SENTENCE_PUZZLES.length, 'Sentences');
    if (onRewardEarned) {
      onRewardEarned({ stars: 3, bricks: 1, gameName: 'Real Sentences' });
    }
  }, [completedCount, isMuted, onRewardEarned, puzzleIdx]);

  const handleStartMic = async () => {
    if (!micSupported || isListening || !isSentenceComplete) return;
    unlockAudio();
    playTap(isMuted);
    setHeardText('');
    setFeedback('');
    setIsListening(true);
    setLeoMood('listening');

    listenerRef.current = createSpeechListener({
      lang: 'en-US',
      onInterim: (t) => setHeardText(t),
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal) return;
        const finalText = transcript || '';
        setIsListening(false);
        setHeardText(finalText);
        const res = await evaluateKidPronunciation({
          targetPhrase: fullSentence,
          transcript: finalText,
        });
        if (res?.isAccepted) {
          setFeedback('Awesome reading! (+3 ⭐)');
          handleNextSentence();
        } else {
          playBoing(isMuted);
          flashLeoMood('happy', 1200);
          setFeedback('Nice try! Tap Read It or try again!');
        }
      },
      onError: () => {
        setIsListening(false);
        setLeoMood('happy');
        setFeedback('Mic unavailable — tap "Next Sentence" after reading!');
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
    if (listenerRef.current) listenerRef.current.start();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 space-y-5 flex-1 island-pop-in">
      <div className="bg-white rounded-3xl shadow-xl border-4 border-emerald-300 p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <LeoBuddy
            mood={leoMood}
            size="md"
            costume={costume}
            speechBubble="Pick the REAL Action and Place to build a true English sentence!"
            isMuted={isMuted}
          />
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 border-2 border-emerald-300 font-display font-black text-xs sm:text-sm text-emerald-900">
            ✍️ Sentence {(puzzleIdx % REAL_SENTENCE_PUZZLES.length) + 1} / {REAL_SENTENCE_PUZZLES.length}
          </span>
        </div>

        {/* Live Sentence Preview */}
        <div
          className={`rounded-3xl border-3 p-5 text-center space-y-2 transition-all ${
            isSentenceComplete
              ? 'bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-emerald-400 shadow-md'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="text-4xl sm:text-5xl tracking-wider">
            {puzzle.subject.emoji} {pickedAction?.emoji || '❓'} {pickedPlace?.emoji || '❓'}
          </div>
          <p className="font-display font-black text-2xl sm:text-3xl text-slate-900 leading-snug">
            “{fullSentence}”
          </p>
          {oopsMessage && (
            <p className="text-sm font-black text-rose-600 bg-rose-50 inline-block px-3 py-1 rounded-full border border-rose-200">
              🤔 {oopsMessage}
            </p>
          )}
        </div>

        {/* 3-Step Sentence Builder */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 1. WHO */}
          <div className="rounded-3xl bg-sky-50 border-3 border-sky-300 p-4 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-black uppercase tracking-widest text-sky-700 mb-1">1. WHO</span>
            <span className="text-4xl mb-1">{puzzle.subject.emoji}</span>
            <span className="font-display font-black text-lg text-slate-900">{puzzle.subject.text}</span>
          </div>

          {/* 2. ACTION */}
          <div className="rounded-3xl bg-amber-50/70 border-3 border-amber-200 p-4 space-y-2.5">
            <div className="text-[11px] font-black uppercase tracking-widest text-amber-800 text-center">
              2. REAL ACTION
            </div>
            {puzzle.actions.map((act) => {
              const selected = pickedAction?.id === act.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handlePickAction(act)}
                  className={`w-full px-3 py-2.5 rounded-2xl border-2 font-display font-black text-sm flex items-center gap-2 transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-500 text-white border-emerald-700 shadow-sm'
                      : 'bg-white hover:bg-amber-100 text-slate-900 border-amber-300'
                  }`}
                >
                  <span className="text-2xl">{act.emoji}</span>
                  <span>{act.text}</span>
                </button>
              );
            })}
          </div>

          {/* 3. WHERE */}
          <div className="rounded-3xl bg-purple-50/70 border-3 border-purple-200 p-4 space-y-2.5">
            <div className="text-[11px] font-black uppercase tracking-widest text-purple-800 text-center">
              3. REAL PLACE
            </div>
            {puzzle.places.map((pl) => {
              const selected = pickedPlace?.id === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => handlePickPlace(pl)}
                  className={`w-full px-3 py-2.5 rounded-2xl border-2 font-display font-black text-sm flex items-center gap-2 transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-500 text-white border-emerald-700 shadow-sm'
                      : 'bg-white hover:bg-purple-100 text-slate-900 border-purple-300'
                  }`}
                >
                  <span className="text-2xl">{pl.emoji}</span>
                  <span>{pl.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls when sentence is complete */}
        {isSentenceComplete && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleReadSentence}
              className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-black text-sm sm:text-base flex items-center gap-2 border-b-4 border-sky-700 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>Read Sentence</span>
            </button>

            {micSupported && (
              <button
                type="button"
                onClick={handleStartMic}
                disabled={isListening}
                className={`px-5 py-3 rounded-2xl font-display font-black text-sm sm:text-base flex items-center gap-2 border-b-4 cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                    : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-800'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span>{isListening ? 'Listening...' : 'Speak'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNextSentence}
              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-sm sm:text-base flex items-center gap-2 border-b-4 border-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Next Sentence</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {(heardText || feedback) && (
          <div className="text-center text-sm font-bold text-slate-700 bg-slate-100 rounded-2xl p-3">
            {heardText && <div>Heard: “{heardText}”</div>}
            {feedback && <div className="text-emerald-700 font-black mt-0.5">{feedback}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
