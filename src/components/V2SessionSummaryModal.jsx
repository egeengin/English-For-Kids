import React, { useState, useEffect } from 'react';
import { speakEnglish, stopSpeech, unlockAudio } from '../utils/speech';
import {
  playTap,
  playCartoonSfx,
  playVictoryFanfare,
} from '../utils/soundEffects';
import { launchFireworksShow } from '../utils/fireworks';

function getGoldStarCount(summary) {
  if (!summary) return 3;
  if (typeof summary.starRating === 'number') {
    return Math.max(1, Math.min(3, summary.starRating));
  }
  const acc = Number(summary.accuracy ?? 100);
  if (acc >= 90) return 3;
  if (acc >= 70) return 2;
  return 1;
}

export default function V2SessionSummaryModal({
  isOpen = false,
  summary = null,
  childName = 'Deniz',
  isMuted = false,
  onContinueToPath,
  onReplayDay,
  onOpenPraiseEpisode,
}) {
  const [capsuleOpened, setCapsuleOpened] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      setCapsuleOpened(false);
      return;
    }
    setCapsuleOpened(false);
    playVictoryFanfare(isMuted);
    launchFireworksShow({ grand: Boolean(summary?.unlockedEpisode), isMuted });

    return () => {
      stopSpeech();
    };
  }, [isOpen, summary?.dayNumber, summary?.unlockedEpisode, isMuted]);

  if (!isOpen || !summary) return null;

  const displayName = childName || 'Deniz';
  const goldStars = getGoldStarCount(summary);
  const accuracy = Math.max(0, Math.min(100, Math.round(summary.accuracy ?? 100)));
  const starsEarned = summary.starsEarned ?? 10;
  const petXpGained = summary.petXpGained ?? 10;
  const earnedSticker = summary.earnedSticker || null;
  const unlockedEpisode = summary.unlockedEpisode || null;

  const handleOpenCapsule = () => {
    if (!earnedSticker || capsuleOpened) return;
    unlockAudio();
    setCapsuleOpened(true);
    playCartoonSfx(earnedSticker.sfx || 'pop', isMuted);
    launchFireworksShow({ grand: false, isMuted });
    if (!isMuted && earnedSticker.voiceLineEn) {
      const line = earnedSticker.voiceLineEn.replace(/Deniz/g, displayName);
      speakEnglish(line);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lesson Complete Summary"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-3xl border-4 border-amber-300 bg-white shadow-2xl overflow-hidden my-auto">
        {/* Top Celebration Header */}
        <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 px-6 py-6 text-center text-white">
          <div
            className="text-5xl sm:text-6xl tracking-widest mb-2 select-none"
            aria-label={`${goldStars} out of 3 gold stars`}
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <span
                key={idx}
                className={idx < goldStars ? 'inline-block drop-shadow' : 'opacity-30'}
              >
                ⭐
              </span>
            ))}
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Day {summary.dayNumber} Complete!
          </h2>
          <p className="text-sm sm:text-base font-bold text-emerald-50 mt-1">
            Awesome job, {displayName}! You crushed it today!
          </p>
        </div>

        {/* Stats Row */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
              <div className="text-xs font-black uppercase text-sky-700">
                Accuracy
              </div>
              <div className="text-2xl font-black text-sky-950 mt-0.5">
                {accuracy}%
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
              <div className="text-xs font-black uppercase text-amber-700">
                Stars Earned
              </div>
              <div className="text-2xl font-black text-amber-950 mt-0.5">
                +{starsEarned} ⭐
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
              <div className="text-xs font-black uppercase text-emerald-700">
                Sparky Pet
              </div>
              <div className="text-2xl font-black text-emerald-950 mt-0.5">
                +{petXpGained} XP
              </div>
            </div>
          </div>

          {/* Interactive Mystery Sticker Capsule */}
          {earnedSticker && (
            <div className="rounded-2xl border-2 border-pink-300 bg-gradient-to-br from-pink-50 to-fuchsia-50 p-4 text-center">
              {!capsuleOpened ? (
                <button
                  type="button"
                  onClick={handleOpenCapsule}
                  className="w-full rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-400 hover:to-fuchsia-500 text-white font-black text-base sm:text-lg py-4 px-5 shadow-md border-b-4 border-fuchsia-800 transition cursor-pointer"
                >
                  🎁 Tap to Open Mystery Sticker Capsule!
                </button>
              ) : (
                <div className="space-y-2 py-1">
                  <div className="text-5xl select-none" aria-hidden="true">
                    {earnedSticker.emoji}
                  </div>
                  <div className="text-xs font-black uppercase tracking-wider text-fuchsia-700">
                    New {earnedSticker.rarity || 'Rare'} Sticker Unlocked!
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {earnedSticker.titleEn}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Newly Unlocked Deniz Praise Cartoon Episode */}
          {unlockedEpisode && (
            <div className="rounded-2xl border-2 border-fuchsia-300 bg-fuchsia-50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl select-none" aria-hidden="true">
                  {unlockedEpisode.emoji || '🎬'}
                </span>
                <div className="text-left">
                  <div className="text-xs font-black uppercase text-fuchsia-700">
                    New Cartoon Unlocked!
                  </div>
                  <div className="text-sm sm:text-base font-black text-slate-900">
                    Episode {unlockedEpisode.number}: {unlockedEpisode.titleEn}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  stopSpeech();
                  onOpenPraiseEpisode?.(unlockedEpisode.id);
                }}
                className="shrink-0 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black text-xs sm:text-sm px-4 py-2.5 shadow cursor-pointer"
              >
                🎬 Watch Episode
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                stopSpeech();
                onReplayDay?.(summary.dayNumber);
              }}
              className="w-full sm:w-auto rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm px-5 py-3.5 transition cursor-pointer"
            >
              ↺ Replay Day
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                stopSpeech();
                onContinueToPath?.();
              }}
              className="w-full sm:flex-1 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base sm:text-lg px-6 py-3.5 shadow-lg border-b-4 border-emerald-800 transition cursor-pointer"
            >
              Continue to Path →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
