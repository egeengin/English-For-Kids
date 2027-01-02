import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  getV2DayByNumber,
  getWarmupItemsForDay,
  V2_CURRICULUM_DAYS,
} from '../data/v2CurriculumData';
import {
  speakEnglish,
  stopSpeech,
  unlockAudio,
  stripOptionTrailingPunctuation,
} from '../utils/speech';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import { useVoiceQuizAnswer } from '../utils/useVoiceQuizAnswer';
import { recordMasteredWord, recordMissedWord } from '../utils/reviewTracker';
import {
  playTap,
  playLegoSnap,
  playSuccess,
  playWrong,
  playStarSparkle,
  startKidsSongBeat,
  stopKidsSongBeat,
  getSongStyleForDay,
} from '../utils/soundEffects';
import LeoBuddy from './LeoBuddy';
import WordVisual from './WordVisual';
import ActionMicChallenge from './ActionMicChallenge';
import TigerPrepositionsLab from './TigerPrepositionsLab';
import FiveWDetectiveGame from './FiveWDetectiveGame';
import { getActionChallengeForDay } from '../data/v2ActionChallenges';
import { getRefresherLabForDay } from '../data/interactiveLabsData';

const STEPS = [
  { key: 'warmup', num: 1, label: '1. Warm-Up' },
  { key: 'watch', num: 2, label: '2. Watch & Learn' },
  { key: 'check', num: 3, label: '3. Smart Check' },
  { key: 'build', num: 4, label: '4. Build' },
  { key: 'speak', num: 5, label: '5. Speak' },
];

function deterministicShuffle(items, seedNum = 1) {
  const arr = [...items];
  let seed = Math.max(1, seedNum * 9301 + 49297);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const PROPER_NOUNS = new Set([
  'i',
  'leo',
  'deniz',
  'monday',
  'friday',
  'english',
  'aachen',
  'mars',
]);

function formatBrickLabel(word) {
  const raw = stripOptionTrailingPunctuation(word);
  const clean = raw.toLowerCase().replace(/[^a-z']/g, '');
  if (PROPER_NOUNS.has(clean) || /^i'[a-z]+$/.test(clean)) {
    return raw;
  }
  return raw.toLowerCase();
}

function SceneVisualBox({ sceneVisual }) {
  if (!sceneVisual) return null;
  const {
    layout = 'color',
    subjectEmoji = '⭐',
    anchorEmoji = '📦',
    count = 1,
    colorHex = '#3B82F6',
  } = sceneVisual;

  return (
    <div
      className="my-3 rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 to-indigo-50 p-4 flex flex-col items-center justify-center min-h-[120px]"
      aria-label="Visual clue"
    >
      {layout === 'color' && (
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-white shadow-md flex items-center justify-center text-3xl sm:text-4xl"
            style={{ backgroundColor: colorHex }}
          >
            {subjectEmoji}
          </div>
        </div>
      )}

      {layout === 'count' && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-xs">
          {Array.from({ length: Math.max(1, Math.min(12, Number(count) || 1)) }).map(
            (_, idx) => (
              <span
                key={idx}
                className="text-3xl sm:text-4xl select-none"
                aria-hidden="true"
              >
                {subjectEmoji}
              </span>
            )
          )}
        </div>
      )}

      {layout === 'under' && (
        <div className="flex flex-col items-center justify-center gap-1">
          <span className="text-4xl sm:text-5xl select-none" aria-hidden="true">
            {anchorEmoji}
          </span>
          <div className="w-24 h-1.5 rounded-full bg-slate-300" />
          <span className="text-3xl sm:text-4xl select-none" aria-hidden="true">
            {subjectEmoji}
          </span>
        </div>
      )}

      {layout === 'on' && (
        <div className="flex flex-col items-center justify-center -space-y-2">
          <span className="text-3xl sm:text-4xl select-none z-10" aria-hidden="true">
            {subjectEmoji}
          </span>
          <span className="text-4xl sm:text-5xl select-none" aria-hidden="true">
            {anchorEmoji}
          </span>
        </div>
      )}

      {layout === 'in' && (
        <div className="relative flex items-center justify-center w-24 h-20 rounded-2xl border-4 border-amber-400 bg-amber-100/70">
          <span className="text-4xl select-none" aria-hidden="true">
            {subjectEmoji}
          </span>
          <span
            className="absolute -bottom-2 -right-2 text-2xl select-none"
            aria-hidden="true"
          >
            {anchorEmoji}
          </span>
        </div>
      )}

      {layout === 'next_to' && (
        <div className="flex items-center justify-center gap-4">
          <span className="text-4xl sm:text-5xl select-none" aria-hidden="true">
            {anchorEmoji}
          </span>
          <span className="text-4xl sm:text-5xl select-none" aria-hidden="true">
            {subjectEmoji}
          </span>
        </div>
      )}
    </div>
  );
}

export default function V2DailySession({
  dayNumber = 1,
  v2Journey = {},
  childName = 'Deniz',
  leoCostume = 'cap',
  isMuted = false,
  reviewItems = [],
  onBackToPath,
  onMarkStep,
  onRewardEarned,
  onWordResult,
  onCompleteSession,
}) {
  const day = useMemo(
    () => getV2DayByNumber(dayNumber) || V2_CURRICULUM_DAYS[0],
    [dayNumber]
  );
  const actionChallenge = useMemo(
    () => getActionChallengeForDay(day.dayNumber),
    [day.dayNumber]
  );
  const refresherLab = useMemo(
    () => getRefresherLabForDay(day.dayNumber),
    [day.dayNumber]
  );

  const [activeStep, setActiveStep] = useState('warmup');
  const [slowMode, setSlowMode] = useState(false);
  const [showHelper, setShowHelper] = useState(false);

  // Step 1: Warm-Up state
  const warmupItems = useMemo(
    () => getWarmupItemsForDay(day.dayNumber, reviewItems),
    [day.dayNumber, reviewItems]
  );
  const [revealedWarmups, setRevealedWarmups] = useState({});
  const [warmupRatings, setWarmupRatings] = useState({});

  // Step 2: Watch & Learn state
  const [activeChantIdx, setActiveChantIdx] = useState(-1);
  const [chantWithBeat, setChantWithBeat] = useState(true);
  const [beatStep, setBeatStep] = useState(0);
  const [echoListeningId, setEchoListeningId] = useState(null);
  const [echoFeedback, setEchoFeedback] = useState({});
  const echoListenerRef = useRef(null);
  const chantPlayingRef = useRef(false);
  const songStyle = useMemo(
    () => getSongStyleForDay(day.dayNumber - 1),
    [day.dayNumber]
  );

  // Step 3: Smart Check state
  const questions = useMemo(() => day.questions || [], [day.questions]);
  const [qIndex, setQIndex] = useState(0);
  const [inRetryMode, setInRetryMode] = useState(false);
  const [retryQueue, setRetryQueue] = useState([]);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [isQuestionAnswered, setIsQuestionAnswered] = useState(false);
  const [missedIds, setMissedIds] = useState(() => new Set());
  const [correctStreak, setCorrectStreak] = useState(0);
  const [streakBanner, setStreakBanner] = useState('');

  // Step 4: Build state
  const puzzles = day.sentenceBuilder || [];
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [placedBricks, setPlacedBricks] = useState([]);
  const [puzzleStatus, setPuzzleStatus] = useState('playing'); // 'playing' | 'wrong' | 'correct'

  // Step 5: Speak state
  const speakTargets = day.speakTargets || [];
  const [completedSpeaks, setCompletedSpeaks] = useState({});
  const [speakListeningIdx, setSpeakListeningIdx] = useState(null);
  const [speakFeedback, setSpeakFeedback] = useState({});
  const speakListenerRef = useRef(null);

  const speechOpts = useMemo(
    () => ({ rate: slowMode ? 0.72 : 1.0 }),
    [slowMode]
  );

  const speakPhrase = useCallback(
    (text, onEnd, overrideOpts = null) => {
      if (isMuted || !text) {
        if (onEnd) onEnd();
        return;
      }
      unlockAudio();
      speakEnglish(text, onEnd, overrideOpts || speechOpts);
    },
    [isMuted, speechOpts]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      chantPlayingRef.current = false;
      stopKidsSongBeat();
      stopSpeech();
      if (echoListenerRef.current) echoListenerRef.current.abort();
      if (speakListenerRef.current) speakListenerRef.current.abort();
    };
  }, []);

  // Reset per-day state when dayNumber changes
  useEffect(() => {
    stopSpeech();
    stopKidsSongBeat();
    chantPlayingRef.current = false;
    setActiveStep('warmup');
    setRevealedWarmups({});
    setWarmupRatings({});
    setActiveChantIdx(-1);
    setBeatStep(0);
    setEchoFeedback({});
    setQIndex(0);
    setInRetryMode(false);
    setRetryQueue([]);
    setSelectedOptionId(null);
    setIsQuestionAnswered(false);
    setMissedIds(new Set());
    setCorrectStreak(0);
    setStreakBanner('');
    setPuzzleIdx(0);
    setPlacedBricks([]);
    setPuzzleStatus('playing');
    setCompletedSpeaks({});
    setSpeakFeedback({});
  }, [day.dayNumber]);

  const goToStep = useCallback(
    (stepKey) => {
      chantPlayingRef.current = false;
      stopKidsSongBeat();
      setActiveChantIdx(-1);
      setBeatStep(0);
      stopSpeech();
      if (echoListenerRef.current) {
        echoListenerRef.current.abort();
        echoListenerRef.current = null;
        setEchoListeningId(null);
      }
      if (speakListenerRef.current) {
        speakListenerRef.current.abort();
        speakListenerRef.current = null;
        setSpeakListeningIdx(null);
      }
      setActiveStep(stepKey);
    },
    []
  );

  const handleBack = () => {
    playTap(isMuted);
    chantPlayingRef.current = false;
    stopKidsSongBeat();
    stopSpeech();
    onBackToPath?.();
  };

  // =========================================================================
  // STEP 2: Watch & Learn Helpers
  // =========================================================================
  const handlePlayAllChant = () => {
    const lines = day.miniChantLines || [];
    if (lines.length === 0) return;
    playTap(isMuted);
    if (chantPlayingRef.current) {
      chantPlayingRef.current = false;
      stopKidsSongBeat();
      stopSpeech();
      setActiveChantIdx(-1);
      setBeatStep(0);
      return;
    }
    chantPlayingRef.current = true;
    if (chantWithBeat) {
      startKidsSongBeat(
        isMuted,
        day.dayNumber - 1,
        (step) => setBeatStep(step % 4),
        { slowMode }
      );
    }
    const playLine = (idx) => {
      if (!chantPlayingRef.current || idx >= lines.length) {
        chantPlayingRef.current = false;
        stopKidsSongBeat();
        setActiveChantIdx(-1);
        setBeatStep(0);
        return;
      }
      setActiveChantIdx(idx);
      speakEnglish(
        lines[idx].en,
        () => {
          if (chantPlayingRef.current) {
            setTimeout(() => playLine(idx + 1), 280);
          }
        },
        speechOpts
      );
    };
    unlockAudio();
    playLine(0);
  };

  const handleEchoWord = (wordObj) => {
    if (!isSpeechRecognitionSupported()) {
      setEchoFeedback((prev) => ({
        ...prev,
        [wordObj.id]: { ok: true, text: 'Great practice! Keep going!' },
      }));
      return;
    }
    if (echoListeningId === wordObj.id && echoListenerRef.current) {
      echoListenerRef.current.stop();
      setEchoListeningId(null);
      return;
    }
    if (echoListenerRef.current) echoListenerRef.current.abort();
    stopSpeech();
    setEchoListeningId(wordObj.id);

    const listener = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript) return;
        setEchoListeningId(null);
        const res = await evaluateKidPronunciation({
          targetPhrase: wordObj.en,
          transcript,
          childName,
        });
        setEchoFeedback((prev) => ({
          ...prev,
          [wordObj.id]: { ok: res.isAccepted, text: res.feedbackEn },
        }));
        if (res.isAccepted) playSuccess(isMuted);
      },
      onError: () => {
        setEchoListeningId(null);
        setEchoFeedback((prev) => ({
          ...prev,
          [wordObj.id]: { ok: false, text: 'Tap to try speaking again!' },
        }));
      },
      onEnd: () => {
        setEchoListeningId(null);
      },
    });
    if (listener) {
      echoListenerRef.current = listener;
      listener.start();
    }
  };

  // =========================================================================
  // STEP 3: Smart Check Logic
  // =========================================================================
  const currentQuestion = inRetryMode
    ? questions[retryQueue[0]]
    : questions[qIndex];

  // Auto-speak listen_pick prompt when question appears
  useEffect(() => {
    if (activeStep !== 'check' || !currentQuestion) return;
    if (currentQuestion.type === 'listen_pick' && currentQuestion.audioPromptEn) {
      const timer = setTimeout(() => {
        speakPhrase(currentQuestion.audioPromptEn);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [activeStep, currentQuestion, speakPhrase]);

  const handleSelectOption = useCallback(
    (option, viaVoice = false) => {
      if (!currentQuestion || isQuestionAnswered) return;
      setSelectedOptionId(option.id);
      setIsQuestionAnswered(true);

      const isCorrect = Boolean(option.isCorrect);
      const qKey = currentQuestion.id;

      onWordResult?.({
        word: option.textEn,
        isCorrect,
        question: currentQuestion,
      });

      if (isCorrect) {
        playSuccess(isMuted);
        if (viaVoice) {
          onRewardEarned?.(2);
        }
        const nextStreak = correctStreak + 1;
        setCorrectStreak(nextStreak);
        if (nextStreak === 3) {
          setStreakBanner('🔥 3 in a row! Awesome!');
          setTimeout(() => setStreakBanner(''), 2600);
        } else if (nextStreak === 5) {
          setStreakBanner('⚡ 5 in a row! Unstoppable!');
          setTimeout(() => setStreakBanner(''), 2800);
        }
      } else {
        playWrong(isMuted);
        setCorrectStreak(0);
        if (!inRetryMode) {
          setMissedIds((prev) => {
            const next = new Set(prev);
            next.add(qKey);
            return next;
          });
        }
      }
    },
    [
      currentQuestion,
      isQuestionAnswered,
      isMuted,
      correctStreak,
      inRetryMode,
      onRewardEarned,
      onWordResult,
    ]
  );

  const handleNextQuestion = useCallback(() => {
    if (!currentQuestion || !isQuestionAnswered) return;
    playTap(isMuted);
    stopSpeech();

    const selectedOpt = currentQuestion.options?.find(
      (o) => o.id === selectedOptionId
    );
    const wasCorrect = Boolean(selectedOpt?.isCorrect);

    if (inRetryMode) {
      const rest = retryQueue.slice(1);
      const nextQueue = wasCorrect ? rest : [...rest, retryQueue[0]];
      if (nextQueue.length === 0) {
        onMarkStep?.(day.dayNumber, 'check');
        goToStep('build');
        return;
      }
      setRetryQueue(nextQueue);
      setSelectedOptionId(null);
      setIsQuestionAnswered(false);
      return;
    }

    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1);
      setSelectedOptionId(null);
      setIsQuestionAnswered(false);
      return;
    }

    // End of 8 main questions: check if any missed on first try
    const missedIndices = questions
      .map((q, idx) => (missedIds.has(q.id) ? idx : -1))
      .filter((idx) => idx !== -1);

    if (missedIndices.length > 0) {
      setInRetryMode(true);
      setRetryQueue(missedIndices);
      setSelectedOptionId(null);
      setIsQuestionAnswered(false);
      return;
    }

    onMarkStep?.(day.dayNumber, 'check');
    goToStep('build');
  }, [
    currentQuestion,
    isQuestionAnswered,
    isMuted,
    selectedOptionId,
    inRetryMode,
    retryQueue,
    qIndex,
    questions,
    missedIds,
    onMarkStep,
    day.dayNumber,
    goToStep,
  ]);

  const voiceQuiz = useVoiceQuizAnswer({
    options: currentQuestion?.options || [],
    questionKey: `${currentQuestion?.id || 'none'}-${inRetryMode ? 'retry' : 'main'}-${qIndex}-${retryQueue[0] ?? 0}`,
    isMuted,
    onBeforeListen: stopSpeech,
    onMatchedOption: (matched) => handleSelectOption(matched, true),
  });

  // Keyboard shortcuts for Smart Check: 1/2/3, Space, M, Enter
  useEffect(() => {
    if (activeStep !== 'check' || !currentQuestion) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const opt = currentQuestion.options?.[idx];
        if (opt && !isQuestionAnswered) {
          e.preventDefault();
          handleSelectOption(opt, false);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        const textToSpeak =
          currentQuestion.audioPromptEn || currentQuestion.promptEn;
        speakPhrase(textToSpeak);
      } else if (e.key === 'm' || e.key === 'M') {
        if (!isQuestionAnswered) {
          e.preventDefault();
          voiceQuiz.startVoiceAnswer();
        }
      } else if (e.key === 'Enter') {
        if (isQuestionAnswered) {
          e.preventDefault();
          handleNextQuestion();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeStep,
    currentQuestion,
    isQuestionAnswered,
    handleSelectOption,
    handleNextQuestion,
    speakPhrase,
    voiceQuiz,
  ]);

  // =========================================================================
  // STEP 4: Lego Word-Brick Builder Logic
  // =========================================================================
  const currentPuzzle = puzzles[puzzleIdx];
  const puzzleBank = useMemo(() => {
    if (!currentPuzzle) return [];
    const combined = [
      ...(currentPuzzle.targetWords || []).map((w, i) => ({
        uid: `t-${i}-${w}`,
        word: w,
      })),
      ...(currentPuzzle.distractorWords || []).map((w, i) => ({
        uid: `d-${i}-${w}`,
        word: w,
      })),
    ];
    return deterministicShuffle(combined, day.dayNumber * 10 + puzzleIdx + 1);
  }, [currentPuzzle, day.dayNumber, puzzleIdx]);

  const handleTapBankBrick = (brick) => {
    if (puzzleStatus === 'correct') return;
    if (placedBricks.some((b) => b.uid === brick.uid)) return;
    playLegoSnap(isMuted);
    speakPhrase(brick.word);
    setPlacedBricks((prev) => [...prev, brick]);
    if (puzzleStatus === 'wrong') setPuzzleStatus('playing');
  };

  const handleRemovePlacedBrick = (uid) => {
    if (puzzleStatus === 'correct') return;
    playTap(isMuted);
    setPlacedBricks((prev) => prev.filter((b) => b.uid !== uid));
    if (puzzleStatus === 'wrong') setPuzzleStatus('playing');
  };

  const handleCheckPuzzle = useCallback(() => {
    if (!currentPuzzle) return;
    const built = placedBricks.map((b) => b.word.toLowerCase()).join(' ');
    const target = (currentPuzzle.targetWords || [])
      .map((w) => w.toLowerCase())
      .join(' ');
    if (built === target) {
      playSuccess(isMuted);
      setPuzzleStatus('correct');
      speakPhrase(currentPuzzle.fullEn);
    } else {
      playWrong(isMuted);
      setPuzzleStatus('wrong');
    }
  }, [currentPuzzle, isMuted, placedBricks, speakPhrase]);

  const handleNextPuzzle = useCallback(() => {
    playTap(isMuted);
    stopSpeech();
    if (puzzleIdx + 1 < puzzles.length) {
      setPuzzleIdx(puzzleIdx + 1);
      setPlacedBricks([]);
      setPuzzleStatus('playing');
    } else {
      onMarkStep?.(day.dayNumber, 'build');
      goToStep('speak');
    }
  }, [day.dayNumber, goToStep, isMuted, onMarkStep, puzzleIdx, puzzles.length]);

  // Auto-speak target sentence when entering Step 4 (Build) or advancing to a new puzzle
  useEffect(() => {
    if (activeStep !== 'build' || !currentPuzzle?.fullEn) return undefined;
    const timer = setTimeout(() => {
      speakPhrase(currentPuzzle.fullEn);
    }, 180);
    return () => clearTimeout(timer);
  }, [activeStep, currentPuzzle?.fullEn, puzzleIdx, speakPhrase]);

  // Keyboard shortcuts for Build step: Space / Enter to check or advance (or replay when empty)
  useEffect(() => {
    if (activeStep !== 'build' || !currentPuzzle) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        if (puzzleStatus === 'correct') {
          handleNextPuzzle();
        } else if (placedBricks.length > 0) {
          handleCheckPuzzle();
        } else if (e.code === 'Space') {
          speakPhrase(currentPuzzle.fullEn);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeStep,
    currentPuzzle,
    handleCheckPuzzle,
    handleNextPuzzle,
    placedBricks.length,
    puzzleStatus,
    speakPhrase,
  ]);

  // =========================================================================
  // STEP 5: Speak Spotlight Logic
  // =========================================================================
  const handlePracticeSpeak = (idx, target) => {
    if (!isSpeechRecognitionSupported()) {
      setCompletedSpeaks((prev) => ({ ...prev, [idx]: true }));
      setSpeakFeedback((prev) => ({
        ...prev,
        [idx]: { ok: true, text: 'Awesome speaking out loud!' },
      }));
      playSuccess(isMuted);
      return;
    }
    if (speakListeningIdx === idx && speakListenerRef.current) {
      speakListenerRef.current.stop();
      setSpeakListeningIdx(null);
      return;
    }
    if (speakListenerRef.current) speakListenerRef.current.abort();
    stopSpeech();
    setSpeakListeningIdx(idx);

    const listener = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript) return;
        setSpeakListeningIdx(null);
        const res = await evaluateKidPronunciation({
          targetPhrase: target.en,
          transcript,
          childName,
        });
        setSpeakFeedback((prev) => ({
          ...prev,
          [idx]: { ok: res.isAccepted, text: res.feedbackEn },
        }));
        if (res.isAccepted) {
          playSuccess(isMuted);
          setCompletedSpeaks((prev) => ({ ...prev, [idx]: true }));
        }
      },
      onError: () => {
        setSpeakListeningIdx(null);
        setSpeakFeedback((prev) => ({
          ...prev,
          [idx]: {
            ok: false,
            text: 'Could not hear clearly — try again or tap "I said it aloud!"',
          },
        }));
      },
      onEnd: () => {
        setSpeakListeningIdx(null);
      },
    });
    if (listener) {
      speakListenerRef.current = listener;
      listener.start();
    }
  };

  const handleMarkSaidAloud = (idx) => {
    playStarSparkle(isMuted);
    setCompletedSpeaks((prev) => ({ ...prev, [idx]: true }));
    setSpeakFeedback((prev) => ({
      ...prev,
      [idx]: { ok: true, text: 'Way to go! Loud and clear!' },
    }));
  };

  const handleFinishSession = () => {
    playTap(isMuted);
    stopSpeech();
    onMarkStep?.(day.dayNumber, 'speak');
    const totalQ = Math.max(1, questions.length);
    const firstTryCorrect = Math.max(0, totalQ - missedIds.size);
    const accuracy = Math.round((firstTryCorrect / totalQ) * 100);
    const starsEarned = accuracy >= 90 ? 12 : accuracy >= 70 ? 10 : 8;
    onCompleteSession?.({
      dayNumber: day.dayNumber,
      accuracy,
      starsEarned,
    });
  };

  const stepDaysCompleted = v2Journey?.daySteps?.[day.dayNumber] || {};
  const allSpeaksDone =
    speakTargets.length === 0 ||
    speakTargets.every((_, i) => Boolean(completedSpeaks[i]));

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 pb-16">
      {/* Sticky Lesson Header */}
      <header className="sticky top-2 z-30 rounded-3xl border-2 border-slate-200 bg-white/95 backdrop-blur-xs shadow-md px-3 sm:px-5 py-3 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm px-3 py-2 transition cursor-pointer"
            >
              ← Back to Path
            </button>
            <h1 className="text-sm sm:text-lg font-black text-slate-900 truncate max-w-[200px] sm:max-w-none">
              Day {day.dayNumber}: {day.titleEn}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setSlowMode((v) => !v);
              }}
              aria-pressed={slowMode}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                slowMode
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              🐢 Slow {slowMode ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setShowHelper((v) => !v);
              }}
              aria-pressed={showHelper}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                showHelper
                  ? 'bg-amber-100 text-amber-900 border-amber-400'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              🌐 Helper {showHelper ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* 5 Step Pills */}
        <nav
          aria-label="Lesson steps"
          className="mt-3 flex flex-wrap items-center gap-1.5"
        >
          {STEPS.map((s) => {
            const isActive = activeStep === s.key;
            const isDone = Boolean(stepDaysCompleted[s.key]);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  goToStep(s.key);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-black border transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isDone && !isActive ? '✓ ' : ''}
                {s.label}
              </button>
            );
          })}
        </nav>
        {/* Overall Lesson Progress Bar */}
        <div className="mt-2.5 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-sky-500 to-amber-400 transition-all duration-300"
            style={{
              width: `${Math.round(
                ((STEPS.filter((s) => Boolean(stepDaysCompleted[s.key])).length +
                  (stepDaysCompleted[activeStep] ? 0 : 0.4)) /
                  STEPS.length) *
                  100
              )}%`,
            }}
          />
        </div>
      </header>

      {/* =================================================================== */}
      {/* STEP 1: WARM-UP                                                     */}
      {/* =================================================================== */}
      {activeStep === 'warmup' && (
        <section className="rounded-3xl border-2 border-sky-200 bg-white p-5 sm:p-7 shadow-lg">
          {day.dayNumber === 1 || warmupItems.length === 0 ? (
            <div className="text-center py-6 space-y-5">
              <div className="flex justify-center">
                <LeoBuddy
                  mood="cheering"
                  size="lg"
                  costume={leoCostume}
                  isMuted={isMuted}
                  speechBubble={`Ready to start Day 1, ${childName}?`}
                />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Ready to start Day {day.dayNumber}!
              </h2>
              <p className="text-slate-600 font-semibold max-w-md mx-auto">
                Let&apos;s sing a fun song, learn 6 brand-new English words, and play!
              </p>
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  onMarkStep?.(day.dayNumber, 'warmup');
                  goToStep('watch');
                }}
                className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg px-8 py-4 shadow-lg border-b-4 border-emerald-800 transition cursor-pointer"
              >
                Let&apos;s Watch &amp; Learn →
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <span className="inline-block rounded-full bg-sky-100 text-sky-900 px-3 py-1 text-xs font-black mb-1">
                    🧠 QUICK WARM-UP
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Can you remember these {warmupItems.length} words?
                  </h2>
                </div>
                <LeoBuddy
                  mood="thinking"
                  size="sm"
                  costume={leoCostume}
                  isMuted={isMuted}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {warmupItems.map((item, idx) => {
                  const isRevealed = Boolean(revealedWarmups[idx]);
                  const rating = warmupRatings[idx];
                  return (
                    <div
                      key={item.id || item.en}
                      className={`rounded-2xl border-2 p-4 flex flex-col items-center text-center justify-between gap-3 ${
                        rating === 'remembered'
                          ? 'border-emerald-400 bg-emerald-50/50'
                          : rating === 'practice'
                          ? 'border-amber-400 bg-amber-50/60'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      {item.isDueReview && (
                        <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[11px] font-black">
                          ⭐ Review Boost
                        </span>
                      )}
                      <WordVisual word={item.en} emoji={item.emoji} size="md" />

                      {isRevealed ? (
                        <div className="space-y-1">
                          <div className="text-xl font-black text-emerald-700">
                            {item.en}
                          </div>
                          {item.exampleEn && (
                            <p className="text-xs font-semibold text-slate-600">
                              {item.exampleEn}
                            </p>
                          )}
                          {showHelper && (item.de || item.tr) && (
                            <p className="text-xs font-bold text-amber-700">
                              {item.de ? `DE: ${item.de}` : ''}
                              {item.de && item.tr ? ' • ' : ''}
                              {item.tr ? `TR: ${item.tr}` : ''}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm font-bold text-slate-500">
                          Say it out loud, then reveal!
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            playTap(isMuted);
                            speakPhrase(item.en);
                          }}
                          className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
                        >
                          🔊 Hear It
                        </button>
                        {!isRevealed ? (
                          <button
                            type="button"
                            onClick={() => {
                              playTap(isMuted);
                              setRevealedWarmups((prev) => ({
                                ...prev,
                                [idx]: true,
                              }));
                              speakPhrase(item.en);
                            }}
                            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-3 py-2 cursor-pointer"
                          >
                            Reveal 👀
                          </button>
                        ) : !rating ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                playSuccess(isMuted);
                                setWarmupRatings((prev) => ({ ...prev, [idx]: 'remembered' }));
                                recordMasteredWord(item.en, item.emoji || '⭐', item.tr || '', {
                                  phraseEn: item.exampleEn || '',
                                });
                              }}
                              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-2.5 py-2 cursor-pointer"
                            >
                              Knew It! ✓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                playTap(isMuted);
                                setWarmupRatings((prev) => ({ ...prev, [idx]: 'practice' }));
                                recordMissedWord(item.en, item.emoji || '⭐', item.tr || '', {
                                  phraseEn: item.exampleEn || '',
                                });
                              }}
                              className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-2.5 py-2 cursor-pointer"
                            >
                              Again ↻
                            </button>
                          </>
                        ) : (
                          <span className="text-xs font-black px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                            {rating === 'remembered' ? '✓ Great memory!' : '↻ Will review soon'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    onMarkStep?.(day.dayNumber, 'warmup');
                    goToStep('watch');
                  }}
                  className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base px-7 py-3.5 shadow-md border-b-4 border-emerald-800 transition cursor-pointer"
                >
                  Continue to Watch &amp; Learn →
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =================================================================== */}
      {/* STEP 2: WATCH & LEARN                                               */}
      {/* =================================================================== */}
      {activeStep === 'watch' && (
        <div className="space-y-6">
          {/* Topic YouTube Clip */}
          {day.youtubeClip?.videoId && (() => {
            const clip = day.youtubeClip;
            const clipStart = Number(clip.start) > 0 ? Math.trunc(Number(clip.start)) : 0;
            const clipEnd = Number(clip.end) > 0 ? Math.trunc(Number(clip.end)) : 0;
            const embedParams = [
              ...(clipStart > 0 ? [`start=${clipStart}`] : []),
              ...(clipEnd > 0 ? [`end=${clipEnd}`] : []),
              'rel=0',
              'modestbranding=1',
            ].join('&');
            const watchHref = `https://www.youtube.com/watch?v=${clip.videoId}${clipStart > 0 ? `&t=${clipStart}s` : ''}`;
            return (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-4 sm:p-6 shadow-md">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    🎵 {clip.title || 'Song Time'}
                  </h2>
                  <a
                    href={watchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-extrabold text-sky-700 hover:text-sky-900 underline whitespace-nowrap"
                  >
                    Open in YouTube ↗
                  </a>
                </div>

                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                  <iframe
                    key={clip.videoId}
                    title={clip.title || `Day ${day.dayNumber} Song`}
                    src={`https://www.youtube.com/embed/${clip.videoId}?${embedParams}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

              {/* Today's Words Pills */}
              <div className="mt-4">
                <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Today&apos;s Words
                </div>
                <div className="flex flex-wrap gap-2">
                  {(day.newWords || []).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        speakPhrase(w.en);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-extrabold text-xs sm:text-sm px-3 py-1.5 transition cursor-pointer"
                    >
                      <span>{w.emoji}</span>
                      <span>{w.en}</span>
                      <span aria-hidden="true">🔊</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
            );
          })()}

          {/* Interactive Animated Mic Challenge (Days 8, 10, 13, 21) */}
          {actionChallenge && (
            <ActionMicChallenge
              challenge={actionChallenge}
              childName={childName}
              isMuted={isMuted}
              showHelper={showHelper}
              onSpeak={(text) => speakPhrase(text)}
              onRewardEarned={onRewardEarned}
            />
          )}

          {/* Interactive Teaching & Spaced Refresher Labs (Days 16, 18, 20, 24, 25, 30, 35, 36, 49, 55, 56, 59, 60) */}
          {refresherLab && refresherLab.labId === 'tiger_prep' && (
            <TigerPrepositionsLab
              key={`tiger-lab-d${day.dayNumber}`}
              childName={childName}
              isMuted={isMuted}
              showHelper={showHelper}
              isEmbedded
              isRefresher={refresherLab.isRefresher}
              scope={refresherLab.mode}
              badgeLabel={refresherLab.badgeLabel}
              titleOverride={refresherLab.titleEn}
              introOverride={refresherLab.introEn}
              onRewardEarned={onRewardEarned}
            />
          )}

          {refresherLab && refresherLab.labId === 'detective_5w' && (
            <FiveWDetectiveGame
              key={`fivew-lab-d${day.dayNumber}`}
              childName={childName}
              isMuted={isMuted}
              showHelper={showHelper}
              isEmbedded
              isRefresher={refresherLab.isRefresher}
              scope={refresherLab.mode}
              badgeLabel={refresherLab.badgeLabel}
              titleOverride={refresherLab.titleEn}
              introOverride={refresherLab.introEn}
              onRewardEarned={onRewardEarned}
            />
          )}

          {/* Leo Karaoke Mini-Chant */}
          {Array.isArray(day.miniChantLines) && day.miniChantLines.length > 0 && (
            <section className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 sm:p-6 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <LeoBuddy
                    mood={activeChantIdx >= 0 ? 'dancing' : 'idle'}
                    size="sm"
                    costume={leoCostume}
                    isMuted={isMuted}
                  />
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      🎤 Leo&apos;s Mini-Chant
                    </h3>
                    <p className="text-xs font-bold text-slate-600">
                      {songStyle.emoji} {songStyle.name} groove • Tap Play All or any line!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playTap(isMuted);
                      setChantWithBeat((v) => !v);
                    }}
                    aria-pressed={chantWithBeat}
                    className={`rounded-xl px-3 py-2 text-xs font-black border cursor-pointer transition ${
                      chantWithBeat
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-white text-slate-700 border-amber-300'
                    }`}
                  >
                    🎵 Beat {chantWithBeat ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayAllChant}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm px-4 py-2 shadow cursor-pointer"
                  >
                    <span>{activeChantIdx >= 0 ? '⏹ Stop Chant' : '▶ Play All'}</span>
                    {activeChantIdx >= 0 && chantWithBeat && (
                      <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className={`w-1 rounded-full bg-slate-900 transition-all duration-150 ${
                              (beatStep + bar) % 2 === 0 ? 'h-3.5' : 'h-1.5'
                            }`}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {day.miniChantLines.map((line, idx) => {
                  const isCurrentLine = activeChantIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        chantPlayingRef.current = false;
                        setActiveChantIdx(idx);
                        speakPhrase(line.en, () => setActiveChantIdx(-1));
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 border-2 text-left transition cursor-pointer ${
                        isCurrentLine
                          ? 'bg-amber-200/80 border-amber-500 shadow-sm scale-[1.01]'
                          : 'bg-white/90 border-amber-200/70 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl select-none" aria-hidden="true">
                          {line.emoji || '🎵'}
                        </span>
                        <div>
                          <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                            {line.en}
                          </div>
                          {showHelper && (line.de || line.tr) && (
                            <div className="text-xs font-bold text-amber-800 mt-0.5">
                              {line.de ? `DE: ${line.de}` : ''}
                              {line.de && line.tr ? ' • ' : ''}
                              {line.tr ? `TR: ${line.tr}` : ''}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-lg" aria-hidden="true">
                        🔊
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Grammar Spotlight Card */}
          {day.grammarSpotlight && (
            <section className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-sky-50 p-4 sm:p-6 shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2 flex-1 min-w-[220px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-900 px-3 py-1 text-xs font-black">
                    <span aria-hidden="true">{day.grammarSpotlight.emoji || '💡'}</span>
                    <span>Today&apos;s Grammar Rule: {day.grammarSpotlight.titleEn}</span>
                  </span>
                  <div className="inline-block sm:ml-2 rounded-xl bg-white border-2 border-indigo-300 px-3 py-1.5 font-black text-indigo-950 text-sm sm:text-base shadow-xs">
                    {day.grammarSpotlight.patternEn}
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-slate-800 pt-1">
                    Example: <span className="text-sky-800">&ldquo;{day.grammarSpotlight.exampleEn}&rdquo;</span>
                  </p>
                  {showHelper && (day.grammarSpotlight.ruleTr || day.grammarSpotlight.ruleDe) && (
                    <p className="text-xs font-bold text-amber-800">
                      {day.grammarSpotlight.ruleDe ? `DE: ${day.grammarSpotlight.ruleDe}` : ''}
                      {day.grammarSpotlight.ruleDe && day.grammarSpotlight.ruleTr ? ' • ' : ''}
                      {day.grammarSpotlight.ruleTr ? `TR: ${day.grammarSpotlight.ruleTr}` : ''}
                      {day.grammarSpotlight.exampleTr ? ` — "${day.grammarSpotlight.exampleTr}"` : ''}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakPhrase(day.grammarSpotlight.exampleEn)}
                  className="shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs sm:text-sm px-4 py-2.5 shadow cursor-pointer"
                >
                  🔊 Hear Example
                </button>
              </div>
            </section>
          )}

          {/* 6 New Words Cards */}
          <section className="rounded-3xl border-2 border-slate-200 bg-white p-4 sm:p-6 shadow-md">
            <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
              ✨ Today&apos;s 6 New Words
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(day.newWords || []).map((w) => {
                const fb = echoFeedback[w.id];
                const isEchoing = echoListeningId === w.id;
                return (
                  <div
                    key={w.id}
                    className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 flex flex-col items-center text-center justify-between gap-3"
                  >
                    <WordVisual word={w.en} emoji={w.emoji} size="md" />
                    <div>
                      <div className="text-xl font-black text-slate-900">
                        {w.en}
                      </div>
                      <p className="text-xs font-semibold text-slate-600 mt-1">
                        {w.exampleEn}
                      </p>
                      {showHelper && (w.de || w.tr) && (
                        <p className="text-xs font-bold text-amber-700 mt-1">
                          {w.de ? `DE: ${w.de}` : ''}
                          {w.de && w.tr ? ' • ' : ''}
                          {w.tr ? `TR: ${w.tr}` : ''}
                        </p>
                      )}
                    </div>

                    {fb && (
                      <div
                        className={`text-xs font-extrabold rounded-xl px-2.5 py-1 ${
                          fb.ok
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fb.text}
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => {
                          playTap(isMuted);
                          speakPhrase(`${w.en}. ${w.exampleEn}`);
                        }}
                        className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
                      >
                        🔊 Listen
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEchoWord(w)}
                        className={`rounded-xl font-extrabold text-xs px-3 py-2 cursor-pointer ${
                          isEchoing
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-900'
                        }`}
                      >
                        {isEchoing ? '🎙️ Listening...' : '🎤 Say It'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  onMarkStep?.(day.dayNumber, 'watch');
                  goToStep('check');
                }}
                className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base px-7 py-3.5 shadow-md border-b-4 border-emerald-800 transition cursor-pointer"
              >
                Continue to Smart Check →
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* STEP 3: SMART CHECK                                                 */}
      {/* =================================================================== */}
      {activeStep === 'check' && currentQuestion && (
        <section className="rounded-3xl border-2 border-indigo-200 bg-white p-5 sm:p-7 shadow-lg">
          {/* Non-blocking Top Streak Cheer Banner */}
          {streakBanner && (
            <div
              role="status"
              className="mb-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-black text-center py-2 px-4 shadow-md"
            >
              {streakBanner}
            </div>
          )}

          {inRetryMode && (
            <div className="mb-4 rounded-2xl bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-sm px-4 py-2.5">
              🔄 Retry Missed: Let&apos;s nail the tricky ones! ({retryQueue.length}{' '}
              left)
            </div>
          )}

          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="rounded-full bg-indigo-100 text-indigo-900 px-3 py-1 text-xs font-black">
              {inRetryMode
                ? 'Retry Round'
                : `Question ${qIndex + 1} of ${questions.length}`}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const textToSpeak =
                    currentQuestion.audioPromptEn || currentQuestion.promptEn;
                  speakPhrase(textToSpeak);
                }}
                className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
              >
                🔊 Listen (Space)
              </button>

              <button
                type="button"
                disabled={isQuestionAnswered}
                onClick={voiceQuiz.startVoiceAnswer}
                className={`rounded-xl font-extrabold text-xs px-3 py-2 cursor-pointer ${
                  voiceQuiz.isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-purple-100 hover:bg-purple-200 text-purple-900 disabled:opacity-50'
                }`}
              >
                {voiceQuiz.isListening ? '🎙️ Listening...' : '🎙️ Speak Answer (M)'}
              </button>
            </div>
          </div>

          {/* Prompt */}
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
            {currentQuestion.promptEn}
          </h2>

          {showHelper && (currentQuestion.promptDe || currentQuestion.promptTr) && (
            <p className="text-xs font-bold text-amber-700 mb-2">
              {currentQuestion.promptDe ? `DE: ${currentQuestion.promptDe}` : ''}
              {currentQuestion.promptDe && currentQuestion.promptTr ? ' • ' : ''}
              {currentQuestion.promptTr ? `TR: ${currentQuestion.promptTr}` : ''}
            </p>
          )}

          {/* Listen & Pick Reveal (hidden until answered) */}
          {currentQuestion.type === 'listen_pick' && isQuestionAnswered && (
            <div className="my-3 rounded-2xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-sm font-extrabold text-sky-900">
              🔊 Leo said: &ldquo;{currentQuestion.audioPromptEn}&rdquo;
            </div>
          )}

          {/* Scene Check Visual Box */}
          {currentQuestion.type === 'scene_check' &&
            currentQuestion.sceneVisual && (
              <SceneVisualBox sceneVisual={currentQuestion.sceneVisual} />
            )}

          {/* Voice Status Notice */}
          {(voiceQuiz.heardText || voiceQuiz.voiceNotice) && (
            <div
              className={`my-3 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                voiceQuiz.voiceNotice?.type === 'matched'
                  ? 'bg-emerald-100 text-emerald-900'
                  : voiceQuiz.voiceNotice?.type === 'error'
                  ? 'bg-rose-100 text-rose-900'
                  : 'bg-sky-100 text-sky-900'
              }`}
            >
              {voiceQuiz.voiceNotice?.text ||
                `Heard: "${voiceQuiz.heardText}"`}
            </div>
          )}

          {/* 3 Clean Text-Only Option Cards (NO emojis, NO nested <button>!) */}
          <div className="space-y-3 mt-4">
            {(currentQuestion.options || []).map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const showCorrect = isQuestionAnswered && opt.isCorrect;
              const showWrong = isQuestionAnswered && isSelected && !opt.isCorrect;

              return (
                <div key={opt.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isQuestionAnswered}
                    onClick={() => handleSelectOption(opt, false)}
                    className={`flex-1 flex items-center gap-3 rounded-2xl px-4 py-3.5 border-2 text-left font-extrabold text-base sm:text-lg transition ${
                      showCorrect
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : showWrong
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : isSelected
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                        : 'bg-slate-50 hover:bg-sky-50 border-slate-200 hover:border-sky-300 text-slate-900 cursor-pointer'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-xs font-black text-slate-600 shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{stripOptionTrailingPunctuation(opt.textEn)}</span>
                    {showCorrect && <span className="text-emerald-600">✓</span>}
                    {showWrong && <span className="text-rose-600">✕</span>}
                  </button>

                  {!currentQuestion.hideOptionAudio && (
                    <button
                      type="button"
                      aria-label={`Listen to option ${idx + 1}`}
                      onClick={() => speakPhrase(opt.textEn)}
                      className="shrink-0 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3.5 py-3.5 text-base cursor-pointer"
                    >
                      🔊
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Smart Check Progress Bar */}
          {!inRetryMode && questions.length > 0 && (
            <div className="mb-3 w-full h-2 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round(((qIndex + (isQuestionAnswered ? 1 : 0)) / questions.length) * 100)}%` }}
              />
            </div>
          )}

          {isQuestionAnswered && (() => {
            const chosenOpt = currentQuestion.options?.find((o) => o.id === selectedOptionId);
            const rightOpt = currentQuestion.options?.find((o) => o.isCorrect);
            const wasWrong = chosenOpt && !chosenOpt.isCorrect;
            return (
              <div className="mt-5 space-y-3">
                {wasWrong && rightOpt && (
                  <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-amber-950">
                      💡 Good try! Remember:{' '}
                      <span className="text-emerald-800 underline decoration-emerald-400">
                        {stripOptionTrailingPunctuation(rightOpt.textEn)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakPhrase(rightOpt.textEn, undefined, { rate: 0.78 })}
                      className="rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-xs px-3 py-1.5 cursor-pointer"
                    >
                      🔊 Hear It Slow
                    </button>
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base px-7 py-3.5 shadow-md border-b-4 border-emerald-800 transition cursor-pointer"
                  >
                    Next Question (Enter) →
                  </button>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* =================================================================== */}
      {/* STEP 4: BUILD (LEGO WORD-BRICK SENTENCES)                           */}
      {/* =================================================================== */}
      {activeStep === 'build' && currentPuzzle && (
        <section className="rounded-3xl border-2 border-amber-200 bg-white p-5 sm:p-7 shadow-lg">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-black mb-1">
                🧱 BUILD THE SENTENCE ({puzzleIdx + 1} / {puzzles.length})
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Tap the bricks in order!
              </h2>
            </div>
            <button
              type="button"
              onClick={() => speakPhrase(currentPuzzle.fullEn)}
              className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
            >
              🔊 Hear Target
            </button>
          </div>

          {showHelper && (currentPuzzle.hintDe || currentPuzzle.hintTr) && (
            <p className="text-xs font-bold text-amber-700 mb-3">
              {currentPuzzle.hintDe ? `DE: ${currentPuzzle.hintDe}` : ''}
              {currentPuzzle.hintDe && currentPuzzle.hintTr ? ' • ' : ''}
              {currentPuzzle.hintTr ? `TR: ${currentPuzzle.hintTr}` : ''}
            </p>
          )}

          {/* Answer Tray */}
          <div
            className={`min-h-[76px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center gap-2 mb-5 ${
              puzzleStatus === 'correct'
                ? 'border-emerald-400 bg-emerald-50'
                : puzzleStatus === 'wrong'
                ? 'border-rose-400 bg-rose-50'
                : 'border-slate-300 bg-slate-50'
            }`}
          >
            {placedBricks.length === 0 ? (
              <span className="text-sm font-bold text-slate-400 mx-auto">
                Tap word bricks below to snap them here...
              </span>
            ) : (
              placedBricks.map((brick) => (
                <button
                  key={brick.uid}
                  type="button"
                  onClick={() => handleRemovePlacedBrick(brick.uid)}
                  className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base px-4 py-2 border-b-4 border-amber-600 shadow-xs cursor-pointer"
                >
                  {formatBrickLabel(brick.word)}
                </button>
              ))
            )}
          </div>

          {/* Brick Bank */}
          <div className="flex flex-wrap items-center gap-2.5 mb-6">
            {puzzleBank.map((brick) => {
              const isUsed = placedBricks.some((b) => b.uid === brick.uid);
              return (
                <button
                  key={brick.uid}
                  type="button"
                  disabled={isUsed || puzzleStatus === 'correct'}
                  onClick={() => handleTapBankBrick(brick)}
                  className={`rounded-xl font-black text-sm sm:text-base px-4 py-2.5 border-b-4 transition ${
                    isUsed
                      ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                      : 'bg-sky-500 hover:bg-sky-400 text-white border-sky-700 shadow-sm cursor-pointer active:translate-y-0.5'
                  }`}
                >
                  {formatBrickLabel(brick.word)}
                </button>
              );
            })}
          </div>

          {puzzleStatus === 'wrong' && (
            <div className="mb-4 rounded-xl bg-rose-100 text-rose-900 font-extrabold text-sm px-4 py-2">
              Almost! Tap a brick in the tray to swap it, or tap Hear Target!
            </div>
          )}

          {puzzleStatus === 'correct' && (
            <div className="mb-4 rounded-xl bg-emerald-100 text-emerald-900 font-extrabold text-sm px-4 py-2">
              ✓ Awesome! &ldquo;{currentPuzzle.fullEn}&rdquo;
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {puzzleStatus !== 'correct' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const targets = currentPuzzle.targetWords || [];
                      // Find first position where placed brick doesn't match target
                      let mismatchAt = 0;
                      while (
                        mismatchAt < placedBricks.length &&
                        mismatchAt < targets.length &&
                        placedBricks[mismatchAt].word.toLowerCase() === targets[mismatchAt].toLowerCase()
                      ) {
                        mismatchAt += 1;
                      }
                      if (mismatchAt >= targets.length) return;
                      const kept = placedBricks.slice(0, mismatchAt);
                      const nextTargetWord = targets[mismatchAt];
                      const nextBrick = puzzleBank.find(
                        (b) =>
                          b.word.toLowerCase() === nextTargetWord.toLowerCase() &&
                          !kept.some((k) => k.uid === b.uid)
                      );
                      if (nextBrick) {
                        playLegoSnap(isMuted);
                        speakPhrase(nextBrick.word);
                        setPlacedBricks([...kept, nextBrick]);
                        setPuzzleStatus('playing');
                      }
                    }}
                    className="rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-extrabold text-xs sm:text-sm px-3.5 py-2.5 cursor-pointer transition"
                  >
                    💡 Hint
                  </button>
                  {placedBricks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        setPlacedBricks([]);
                        setPuzzleStatus('playing');
                      }}
                      className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm px-3.5 py-2.5 cursor-pointer transition"
                    >
                      ↺ Clear
                    </button>
                  )}
                </>
              )}
            </div>
            {puzzleStatus !== 'correct' ? (
              <button
                type="button"
                disabled={placedBricks.length === 0}
                onClick={handleCheckPuzzle}
                className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-base px-7 py-3.5 shadow-md border-b-4 border-indigo-800 transition cursor-pointer"
              >
                Check Sentence (Space) ✓
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextPuzzle}
                className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base px-7 py-3.5 shadow-md border-b-4 border-emerald-800 transition cursor-pointer"
              >
                {puzzleIdx + 1 < puzzles.length
                  ? 'Next Sentence (Space) →'
                  : 'Continue to Speak (Space) →'}
              </button>
            )}
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* STEP 5: SPEAK SPOTLIGHT                                             */}
      {/* =================================================================== */}
      {activeStep === 'speak' && (
        <section className="rounded-3xl border-2 border-emerald-200 bg-white p-5 sm:p-7 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-block rounded-full bg-emerald-100 text-emerald-900 px-3 py-1 text-xs font-black">
                  🗣️ SPEAK SPOTLIGHT
                </span>
                <span className="inline-block rounded-full bg-sky-100 text-sky-900 px-2.5 py-1 text-xs font-black">
                  {Object.values(completedSpeaks).filter(Boolean).length} / {speakTargets.length} Done
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Say these {speakTargets.length} phrases out loud!
              </h2>
            </div>
            <LeoBuddy
              mood="listening"
              size="sm"
              costume={leoCostume}
              isMuted={isMuted}
            />
          </div>

          <div className="space-y-3 mb-6">
            {speakTargets.map((target, idx) => {
              const isDone = Boolean(completedSpeaks[idx]);
              const isListeningNow = speakListeningIdx === idx;
              const fb = speakFeedback[idx];
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isDone
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl select-none" aria-hidden="true">
                      {target.emoji || '🗣️'}
                    </span>
                    <div>
                      <div className="text-base sm:text-lg font-black text-slate-900">
                        {target.en}
                      </div>
                      {showHelper && (target.de || target.tr) && (
                        <div className="text-xs font-bold text-amber-700 mt-0.5">
                          {target.de ? `DE: ${target.de}` : ''}
                          {target.de && target.tr ? ' • ' : ''}
                          {target.tr ? `TR: ${target.tr}` : ''}
                        </div>
                      )}
                      {fb && (
                        <div
                          className={`text-xs font-extrabold mt-1 ${
                            fb.ok ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {fb.text}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakPhrase(target.en)}
                      className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
                    >
                      🔊 Hear It
                    </button>
                    <button
                      type="button"
                      onClick={() => speakPhrase(target.en, undefined, { rate: 0.72 })}
                      className="rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-extrabold text-xs px-2.5 py-2 cursor-pointer"
                      title="Hear slowly"
                    >
                      🐢 Slow
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePracticeSpeak(idx, target)}
                      className={`rounded-xl font-extrabold text-xs px-3 py-2 cursor-pointer ${
                        isListeningNow
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-purple-100 hover:bg-purple-200 text-purple-900'
                      }`}
                    >
                      {isListeningNow ? '🎙️ Listening...' : '🎤 Practice'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkSaidAloud(idx)}
                      className={`rounded-xl font-extrabold text-xs px-3 py-2 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300'
                      }`}
                    >
                      {isDone ? '✓ Done!' : 'I said it aloud!'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleFinishSession}
              className={`rounded-2xl font-black text-lg px-8 py-4 shadow-lg border-b-4 transition cursor-pointer ${
                allSpeaksDone
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-800'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-600'
              }`}
            >
              Finish Day {day.dayNumber}! 🎉
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
