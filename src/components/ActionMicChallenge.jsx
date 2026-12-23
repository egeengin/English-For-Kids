import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import { playTap, playSuccess, playWrong, playStarSparkle } from '../utils/soundEffects';

function AnimatedActionStage({ round }) {
  const { animation, emoji, bgClass = 'from-sky-100 to-indigo-100' } = round;

  return (
    <div
      className={`relative w-full h-48 sm:h-56 rounded-2xl border-2 border-white shadow-inner bg-gradient-to-br ${bgClass} overflow-hidden flex items-center justify-center`}
      aria-label="Animated action scene"
    >
      {/* Decorative scene props */}
      {(animation === 'dance' || animation === 'sing') && (
        <>
          <span
            className="absolute left-[22%] top-[22%] text-2xl sm:text-3xl animate-action-note-float select-none"
            aria-hidden="true"
          >
            🎵
          </span>
          <span
            className="absolute right-[22%] top-[28%] text-2xl sm:text-3xl animate-action-note-float select-none"
            style={{ animationDelay: '0.6s' }}
            aria-hidden="true"
          >
            🎶
          </span>
          <span
            className="absolute left-[30%] bottom-[22%] text-xl sm:text-2xl animate-action-note-float select-none"
            style={{ animationDelay: '1.1s' }}
            aria-hidden="true"
          >
            ✨
          </span>
          <div className="absolute bottom-4 w-40 h-4 rounded-full bg-fuchsia-400/30 blur-sm" />
        </>
      )}

      {animation === 'jump' && (
        <div className="absolute bottom-6 w-24 h-4 rounded-full bg-slate-900/25 animate-action-shadow-jump" />
      )}

      {animation === 'run' && (
        <>
          <span
            className="absolute left-[20%] top-[45%] text-3xl animate-action-wind select-none opacity-80"
            aria-hidden="true"
          >
            💨
          </span>
          <div className="absolute bottom-5 inset-x-8 h-2 rounded-full bg-slate-900/15" />
        </>
      )}

      {animation === 'swim' && (
        <>
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-blue-500/45 to-cyan-300/20" />
          <div className="absolute bottom-7 inset-x-0 flex justify-around text-2xl sm:text-3xl animate-action-wave opacity-85 select-none" aria-hidden="true">
            <span>🌊</span>
            <span>🌊</span>
            <span>🌊</span>
            <span>🌊</span>
          </div>
        </>
      )}

      {animation === 'sleep' && (
        <>
          <span className="absolute left-6 top-5 text-3xl select-none" aria-hidden="true">
            🌙
          </span>
          <span
            className="absolute right-[28%] top-[28%] text-2xl font-black text-indigo-700 animate-action-zzz select-none"
            aria-hidden="true"
          >
            Z
          </span>
          <span
            className="absolute right-[23%] top-[20%] text-xl font-black text-indigo-600 animate-action-zzz select-none"
            style={{ animationDelay: '0.7s' }}
            aria-hidden="true"
          >
            z
          </span>
          <span
            className="absolute right-[18%] top-[14%] text-lg font-black text-indigo-500 animate-action-zzz select-none"
            style={{ animationDelay: '1.3s' }}
            aria-hidden="true"
          >
            z
          </span>
        </>
      )}

      {animation === 'fly' && (
        <>
          <span className="absolute left-8 top-8 text-3xl opacity-80 animate-action-wave select-none" aria-hidden="true">
            ☁️
          </span>
          <span className="absolute right-8 bottom-8 text-3xl opacity-75 animate-action-wave select-none" aria-hidden="true">
            ☁️
          </span>
        </>
      )}

      {animation === 'read' && (
        <>
          <span className="absolute left-[26%] top-[26%] text-2xl animate-action-note-float select-none" aria-hidden="true">
            ✨
          </span>
          <span
            className="absolute right-[26%] top-[30%] text-xl animate-action-note-float select-none"
            style={{ animationDelay: '0.8s' }}
            aria-hidden="true"
          >
            💡
          </span>
        </>
      )}

      {animation === 'clap' && (
        <>
          <span className="absolute left-[26%] top-[26%] text-2xl animate-action-note-float select-none" aria-hidden="true">
            ✨
          </span>
          <span
            className="absolute right-[26%] top-[26%] text-2xl animate-action-note-float select-none"
            style={{ animationDelay: '0.4s' }}
            aria-hidden="true"
          >
            🎉
          </span>
        </>
      )}

      {animation === 'spin' && (
        <div className="absolute w-32 h-32 rounded-full border-4 border-dashed border-indigo-400/50 animate-action-spin" />
      )}

      {(animation === 'rain' || animation === 'snow') && (
        <div className="absolute bottom-4 inset-x-0 flex justify-around text-2xl animate-action-note-float select-none" style={{ animationDirection: 'reverse' }} aria-hidden="true">
          <span>{animation === 'rain' ? '💧' : '❄️'}</span>
          <span>{animation === 'rain' ? '💧' : '❄️'}</span>
          <span>{animation === 'rain' ? '💧' : '❄️'}</span>
          <span>{animation === 'rain' ? '💧' : '❄️'}</span>
        </div>
      )}

      {/* Main animated character */}
      <span
        className={`relative z-10 text-7xl sm:text-8xl select-none drop-shadow-md ${
          animation === 'dance'
            ? 'animate-action-dance'
            : animation === 'jump'
            ? 'animate-action-jump'
            : animation === 'run'
            ? 'animate-action-run'
            : animation === 'swim'
            ? 'animate-action-swim'
            : animation === 'read'
            ? 'animate-action-read'
            : animation === 'sleep'
            ? 'animate-action-sleep'
            : animation === 'fly'
            ? 'animate-action-fly'
            : animation === 'clap'
            ? 'animate-action-clap'
            : animation === 'spin'
            ? 'animate-action-spin'
            : animation === 'sing'
            ? 'animate-action-sing'
            : animation === 'wind'
            ? 'animate-action-wind'
            : animation === 'sun'
            ? 'animate-action-spin'
            : 'animate-action-wave'
        }`}
        aria-hidden="true"
      >
        {emoji}
      </span>
    </div>
  );
}

export default function ActionMicChallenge({
  challenge,
  childName = 'Deniz',
  isMuted = false,
  showHelper = false,
  onSpeak,
  onRewardEarned,
}) {
  const rounds = challenge?.rounds || [];
  const [roundIdx, setRoundIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [solvedMap, setSolvedMap] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [showTapFallback, setShowTapFallback] = useState(() => !isSpeechRecognitionSupported());
  const listenerRef = useRef(null);

  const currentRound = rounds[roundIdx];
  const isSolved = Boolean(currentRound && solvedMap[currentRound.id]);
  const allSolved = rounds.length > 0 && rounds.every((r) => solvedMap[r.id]);

  // Reset when challenge changes
  useEffect(() => {
    setRoundIdx(0);
    setSolvedMap({});
    setFeedback(null);
    setIsListening(false);
    setShowTapFallback(!isSpeechRecognitionSupported());
    return () => {
      if (listenerRef.current) {
        listenerRef.current.abort();
        listenerRef.current = null;
      }
    };
  }, [challenge?.title]);

  const markRoundCorrect = useCallback(
    (round, viaVoice) => {
      const alreadySolved = Boolean(solvedMap[round.id]);
      setSolvedMap((prev) => ({ ...prev, [round.id]: true }));
      setFeedback({
        ok: true,
        text: viaVoice
          ? `🎉 Awesome! "${round.answerEn}" (+2 stars!)`
          : `🎉 Great job! "${round.answerEn}"`,
      });
      if (alreadySolved) {
        playTap(isMuted);
      } else if (viaVoice) {
        playStarSparkle(isMuted);
        onRewardEarned?.(2);
      } else {
        playSuccess(isMuted);
      }
      onSpeak?.(`Yes! ${round.answerEn}`);
    },
    [isMuted, onRewardEarned, onSpeak, solvedMap]
  );

  const handleListen = async () => {
    if (!currentRound) return;
    if (!isSpeechRecognitionSupported()) {
      setShowTapFallback(true);
      setFeedback({
        ok: false,
        text: 'Microphone is not available here — tap the right answer below!',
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
    setFeedback({ ok: true, text: '🎙️ Listening... say your answer!' });
    setIsListening(true);

    const listener = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript) return;
        setIsListening(false);
        const norm = String(transcript).toLowerCase().replace(/[^a-z\s]/g, ' ');
        const keywords = currentRound.acceptedKeywords || [currentRound.displayAnswer];
        const keywordMatched = keywords.some((kw) => {
          const clean = String(kw).toLowerCase();
          return norm.includes(clean);
        });

        if (keywordMatched) {
          markRoundCorrect(currentRound, true);
          return;
        }

        const evalRes = await evaluateKidPronunciation({
          targetPhrase: currentRound.answerEn,
          transcript,
          childName,
        });
        if (evalRes.isAccepted) {
          markRoundCorrect(currentRound, true);
        } else {
          playWrong(isMuted);
          setFeedback({
            ok: false,
            text: `Heard "${transcript}". Try saying "${currentRound.displayAnswer}"!`,
          });
          setShowTapFallback(true);
        }
      },
      onError: () => {
        setIsListening(false);
        setShowTapFallback(true);
        setFeedback({
          ok: false,
          text: 'Could not hear the mic — try again or tap the answer below!',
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

  const handleGoRound = (nextIdx) => {
    if (listenerRef.current) {
      listenerRef.current.abort();
      listenerRef.current = null;
    }
    setIsListening(false);
    setFeedback(null);
    setRoundIdx(nextIdx);
    const nextRound = rounds[nextIdx];
    if (nextRound) {
      onSpeak?.(nextRound.promptEn);
    }
  };

  if (!currentRound) return null;

  return (
    <section className="rounded-3xl border-2 border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 via-white to-sky-50 p-4 sm:p-6 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <span className="inline-block rounded-full bg-fuchsia-100 text-fuchsia-900 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider mb-1">
            🎮 Interactive Mic Challenge
          </span>
          <h3 className="text-lg sm:text-xl font-black text-slate-900">
            {challenge.title}
          </h3>
          <p className="text-xs font-bold text-slate-600">{challenge.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap(isMuted);
            onSpeak?.(currentRound.promptEn);
          }}
          className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs sm:text-sm px-3.5 py-2 cursor-pointer"
        >
          🔊 Ask &ldquo;{currentRound.promptEn}&rdquo;
        </button>
      </div>

      {/* Round dots */}
      <div className="flex items-center gap-1.5 mb-3">
        {rounds.map((r, idx) => {
          const done = Boolean(solvedMap[r.id]);
          const active = idx === roundIdx;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => handleGoRound(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                active
                  ? 'w-8 bg-fuchsia-600'
                  : done
                  ? 'w-4 bg-emerald-500'
                  : 'w-4 bg-slate-200 hover:bg-slate-300'
              }`}
              aria-label={`Round ${idx + 1}`}
            />
          );
        })}
        <span className="ml-auto text-xs font-black text-slate-500">
          {Object.keys(solvedMap).length} / {rounds.length}
        </span>
      </div>

      <AnimatedActionStage round={currentRound} />

      <div className="mt-4 text-center">
        <div className="text-lg sm:text-xl font-black text-slate-900">
          &ldquo;{currentRound.promptEn}&rdquo;
        </div>
        {showHelper && (currentRound.hintDe || currentRound.hintTr) && (
          <div className="text-xs font-bold text-amber-700 mt-1">
            {currentRound.hintDe ? `DE: ${currentRound.hintDe}` : ''}
            {currentRound.hintDe && currentRound.hintTr ? ' • ' : ''}
            {currentRound.hintTr ? `TR: ${currentRound.hintTr}` : ''}
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-2xl px-4 py-2 text-center text-sm font-extrabold ${
            feedback.ok
              ? 'bg-emerald-100 text-emerald-900'
              : 'bg-amber-100 text-amber-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleListen}
          className={`rounded-2xl font-black text-sm sm:text-base px-6 py-3 shadow-md border-b-4 transition cursor-pointer ${
            isListening
              ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
              : 'bg-fuchsia-600 hover:bg-fuchsia-500 border-fuchsia-800 text-white'
          }`}
        >
          {isListening ? '🎙️ Listening...' : '🎤 Say It in the Mic!'}
        </button>

        {!isSolved && (
          <button
            type="button"
            onClick={() => setShowTapFallback((v) => !v)}
            className="rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm px-4 py-3 cursor-pointer"
          >
            {showTapFallback ? 'Hide Choices' : 'Show Choices'}
          </button>
        )}

        {roundIdx + 1 < rounds.length ? (
          <button
            type="button"
            onClick={() => handleGoRound(roundIdx + 1)}
            className={`rounded-2xl font-black text-sm px-5 py-3 border-b-4 transition cursor-pointer ${
              isSolved
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-800 text-white'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            Next Action →
          </button>
        ) : (
          allSolved && (
            <span className="rounded-2xl bg-emerald-100 text-emerald-900 font-black text-sm px-4 py-3">
              🏆 All Actions Done!
            </span>
          )
        )}
      </div>

      {/* Friendly tap fallback when mic is unavailable or after a retry */}
      {showTapFallback && !isSolved && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {rounds.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                if (opt.id === currentRound.id) {
                  markRoundCorrect(currentRound, false);
                } else {
                  playWrong(isMuted);
                  setFeedback({
                    ok: false,
                    text: `Not "${opt.displayAnswer}" — look closely at the animation and try again!`,
                  });
                }
              }}
              className="rounded-xl bg-white hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-300 text-slate-800 font-extrabold text-xs sm:text-sm px-3.5 py-2 cursor-pointer transition"
            >
              {opt.displayAnswer}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
