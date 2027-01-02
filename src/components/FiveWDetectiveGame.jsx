import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  Sparkles,
  Languages,
  Send,
  BookOpen,
} from 'lucide-react';
import {
  FIVE_W_WORDS,
  FIVE_W_SCENARIOS,
  FIVE_W_BUILDER_SCENES,
  getFiveWInfo,
  normalizeQuestionChoice,
  buildWrongWCoachMessage,
} from '../data/interactiveLabsData';
import { speakEnglish, stopSpeech, unlockAudio } from '../utils/speech';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import {
  playTap,
  playSuccess,
  playGentleWobble,
  playStarSparkle,
  playVictoryFanfare,
} from '../utils/soundEffects';
import { saveGameProgress } from '../utils/arcadeProgress';
import { recordMasteredWord, recordMissedWord } from '../utils/reviewTracker';

const GAME_ID = 'detective_5w';

export default function FiveWDetectiveGame({
  childName = 'Deniz',
  isMuted = false,
  showHelper: initialShowHelper = false,
  isEmbedded = false,
  isRefresher = false,
  scope = 'full', // 'core' | 'full'
  badgeLabel = '',
  titleOverride = '',
  introOverride = '',
  onRewardEarned,
}) {
  const [activeScope, setActiveScope] = useState(scope === 'core' ? 'core' : 'full');
  const [mode, setMode] = useState('quiz'); // 'quiz' | 'builder'
  const [helperOverride, setHelperOverride] = useState(null);
  const showHelper = helperOverride ?? initialShowHelper;
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  const scenarios = useMemo(
    () => (activeScope === 'core' ? FIVE_W_SCENARIOS.filter((s) => s.isCore) : FIVE_W_SCENARIOS),
    [activeScope]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [wrongW, setWrongW] = useState('');
  const [coachMsg, setCoachMsg] = useState(null);
  const [streak, setStreak] = useState(0);

  // Solved map & reward dedupe
  const [solvedMap, setSolvedMap] = useState({});
  const [rewardedKeys, setRewardedKeys] = useState({});

  // Optional spell/write check after picking right W-word
  const [writeInput, setWriteInput] = useState('');
  const [writeFeedback, setWriteFeedback] = useState(null);

  // Speak check
  const [isListening, setIsListening] = useState(false);
  const [speakDone, setSpeakDone] = useState(false);
  const [speakFeedback, setSpeakFeedback] = useState(null);

  // Builder mode state
  const [builderW, setBuilderW] = useState('Who');

  const listenerRef = useRef(null);
  const wrongTimerRef = useRef(null);

  const currentScenario = scenarios[roundIdx % scenarios.length] || scenarios[0];
  const solvedCount = scenarios.filter((s) => solvedMap[s.id]).length;
  const activeBuilderScene =
    FIVE_W_BUILDER_SCENES.find((b) => b.w === builderW) || FIVE_W_BUILDER_SCENES[0];

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      if (listenerRef.current) {
        listenerRef.current.abort();
        listenerRef.current = null;
      }
      stopSpeech();
    };
  }, []);

  const speak = useCallback(
    (text, opts = {}) => {
      if (isMuted || !text) return;
      unlockAudio();
      speakEnglish(text, undefined, opts);
    },
    [isMuted]
  );

  const resetRoundExtras = useCallback(() => {
    if (listenerRef.current) {
      listenerRef.current.abort();
      listenerRef.current = null;
    }
    setIsListening(false);
    setIsSolved(false);
    setWrongW('');
    setCoachMsg(null);
    setWriteInput('');
    setWriteFeedback(null);
    setSpeakDone(false);
    setSpeakFeedback(null);
  }, []);

  const grantOnce = useCallback(
    (key, stars = 2, bricks = 1) => {
      if (rewardedKeys[key]) return;
      setRewardedKeys((prev) => ({ ...prev, [key]: true }));
      onRewardEarned?.({
        stars,
        bricks,
        gameName: '5W Question Detective',
      });
    },
    [onRewardEarned, rewardedKeys]
  );

  const handlePickOption = (choice) => {
    if (!currentScenario || isSolved) return;
    unlockAudio();
    const isCorrect =
      normalizeQuestionChoice(choice) === normalizeQuestionChoice(currentScenario.correctW);

    if (isCorrect) {
      setIsSolved(true);
      setWrongW('');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const nextSolved = { ...solvedMap, [currentScenario.id]: true };
      setSolvedMap(nextSolved);

      const info = getFiveWInfo(currentScenario.correctW);
      setCoachMsg({
        ok: true,
        text: `🎉 Detective Win! "${currentScenario.correctW}" asks for ${info?.ruleEn || 'this clue'}! Full question: "${currentScenario.fullQuestionEn}"`,
      });
      playStarSparkle(isMuted);
      grantOnce(`pick:${currentScenario.id}`, 2, 1);
      recordMasteredWord(currentScenario.correctW.toLowerCase(), info?.emoji || '❓', info?.ruleTr || '', {
        phraseEn: currentScenario.fullQuestionEn,
      });
      if (!isEmbedded) {
        const doneCount = scenarios.filter((s) => nextSolved[s.id]).length;
        saveGameProgress(GAME_ID, doneCount, scenarios.length, 'Cases');
      }
      if (nextStreak % 5 === 0) {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      }
      speak(currentScenario.fullQuestionEn);
    } else {
      setWrongW(choice);
      setStreak(0);
      playGentleWobble(isMuted);
      const msg = buildWrongWCoachMessage(choice, currentScenario.correctW);
      setCoachMsg({ ok: false, text: msg });
      const info = getFiveWInfo(currentScenario.correctW);
      recordMissedWord(currentScenario.correctW.toLowerCase(), info?.emoji || '❓', info?.ruleTr || '', {
        phraseEn: currentScenario.fullQuestionEn,
      });
      speak(`Good try! ${msg}`);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => setWrongW(''), 700);
    }
  };

  const handleCheckWrite = (e) => {
    e?.preventDefault?.();
    if (!currentScenario) return;
    unlockAudio();
    const typed = normalizeQuestionChoice(writeInput);
    const target = normalizeQuestionChoice(currentScenario.correctW);
    if (!typed) {
      setWriteFeedback({ ok: false, text: `Type "${currentScenario.correctW}" in the box!` });
      return;
    }
    if (typed === target) {
      playSuccess(isMuted);
      setWriteFeedback({
        ok: true,
        text: `✨ Great spelling! "${currentScenario.fullQuestionEn}"`,
      });
      grantOnce(`write:${currentScenario.id}`, 1, 1);
      speak(currentScenario.fullQuestionEn);
    } else {
      playGentleWobble(isMuted);
      setWriteFeedback({
        ok: false,
        text: `Almost! Spell "${currentScenario.correctW}" carefully!`,
      });
    }
  };

  const handleStartSpeak = () => {
    if (!currentScenario) return;
    if (!isSpeechRecognitionSupported()) {
      setSpeakFeedback({
        ok: false,
        text: 'Mic is not available in this browser — read the question aloud and tap "I asked it aloud! ✓"',
      });
      return;
    }
    if (isListening && listenerRef.current) {
      listenerRef.current.stop();
      setIsListening(false);
      return;
    }
    if (listenerRef.current) listenerRef.current.abort();

    playTap(isMuted);
    setIsListening(true);
    setSpeakFeedback({ ok: true, text: `🎙️ Ask: "${currentScenario.fullQuestionEn}"` });

    const listener = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript) return;
        setIsListening(false);
        const norm = String(transcript).toLowerCase().replace(/[^a-z\s]/g, ' ');
        const targetW = currentScenario.correctW.toLowerCase();
        const hasW = new RegExp(`\\b${targetW}\\b`, 'i').test(norm);

        if (hasW) {
          const evalRes = await evaluateKidPronunciation({
            targetPhrase: currentScenario.fullQuestionEn,
            transcript,
            childName,
          });
          setSpeakDone(true);
          playStarSparkle(isMuted);
          setSpeakFeedback({
            ok: true,
            text: evalRes.isAccepted
              ? `🎉 Amazing question! "${currentScenario.fullQuestionEn}" (+2 stars!)`
              : `🎉 Great "${currentScenario.correctW}"! Question: "${currentScenario.fullQuestionEn}"`,
          });
          grantOnce(`speak:${currentScenario.id}`, 2, 1);
        } else {
          playGentleWobble(isMuted);
          setSpeakFeedback({
            ok: false,
            text: `Heard "${transcript}". Start with "${currentScenario.correctW}"!`,
          });
        }
      },
      onError: () => {
        setIsListening(false);
        setSpeakFeedback({
          ok: false,
          text: 'Could not hear the mic — try again or tap "I asked it aloud! ✓"',
        });
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (listener) {
      listenerRef.current = listener;
      listener.start();
    }
  };

  const handleManualSpoken = () => {
    if (!currentScenario) return;
    unlockAudio();
    setSpeakDone(true);
    playSuccess(isMuted);
    setSpeakFeedback({
      ok: true,
      text: `Awesome detective voice! "${currentScenario.fullQuestionEn}"`,
    });
  };

  const handleNextRound = () => {
    playTap(isMuted);
    const nextIdx = roundIdx + 1;
    if (nextIdx >= scenarios.length) {
      playVictoryFanfare(isMuted);
      confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
    }
    setRoundIdx(nextIdx % scenarios.length);
    resetRoundExtras();
    const nextSc = scenarios[nextIdx % scenarios.length];
    if (nextSc) speak(nextSc.answerPreviewEn);
  };

  return (
    <section
      className={`w-full ${
        isEmbedded
          ? 'rounded-3xl border-3 border-indigo-300 bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50 p-4 sm:p-5 shadow-md'
          : 'max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4'
      }`}
    >
      {/* Header */}
      <div className="rounded-3xl bg-white/95 border-2 border-indigo-200 p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wide ${
                  isRefresher
                    ? 'bg-amber-200 text-amber-950 border border-amber-400'
                    : 'bg-indigo-100 text-indigo-900 border border-indigo-300'
                }`}
              >
                {isRefresher ? '🔁 ' : '🕵️ '}
                {badgeLabel || (isRefresher ? 'Quick Refresher' : '5W Lab')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-black">
                Solved: {solvedCount}/{scenarios.length}
              </span>
              {streak >= 2 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900 border border-orange-300 text-[11px] font-black">
                  🔥 {streak} Streak!
                </span>
              )}
            </div>
            <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight">
              🕵️ {titleOverride || '5W Question Detective'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
              {introOverride ||
                'Read the clue, pick Who / Where / When / What / Why / Whose, then write & ask the question!'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setShowCheatSheet((v) => !v);
              }}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1 cursor-pointer transition ${
                showCheatSheet
                  ? 'bg-amber-400 text-slate-950 border-amber-600'
                  : 'bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>5W Guide</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setHelperOverride(!showHelper);
              }}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1 cursor-pointer transition ${
                showHelper
                  ? 'bg-indigo-600 text-white border-indigo-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>TR / DE</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setMode((m) => (m === 'quiz' ? 'builder' : 'quiz'));
              }}
              className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 border-2 border-purple-300 text-purple-950 text-xs font-black cursor-pointer transition"
            >
              {mode === 'quiz' ? '🧩 Question Studio' : '🕵️ Detective Cases'}
            </button>
            {!isEmbedded && (
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setActiveScope((s) => (s === 'core' ? 'full' : 'core'));
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-950 text-xs font-black cursor-pointer transition"
              >
                {activeScope === 'core' ? '8 Core' : 'All 14 Cases'}
              </button>
            )}
          </div>
        </div>

        {/* Optional 5W Cheat Sheet */}
        {showCheatSheet && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
            {FIVE_W_WORDS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  speak(`${w.id}! Ask about a ${w.ruleEn}.`);
                }}
                className={`rounded-2xl border-2 p-2 text-left cursor-pointer hover:brightness-95 transition ${w.softClass}`}
              >
                <div className="font-display font-black text-sm flex items-center gap-1">
                  <span>{w.emoji}</span>
                  <span>{w.label}</span>
                </div>
                <div className="text-[11px] font-bold opacity-90">{w.ruleEn}</div>
                {showHelper && (
                  <div className="text-[10px] font-bold mt-0.5 opacity-80">
                    {w.ruleTr}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MODE 1: DETECTIVE QUIZ CASES */}
      {mode === 'quiz' && currentScenario && (
        <div className="mt-3 rounded-3xl border-3 border-amber-200 bg-white p-4 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-700">
              Case {(roundIdx % scenarios.length) + 1} of {scenarios.length}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black">
              Clue Type: {currentScenario.clueLabel}
            </span>
          </div>

          {/* Clue Visual & Answer Card */}
          <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-indigo-50 border-2 border-sky-200 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white border-3 border-amber-300 shadow-sm flex items-center justify-center text-5xl sm:text-6xl flex-shrink-0 select-none">
              {currentScenario.emoji}
            </div>
            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500">
                {currentScenario.promptGoalEn}
              </div>
              <div className="inline-block rounded-2xl bg-emerald-100 border-2 border-emerald-400 px-4 py-1.5 font-display font-black text-lg sm:text-xl text-emerald-950">
                Answer Clue: &ldquo;{currentScenario.answerPreviewEn}&rdquo;
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600">
                {currentScenario.situationEn}
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => speak(currentScenario.answerPreviewEn)}
                  className="px-3 py-1 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Hear Clue</span>
                </button>
                <button
                  type="button"
                  onClick={() => speak(currentScenario.answerPreviewEn, { rate: 0.72 })}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border border-slate-300 cursor-pointer"
                >
                  🐢 Slow
                </button>
              </div>
            </div>
          </div>

          {/* Question Frame */}
          <div className="text-center rounded-2xl bg-slate-900 text-white px-4 py-3.5 shadow-inner">
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 mb-1">
              Build the Question:
            </div>
            <div className="font-display font-black text-xl sm:text-2xl tracking-tight">
              {isSolved ? (
                <>
                  <span className="inline-block px-3 py-0.5 mr-1.5 rounded-xl bg-emerald-400 text-slate-950">
                    {currentScenario.correctW}
                  </span>
                  {currentScenario.questionBlankEn.replace(/^___\s*/, '')}
                </>
              ) : (
                <>
                  <span className="inline-block min-w-[82px] px-3 py-0.5 mr-1.5 rounded-xl bg-amber-300 text-slate-950 animate-pulse">
                    ???
                  </span>
                  {currentScenario.questionBlankEn.replace(/^___\s*/, '')}
                </>
              )}
            </div>
          </div>

          {/* 4 Tactile W-Word Choice Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {currentScenario.options.map((opt) => {
              const info = getFiveWInfo(opt);
              const isRightPicked = isSolved && opt === currentScenario.correctW;
              const isWrongPicked = wrongW === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handlePickOption(opt)}
                  disabled={isSolved}
                  className={`rounded-2xl border-b-4 px-4 py-3.5 font-display font-black text-lg transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    isRightPicked
                      ? 'bg-emerald-500 text-white border-emerald-700 scale-[1.03] shadow-md'
                      : isWrongPicked
                      ? 'bg-rose-500 text-white border-rose-700'
                      : isSolved
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                      : info?.colorClass || 'bg-indigo-500 text-white border-indigo-700'
                  }`}
                >
                  <span className="text-2xl leading-none">{info?.emoji || '❓'}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Coaching Banner */}
          {coachMsg && (
            <div
              className={`rounded-2xl px-4 py-3 border-2 text-sm font-extrabold space-y-1 ${
                coachMsg.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div>{coachMsg.text}</div>
              {showHelper && (
                <div className="text-xs font-bold opacity-85">
                  🇹🇷 {currentScenario.hintTr} &nbsp;•&nbsp; 🇩🇪 {currentScenario.hintDe}
                </div>
              )}
            </div>
          )}

          {/* After solving: optional Write + Speak the Question */}
          {isSolved && (
            <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/70 p-4 space-y-3">
              {/* Quick Spelling Write */}
              <form onSubmit={handleCheckWrite} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center rounded-2xl border-2 border-purple-300 bg-white px-3 py-2 gap-2">
                  <span className="text-xs font-black text-purple-700 whitespace-nowrap">
                    Write it:
                  </span>
                  <input
                    type="text"
                    value={writeInput}
                    onChange={(e) => {
                      setWriteInput(e.target.value);
                      if (writeFeedback) setWriteFeedback(null);
                    }}
                    placeholder={`Type ${currentScenario.correctW}...`}
                    className="flex-1 min-w-0 bg-transparent text-sm sm:text-base font-black text-slate-900 outline-none placeholder:text-slate-400"
                    autoComplete="off"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs sm:text-sm border-b-4 border-purple-800 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Check Spelling</span>
                </button>
              </form>
              {writeFeedback && (
                <div
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-xl ${
                    writeFeedback.ok
                      ? 'bg-emerald-100 text-emerald-950'
                      : 'bg-amber-100 text-amber-950'
                  }`}
                >
                  {writeFeedback.text}
                </div>
              )}

              {/* Speak + Next */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speak(currentScenario.fullQuestionEn)}
                  className="px-3.5 py-2 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-300 text-sky-900 font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Question</span>
                </button>
                <button
                  type="button"
                  onClick={handleStartSpeak}
                  className={`px-4 py-2 rounded-2xl font-black text-xs sm:text-sm border-b-4 flex items-center gap-1.5 cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-800'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isListening ? 'Listening... Stop' : 'Ask Question!'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleManualSpoken}
                  className={`px-3 py-2 rounded-2xl font-black text-xs border-2 flex items-center gap-1 cursor-pointer ${
                    speakDone
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-emerald-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>I asked it aloud!</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="ml-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm border-b-4 border-emerald-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {roundIdx + 1 >= scenarios.length ? 'Play Again!' : 'Next Case →'}
                  </span>
                </button>
              </div>
              {speakFeedback && (
                <div
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-xl ${
                    speakFeedback.ok
                      ? 'bg-indigo-100 text-indigo-950'
                      : 'bg-amber-100 text-amber-950'
                  }`}
                >
                  {speakFeedback.text}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: INTERACTIVE QUESTION STUDIO (Builder) */}
      {mode === 'builder' && (
        <div className="mt-3 rounded-3xl border-3 border-purple-200 bg-white p-4 sm:p-6 shadow-md space-y-4">
          <div className="text-center space-y-1">
            <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
              🧩 Tap any 5W word to ask the Tiger Story!
            </h3>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Watch how each question word changes what we ask and what answer we get!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {FIVE_W_WORDS.map((w) => {
              const active = builderW === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    setBuilderW(w.id);
                    const sc = FIVE_W_BUILDER_SCENES.find((b) => b.w === w.id);
                    if (sc) speak(`${sc.questionEn} ... ${sc.answerEn}`);
                  }}
                  className={`rounded-2xl border-b-4 py-3 px-2 font-display font-black text-base transition cursor-pointer flex flex-col items-center gap-0.5 ${
                    active
                      ? `${w.colorClass} scale-[1.04] shadow-md`
                      : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span className="text-2xl">{w.emoji}</span>
                  <span>{w.label}</span>
                  <span className="text-[10px] font-bold opacity-90">{w.ruleEn}</span>
                </button>
              );
            })}
          </div>

          {activeBuilderScene && (
            <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-sky-50 border-2 border-amber-300 p-5 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-24 h-24 rounded-3xl bg-white border-3 border-orange-300 flex items-center justify-center text-5xl shadow-sm">
                {activeBuilderScene.emoji}
              </div>
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div className="font-display font-black text-xl text-indigo-950">
                  ❓ {activeBuilderScene.questionEn}
                </div>
                <div className="inline-block rounded-2xl bg-emerald-100 border-2 border-emerald-400 px-4 py-1.5 font-display font-black text-base sm:text-lg text-emerald-950">
                  💡 {activeBuilderScene.answerEn}
                </div>
                {showHelper && (() => {
                  const info = getFiveWInfo(activeBuilderScene.w);
                  return info ? (
                    <div className="text-xs font-bold text-indigo-800">
                      🇹🇷 {info.ruleTr} &nbsp;•&nbsp; 🇩🇪 {info.ruleDe}
                    </div>
                  ) : null;
                })()}
                <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      speak(`${activeBuilderScene.questionEn} ${activeBuilderScene.answerEn}`)
                    }
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Play Q&amp;A</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
