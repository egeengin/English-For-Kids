import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, X, Sparkles } from 'lucide-react';
import { speakEnglish, unlockAudio } from '../utils/speech';
import { playCartoonSfx } from '../utils/soundEffects';

const ANIMATION_CLASS_BY_KEY = {
  'peek-right': 'animate-silly-peek-right',
  'bounce-drop': 'animate-silly-bounce-drop',
  'zoom-across': 'animate-silly-zoom-across',
  'disco-spin': 'animate-silly-disco-spin',
  'crab-scuttle': 'animate-silly-crab-scuttle',
  'dragon-sneeze': 'animate-silly-dragon-sneeze',
  'ufo-zoom': 'animate-silly-ufo-zoom',
};

export default function SillyPopInOverlay({
  guest = null,
  isQuizSurprise = false,
  isMuted = false,
  onClose,
}) {
  const [replaySeq, setReplaySeq] = useState(0);
  const autoCloseTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const triggerGagShow = (targetGuest, muted) => {
    if (!targetGuest) return;
    playCartoonSfx(targetGuest.sfx || 'pop', muted);
    try {
      confetti({
        particleCount: 28,
        spread: 60,
        origin: { x: 0.85, y: 0.78 },
      });
    } catch {
      // Ignore confetti failures in headless test environments
    }

    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    if (!muted && targetGuest.line) {
      // Brief 180ms pause so the cartoon SFX pops right before the character speaks
      speakTimerRef.current = setTimeout(() => {
        speakEnglish(targetGuest.line);
      }, 180);
    }
  };

  useEffect(() => {
    if (!guest) return undefined;

    if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);

    triggerGagShow(guest, isMuted);

    autoCloseTimerRef.current = setTimeout(() => {
      if (onCloseRef.current) onCloseRef.current();
    }, 7500);

    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    };
  }, [guest, isMuted, replaySeq]);

  useEffect(() => {
    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    };
  }, []);

  if (!guest) return null;

  const animClass = ANIMATION_CLASS_BY_KEY[guest.animation] || 'animate-silly-peek-right';
  const accentClass = guest.accentClass || 'from-amber-100 via-yellow-50 to-orange-100 border-amber-400';
  const gagProps = Array.isArray(guest.gagProps) ? guest.gagProps : ['✨', '🎉', '⭐'];

  const handleReplay = () => {
    unlockAudio();
    setReplaySeq((n) => n + 1);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-50 pointer-events-none max-w-xs sm:max-w-sm w-[calc(100vw-1.5rem)]"
    >
      <div
        key={`${guest.id}-${replaySeq}`}
        className={`pointer-events-auto rounded-3xl bg-gradient-to-br ${accentClass} border-4 shadow-2xl p-4 space-y-2.5 ${animClass}`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 font-display font-black text-[11px] tracking-wide uppercase shadow-sm">
            <Sparkles className="w-3 h-3" />
            <span>{isQuizSurprise ? 'Surprise Guest!' : 'Silly Island!'}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close surprise"
            className="w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-700 border border-slate-300 flex items-center justify-center shadow-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Character + Gag Props + Speech Bubble */}
        <div className="flex items-start gap-3">
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-white/90 border-2 border-white shadow-md flex items-center justify-center text-5xl leading-none animate-silly-jiggle">
              {guest.emoji}
            </div>
            <div className="flex items-center justify-center gap-1 mt-1">
              {gagProps.map((propEmoji, idx) => (
                <span
                  key={`${guest.id}-prop-${idx}`}
                  style={{ animationDelay: `${idx * 90}ms` }}
                  className="text-base leading-none animate-silly-prop-burst inline-block"
                >
                  {propEmoji}
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="font-display font-black text-sm sm:text-base text-slate-900 truncate">
              {guest.name}
            </div>
            <div className="rounded-2xl bg-white/95 border-2 border-slate-200 px-3 py-2 text-xs sm:text-sm font-display font-black text-slate-900 leading-snug shadow-sm">
              “{guest.line}”
            </div>
            {guest.actionCaption && (
              <div className="text-[11px] font-bold text-slate-700">
                🎭 {guest.actionCaption}
              </div>
            )}
          </div>
        </div>

        {/* Replay Gag Action */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReplay}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-display font-black text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Tap to Giggle!</span>
          </button>
        </div>
      </div>
    </div>
  );
}
