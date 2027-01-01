import React, { useEffect, useState } from 'react';
import {
  V2_UNITS,
  V2_SEASONS,
  V2_TOTAL_DAYS,
  V2_CURRICULUM_DAYS,
  clampV2DayNumber,
  getV2DayByNumber,
  getCumulativeVocabularySet,
} from '../data/v2CurriculumData';
import { V2_STICKERS, V2_PRAISE_EPISODES } from '../data/v2RewardsData';
import { stopSpeech } from '../utils/speech';
import { playTap } from '../utils/soundEffects';
import StickerSceneBanner from './StickerSceneBanner';
import LeoBuddy from './LeoBuddy';

const STEP_META = [
  { key: 'warmup', label: 'Warm-Up' },
  { key: 'watch', label: 'Watch' },
  { key: 'check', label: 'Check' },
  { key: 'build', label: 'Build' },
  { key: 'speak', label: 'Speak' },
];

// Gentle horizontal offsets for a winding stepping-stone path
const WINDING_OFFSETS = [
  'translate-x-0',
  'sm:translate-x-8 translate-x-4',
  'sm:translate-x-12 translate-x-6',
  'sm:translate-x-6 translate-x-3',
  'sm:-translate-x-6 -translate-x-3',
  'sm:-translate-x-10 -translate-x-5',
];

function getNodeStarRating(entry) {
  if (!entry) return 0;
  if (typeof entry.accuracy === 'number') {
    if (entry.accuracy >= 90) return 3;
    if (entry.accuracy >= 70) return 2;
    return 1;
  }
  const s = Number(entry.stars) || 0;
  return Math.max(1, Math.min(3, s));
}

export default function V2JourneyHub({
  childName = 'Deniz',
  v2Journey = {},
  availableStars = 0,
  streak = 0,
  dueReviewCount = 0,
  leoCostume = 'cap',
  isMuted = false,
  onStartDay,
  onDismissWelcome,
  onMoveSticker,
  onOpenStarShop,
  onOpenStickerBook,
  onOpenPraiseCinema,
  onOpenWalkieTalkie,
}) {
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const displayName = childName || 'Deniz';
  const currentDayNumber = clampV2DayNumber(v2Journey?.currentDayNumber);
  const completedDays = v2Journey?.completedDays || {};
  const daySteps = v2Journey?.daySteps || {};
  const currentDaySteps = daySteps[currentDayNumber] || {};
  const hasStartedToday = STEP_META.some((s) => Boolean(currentDaySteps[s.key]));

  const currentDay =
    getV2DayByNumber(currentDayNumber) || V2_CURRICULUM_DAYS[0];
  const currentUnit =
    V2_UNITS.find((u) => u.number === currentDay?.unitNumber) || V2_UNITS[0];
  const currentSeasonNumber = currentUnit?.season || 1;
  const [selectedSeason, setSelectedSeason] = useState(currentSeasonNumber);

  useEffect(() => {
    setSelectedSeason(currentSeasonNumber);
  }, [currentSeasonNumber]);

  const visibleUnits = V2_UNITS.filter((u) => (u.season || 1) === selectedSeason);
  const cumulativeWordCount = getCumulativeVocabularySet(currentDayNumber).size;

  const stickerByDropDay = new Map(
    V2_STICKERS.filter((s) => s.dropDay != null).map((s) => [s.dropDay, s])
  );
  const episodeByUnlockDay = new Map(
    V2_PRAISE_EPISODES.filter((ep) => ep.unlockDay != null).map((ep) => [
      ep.unlockDay,
      ep,
    ])
  );

  const handleStartCurrent = () => {
    playTap(isMuted);
    stopSpeech();
    onStartDay?.(currentDayNumber);
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 pb-16">
      {/* 1. Optional 1-Time Dismissible V2 Welcome Banner */}
      {!v2Journey?.welcomeSeen && (
        <div
          role="region"
          aria-label="Welcome to English 2.0"
          className="mb-5 rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 p-4 sm:p-5 shadow-md"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="text-3xl sm:text-4xl select-none" aria-hidden="true">
                🚀
              </span>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-emerald-950">
                  Welcome to English 2.0, {displayName}!
                </h2>
                <p className="text-sm font-semibold text-emerald-900/90 mt-1">
                  Your Unit 1 foundations and{' '}
                  <span className="font-black text-amber-700">
                    ⭐ {availableStars} Stars
                  </span>{' '}
                  are safely saved. Follow the single golden path one day at a time!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onDismissWelcome?.();
              }}
              className="shrink-0 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-sm px-4 py-2.5 shadow transition cursor-pointer"
            >
              Awesome, Let&apos;s Go! ✓
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Sticker Scene Banner */}
      <StickerSceneBanner
        v2Journey={v2Journey}
        availableStars={availableStars}
        childName={displayName}
        isMuted={isMuted}
        onMoveSticker={onMoveSticker}
        onOpenStarShop={onOpenStarShop}
        onOpenStickerBook={onOpenStickerBook}
        onOpenPraiseCinema={onOpenPraiseCinema}
      />

      {/* 3. Today's Mission Hero Card */}
      <section
        aria-label="Today's Mission"
        className="rounded-3xl border-2 border-emerald-300 bg-white shadow-xl p-5 sm:p-6 mb-8 relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex-1 w-full">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 px-3 py-1 text-xs font-black">
                {currentUnit.emoji} Unit {currentUnit.number} • Day {currentDay.dayNumber}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 border border-sky-200 text-sky-900 px-3 py-1 text-xs font-extrabold">
                📚 {cumulativeWordCount} Words Unlocked
              </span>
              {streak > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 px-3 py-1 text-xs font-extrabold">
                  🔥 {streak} Day Streak
                </span>
              )}
              {dueReviewCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 border border-purple-200 text-purple-900 px-3 py-1 text-xs font-extrabold">
                  🧠 {dueReviewCount} Warm-Up Ready
                </span>
              )}
            </div>

            {/* Topic Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <span aria-hidden="true">{currentDay.emoji}</span>
              <span>{currentDay.titleEn}</span>
            </h1>

            {/* 5-Step Progress Dots */}
            <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Lesson steps">
              {STEP_META.map((step, idx) => {
                const done = Boolean(currentDaySteps[step.key]);
                return (
                  <React.Fragment key={step.key}>
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-extrabold border ${
                        done
                          ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span>{done ? '✓' : idx + 1}</span>
                      <span>{step.label}</span>
                    </div>
                    {idx < STEP_META.length - 1 && (
                      <span className="text-slate-300 font-black text-xs" aria-hidden="true">
                        →
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Primary CTA + Optional Walkie-Talkie */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartCurrent}
                className="w-full sm:w-auto rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-black text-lg sm:text-xl px-8 py-4 shadow-lg shadow-emerald-600/25 border-b-4 border-emerald-800 transition cursor-pointer"
              >
                {hasStartedToday
                  ? `Continue Day ${currentDayNumber} →`
                  : `Start Day ${currentDayNumber} →`}
              </button>

              {onOpenWalkieTalkie && (
                <button
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    onOpenWalkieTalkie();
                  }}
                  className="rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-2 border-indigo-200 font-extrabold text-sm px-4 py-3.5 transition cursor-pointer"
                >
                  📻 Walkie-Talkie
                </button>
              )}
            </div>
          </div>

          {/* Leo Companion */}
          <div className="shrink-0">
            <LeoBuddy
              mood="waving"
              size="lg"
              costume={leoCostume}
              isMuted={isMuted}
              speechBubble={`Ready for Day ${currentDayNumber}, ${displayName}?`}
            />
          </div>
        </div>
      </section>

      {/* 4. Single Winding Multi-Season Stepping-Stone Path (Days 1..V2_TOTAL_DAYS) */}
      <section aria-label={`${V2_TOTAL_DAYS}-Day Learning Path`} className="space-y-6">
        {/* Season 1 / Season 2 Switcher */}
        <div
          role="tablist"
          aria-label="Choose Season"
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
          {V2_SEASONS.map((seasonObj) => {
            const seasonUnits = V2_UNITS.filter((u) => (u.season || 1) === seasonObj.season);
            const seasonDayNums = seasonUnits.flatMap((u) => u.dayNumbers);
            const seasonDone = seasonDayNums.filter((n) => Boolean(completedDays[n])).length;
            const isSelected = selectedSeason === seasonObj.season;
            const firstDay = seasonDayNums[0];
            const lastDay = seasonDayNums[seasonDayNums.length - 1];

            return (
              <button
                key={seasonObj.season}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  playTap(isMuted);
                  setSelectedSeason(seasonObj.season);
                }}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 font-black text-sm border-2 transition cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-[1.02]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60'
                }`}
              >
                <span className="text-lg" aria-hidden="true">{seasonObj.emoji}</span>
                <span>{seasonObj.titleEn}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                    isSelected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Days {firstDay}–{lastDay} • {seasonDone}/{seasonDayNums.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-8">
        {visibleUnits.map((unit) => {
          const unitDays = unit.dayNumbers
            .map((n) => getV2DayByNumber(n))
            .filter(Boolean);
          const completedInUnit = unitDays.filter(
            (d) => Boolean(completedDays[d.dayNumber])
          ).length;

          return (
            <div
              key={unit.id}
              className="rounded-3xl border-2 border-slate-200/90 bg-white/85 shadow-md overflow-hidden"
            >
              {/* Unit Header */}
              <div
                className={`bg-gradient-to-r ${unit.themeColor} px-5 py-3.5 text-white flex items-center justify-between gap-3`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl select-none" aria-hidden="true">
                    {unit.emoji}
                  </span>
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider opacity-90">
                      Unit {unit.number} • Days {unit.dayNumbers[0]}–{unit.dayNumbers[unit.dayNumbers.length - 1]}
                    </div>
                    <h2 className="text-base sm:text-lg font-black leading-tight">
                      {unit.titleEn}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-black">
                  {completedInUnit} / {unitDays.length} Done
                </span>
              </div>

              {/* Winding Stepping Stones */}
              <div className="py-6 px-4 flex flex-col items-center gap-5 bg-gradient-to-b from-slate-50/70 to-white">
                {unitDays.map((day, idx) => {
                  const entry = completedDays[day.dayNumber];
                  const isCompleted = Boolean(entry);
                  const isCurrent = day.dayNumber === currentDayNumber;
                  const isLocked = !isCompleted && day.dayNumber > currentDayNumber;
                  const starRating = getNodeStarRating(entry);
                  const milestoneSticker = stickerByDropDay.get(day.dayNumber);
                  const milestoneEpisode = episodeByUnlockDay.get(day.dayNumber);
                  const offsetClass =
                    WINDING_OFFSETS[idx % WINDING_OFFSETS.length];

                  return (
                    <div
                      key={day.id}
                      className={`relative flex items-center justify-center gap-3 w-full max-w-md transition-transform ${offsetClass}`}
                    >
                      {/* Leo sits beside Today's glowing node as a sibling (not nested inside button!) */}
                      {isCurrent && (
                        <div className="hidden sm:block shrink-0">
                          <LeoBuddy
                            mood="idle"
                            size="sm"
                            costume={leoCostume}
                            isMuted={isMuted}
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isLocked}
                        aria-disabled={isLocked}
                        onClick={() => {
                          if (isLocked) return;
                          playTap(isMuted);
                          stopSpeech();
                          onStartDay?.(day.dayNumber);
                        }}
                        className={`group flex-1 flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 border-2 text-left transition ${
                          isCurrent
                            ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 shadow-lg cursor-pointer hover:bg-emerald-100/70'
                            : isCompleted
                            ? 'bg-white border-amber-300 shadow-sm hover:border-amber-400 hover:shadow-md cursor-pointer'
                            : 'bg-slate-100/80 border-slate-200 text-slate-400 cursor-not-allowed opacity-85'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Node Circle */}
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 border-2 ${
                              isCurrent
                                ? 'bg-emerald-600 text-white border-emerald-700 shadow'
                                : isCompleted
                                ? 'bg-amber-400 text-slate-950 border-amber-500'
                                : 'bg-slate-200 text-slate-500 border-slate-300'
                            }`}
                          >
                            {isLocked ? '🔒' : isCompleted && !isCurrent ? '✓' : day.emoji}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-xs font-black uppercase tracking-wide ${
                                  isCurrent
                                    ? 'text-emerald-700'
                                    : isCompleted
                                    ? 'text-amber-700'
                                    : 'text-slate-500'
                                }`}
                              >
                                Day {day.dayNumber}
                              </span>
                              {isCurrent && (
                                <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-black tracking-wider">
                                  TODAY
                                </span>
                              )}
                              {day.isCheckpoint && (
                                <span className="rounded-full bg-purple-100 text-purple-800 border border-purple-200 px-2 py-0.5 text-[10px] font-black">
                                  🏆 BOSS
                                </span>
                              )}
                            </div>

                            <div
                              className={`text-sm sm:text-base font-extrabold truncate ${
                                isLocked ? 'text-slate-500' : 'text-slate-900'
                              }`}
                            >
                              {day.titleEn}
                            </div>

                            {/* Milestone Rewards Preview */}
                            {(milestoneSticker || milestoneEpisode) && (
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                {milestoneSticker && (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold border ${
                                      isLocked
                                        ? 'bg-slate-200/80 text-slate-600 border-slate-300'
                                        : 'bg-pink-50 text-pink-800 border-pink-200'
                                    }`}
                                  >
                                    🎁 {milestoneSticker.titleEn}
                                  </span>
                                )}
                                {milestoneEpisode && (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold border ${
                                      isLocked
                                        ? 'bg-slate-200/80 text-slate-600 border-slate-300'
                                        : 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200'
                                    }`}
                                  >
                                    🎬 Ep {milestoneEpisode.number}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right Status: Stars or Action */}
                        <div className="shrink-0 text-right">
                          {isCompleted ? (
                            <div className="flex flex-col items-end">
                              <div
                                className="text-sm sm:text-base tracking-tight"
                                aria-label={`${starRating} out of 3 stars`}
                              >
                                {'⭐'.repeat(starRating)}
                                {'☆'.repeat(3 - starRating)}
                              </div>
                              <span className="text-[10px] font-extrabold text-slate-500 group-hover:text-amber-700">
                                Replay
                              </span>
                            </div>
                          ) : isCurrent ? (
                            <span className="inline-flex items-center rounded-xl bg-emerald-600 text-white font-black text-xs px-3 py-1.5 shadow">
                              Play ▶
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              Locked
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        </div>
      </section>
    </div>
  );
}
