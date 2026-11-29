import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, CheckCircle2, RotateCcw, Sparkles, Mic, Eye, EyeOff, Ear, BookOpen } from 'lucide-react';
import { VOCAB_BANK_500 } from '../data/vocabularyBank500';
import { getReviewWords, recordMasteredWord, recordMissedWord } from '../utils/reviewTracker';
import { speakEnglish, stopSpeech, unlockAudio } from '../utils/speech';
import { playStarSparkle, playGentleWobble, playTap } from '../utils/soundEffects';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import WordVisual from './WordVisual';

function buildReviewOptions(target, roundSeed = 0) {
  if (!target) return [];
  const pool = VOCAB_BANK_500.filter(
    (w) => w.word.toLowerCase() !== target.word.toLowerCase()
  );
  if (pool.length === 0) return [{ word: target.word, emoji: target.emoji, isCorrect: true }];

  let hash = roundSeed;
  for (let i = 0; i < target.word.length; i++) {
    hash = (hash * 31 + target.word.charCodeAt(i)) | 0;
  }
  const idx1 = Math.abs(hash) % pool.length;
  const idx2 = (idx1 + 1 + (Math.abs(hash >> 4) % Math.max(1, pool.length - 1))) % pool.length;

  const distractors = [pool[idx1], pool[idx2]]
    .filter(Boolean)
    .map((w) => ({ word: w.word, emoji: w.emoji, isCorrect: false }));

  const arr = [{ word: target.word, emoji: target.emoji, isCorrect: true }, ...distractors];
  const shift = Math.abs(hash) % arr.length;
  return shift === 0 ? arr : arr.slice(shift).concat(arr.slice(0, shift));
}

export default function SmartReviewGame({
  onRewardEarned,
  onQuestionCompleted,
  customWords = [],
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
  isMuted = false,
}) {
  const [reviewList, setReviewList] = useState(() => getReviewWords(8, customWords));
  const [recallMode, setRecallMode] = useState('listen'); // 'listen' | 'speak' | 'read'
  const [showPeekWord, setShowPeekWord] = useState(false);
  const [roundSeed, setRoundSeed] = useState(0);
  const [step, setStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [speakFeedback, setSpeakFeedback] = useState('');
  const advanceTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const listenerRef = useRef(null);
  const micSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (listenerRef.current) listenerRef.current.abort();
      stopSpeech();
    };
  }, []);

  const target = reviewList[step % reviewList.length];
  const isPhraseTarget = Boolean(target?.word && target.word.trim().split(/\s+/).length > 2);

  const options = useMemo(
    () => buildReviewOptions(target, roundSeed + step),
    [target, roundSeed, step]
  );

  // Auto-speak word when entering a new step in Listen mode
  useEffect(() => {
    if (!target || isMuted || recallMode !== 'listen' || solved) return undefined;
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => {
      speakEnglish(target.word);
    }, 260);
    return () => {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    };
  }, [target, isMuted, recallMode, solved]);

  const advanceNext = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = setTimeout(() => {
      setShowPeekWord(false);
      setHeardText('');
      setSpeakFeedback('');
      if (step + 1 < reviewList.length) {
        setStep((s) => s + 1);
        setSolved(false);
      } else {
        setReviewList(getReviewWords(8, customWords));
        setRoundSeed((r) => r + 1);
        setStep(0);
        setSolved(false);
      }
    }, 1050);
  }, [customWords, reviewList.length, step]);

  const handleSuccess = useCallback(
    (bonusStars = 2) => {
      if (!target || solved) return;
      playStarSparkle(isMuted);
      setSolved(true);
      recordMasteredWord(target.word, target.emoji, target.tr);
      if (onQuestionCompleted) onQuestionCompleted();
      if (onRewardEarned) {
        onRewardEarned({
          stars: bonusStars,
          bricks: 1,
          gameName: "Today's 8 Words",
          word: { word: target.word, emoji: target.emoji, tr: target.tr },
        });
      }
      if (step + 1 >= reviewList.length) {
        confetti({ particleCount: 65, spread: 65, origin: { y: 0.65 } });
      }
      if (!isMuted) speakEnglish(`Great! ${target.word}!`);
      advanceNext();
    },
    [advanceNext, isMuted, onQuestionCompleted, onRewardEarned, reviewList.length, solved, step, target]
  );

  const handlePick = (opt) => {
    if (solved) return;
    if (opt.isCorrect) {
      handleSuccess(2);
    } else {
      playGentleWobble(isMuted);
      recordMissedWord(target.word, target.emoji, target.tr);
      if (!isMuted) speakEnglish(`That is ${opt.word}. Find ${target.word}!`);
    }
  };

  const handleSpeakStart = () => {
    if (!target || solved) return;
    if (!micSupported) {
      setSpeakFeedback('Tap "I said it ✓" after saying the word aloud!');
      return;
    }
    if (isListening) {
      if (listenerRef.current) listenerRef.current.stop();
      setIsListening(false);
      return;
    }
    unlockAudio();
    playTap(isMuted);
    setHeardText('');
    setSpeakFeedback('');
    setIsListening(true);

    listenerRef.current = createSpeechListener({
      lang: 'en-US',
      onInterim: (t) => setHeardText(t),
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal) return;
        setIsListening(false);
        const finalText = transcript || '';
        setHeardText(finalText);
        const res = await evaluateKidPronunciation({
          targetPhrase: target.word,
          transcript: finalText,
          childName,
          childAge,
          geminiApiKey,
        });
        if (res?.isAccepted) {
          setSpeakFeedback(res.feedbackEn || 'Awesome speaking!');
          handleSuccess(3);
        } else {
          playGentleWobble(isMuted);
          recordMissedWord(target.word, target.emoji, target.tr);
          setSpeakFeedback(res?.feedbackEn || `Try saying: "${target.word}"`);
        }
      },
      onError: () => {
        setIsListening(false);
        setSpeakFeedback('Tap "I said it ✓" or try again!');
      },
      onEnd: () => setIsListening(false),
    });
    listenerRef.current?.start();
  };

  const handlePickRef = useRef(handlePick);
  useEffect(() => {
    handlePickRef.current = handlePick;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!target) return;
      if (recallMode !== 'speak' && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const chosen = options[Number(e.key) - 1];
        if (chosen) handlePickRef.current(chosen);
      } else if (e.code === 'Space' && tag !== 'BUTTON') {
        e.preventDefault();
        unlockAudio();
        if (!isMuted) speakEnglish(target.word);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMuted, options, recallMode, target]);

  if (!target) return null;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 py-4">
      <div className="bg-white rounded-3xl shadow-xl border-4 border-orange-200 p-5 sm:p-8 text-center">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="text-left">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
              <span>🔁</span>
              <span>Today’s 8 Words</span>
            </h2>
            <p className="text-sm font-bold text-slate-500">
              Active recall: listen, speak &amp; remember!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
              if (listenerRef.current) listenerRef.current.abort();
              setIsListening(false);
              setHeardText('');
              setSpeakFeedback('');
              setShowPeekWord(false);
              setReviewList(getReviewWords(8, customWords));
              setRoundSeed((r) => r + 1);
              setStep(0);
              setSolved(false);
            }}
            className="px-3.5 py-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-950 font-black text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Refresh ({step + 1}/{reviewList.length})</span>
          </button>
        </div>

        {/* 3 Active-Recall Mode Switcher */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-5">
          {[
            { id: 'listen', label: 'Listen & Pick', icon: Ear },
            { id: 'speak', label: 'Look & Say (+3 ⭐)', icon: Mic },
            { id: 'read', label: 'Read & Match', icon: BookOpen },
          ].map((m) => {
            const Icon = m.icon;
            const active = recallMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setRecallMode(m.id);
                  setShowPeekWord(false);
                  setSpeakFeedback('');
                  setHeardText('');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border-2 font-display font-black text-xs sm:text-sm cursor-pointer transition ${
                  active
                    ? 'bg-orange-500 text-white border-orange-700 shadow-sm'
                    : 'bg-slate-50 hover:bg-orange-50 text-slate-700 border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {recallMode === 'speak' ? (
          /* Mode 2: Look at Picture & Say It Aloud */
          <div className="rounded-3xl bg-gradient-to-br from-purple-50 via-white to-amber-50 border-3 border-purple-200 p-6 space-y-4 flex flex-col items-center">
            <WordVisual word={target.word} emoji={target.emoji} size="lg" />
            <div className="font-display font-black text-2xl sm:text-3xl text-slate-900">
              {showPeekWord || solved ? target.word : 'What is this in English?'}
            </div>
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setShowPeekWord((p) => !p);
                }}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showPeekWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showPeekWord ? 'Hide Word' : 'Peek Word'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  unlockAudio();
                  if (!isMuted) speakEnglish(target.word);
                }}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-black text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hint Audio</span>
              </button>
              <button
                type="button"
                onClick={handleSpeakStart}
                className={`px-5 py-2.5 rounded-2xl font-display font-black text-sm inline-flex items-center gap-1.5 cursor-pointer shadow-md ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-300'
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{isListening ? 'Listening...' : 'Say It!'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSuccess(2)}
                className="px-4 py-2.5 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-2 border-emerald-300 font-display font-black text-xs sm:text-sm cursor-pointer"
              >
                I said it ✓
              </button>
            </div>
            {(heardText || speakFeedback) && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {heardText && (
                  <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700">
                    Heard: “{heardText}”
                  </span>
                )}
                {speakFeedback && (
                  <span className="px-3 py-1 rounded-xl bg-amber-100 border border-amber-300 text-xs font-black text-amber-900">
                    {speakFeedback}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Mode 1 (Listen & Pick - Picture Only!) & Mode 3 (Read & Match - Word Prompt, Picture Only!) */
          <>
            {recallMode === 'read' || showPeekWord || solved ? (
              <div
                className={`font-display font-black text-slate-900 mb-4 ${
                  target.word.length > 22 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {target.word}
              </div>
            ) : (
              <div className="font-display font-black text-xl sm:text-2xl text-slate-700 mb-4">
                👂 Listen &amp; pick the matching picture!
              </div>
            )}

            <div className="flex items-center justify-center gap-2.5 mb-6 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  unlockAudio();
                  if (!isMuted) speakEnglish(target.word);
                }}
                className="px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-black text-base shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>Listen</span>
                <kbd className="hidden md:inline-flex px-1.5 py-0.5 text-[11px] rounded bg-white/20">Space</kbd>
              </button>

              {recallMode === 'listen' && (
                <button
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    setShowPeekWord((p) => !p);
                  }}
                  className="px-3.5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showPeekWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{showPeekWord ? 'Hide Word' : 'Peek Word'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {options.map((opt, idx) => {
                const showLabel = solved || showPeekWord || isPhraseTarget;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePick(opt)}
                    className={`relative p-6 rounded-3xl border-3 flex flex-col items-center justify-center gap-2 min-h-[140px] cursor-pointer transition shadow-sm ${
                      solved && opt.isCorrect
                        ? 'bg-emerald-50 border-emerald-500 scale-105'
                        : 'bg-slate-50 hover:bg-orange-50 border-slate-200 hover:border-orange-400'
                    }`}
                  >
                    <kbd className="hidden md:inline-flex absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-white border border-slate-300 text-slate-600 font-display font-black text-xs">
                      {idx + 1}
                    </kbd>
                    <WordVisual word={opt.word} emoji={opt.emoji} size="md" />
                    {showLabel && (
                      <span
                        className={`font-display font-black text-slate-900 ${
                          opt.word.length > 18 ? 'text-sm sm:text-base' : 'text-lg'
                        }`}
                      >
                        {opt.word}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {solved && (
          <div className="mt-4 inline-flex items-center gap-2 text-emerald-700 font-black">
            <CheckCircle2 className="w-5 h-5" />
            <span>Awesome! (+{recallMode === 'speak' ? 3 : 2} ⭐)</span>
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
        )}
      </div>
    </div>
  );
}
