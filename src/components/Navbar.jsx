import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  ShieldCheck,
  Star,
  Radio,
  Flame,
  Cloud,
  Film,
  ArrowLeft,
} from 'lucide-react';
import { playTap, playComicPop } from '../utils/soundEffects';
import { V2_TOTAL_DAYS, clampV2DayNumber } from '../data/v2CurriculumData';

const SILLY_STAR_POPS = ['✨', '🍕', '🦖', '🚀', '🎈'];

export default function Navbar({
  currentTab,
  onTabChange,
  stars = 0,
  streak = 1,
  isMuted = false,
  onToggleMute,
  onOpenWalkieTalkie,
  onOpenDailyRecall,
  childName = 'Deniz',
  familySync,
  currentDayNumber = 1,
  availableStars = stars,
  onOpenStarShop,
  onOpenStickerBook,
  ownedStickersCount = 0,
  onOpenPraiseCinema,
  isClassicSubpage = false,
}) {
  const [sillyStarPop, setSillyStarPop] = useState('');
  const starPopIdxRef = useRef(0);
  const starTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (starTimerRef.current) clearTimeout(starTimerRef.current);
    };
  }, []);

  const handleTabClick = (tabId) => {
    playTap(isMuted);
    onTabChange?.(tabId);
  };

  const clampedDay = clampV2DayNumber(currentDayNumber);

  return (
    <header
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm text-slate-900 shadow-xs border-b border-amber-200/80 print:hidden"
    >
      <div className="w-full max-w-none px-3 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: V2 Unified Brand + Day Pill */}
        <button
          type="button"
          onClick={() => handleTabClick('island')}
          className="flex items-center gap-2 cursor-pointer text-left flex-shrink-0 group"
        >
          <span className="text-xl sm:text-2xl">🚀</span>
          <span className="font-display font-black text-base sm:text-lg text-slate-900 group-hover:text-sky-700 transition-colors">
            {childName}’s English
          </span>
          <span className="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-800 font-display font-black text-[11px] sm:text-xs whitespace-nowrap">
            Day {clampedDay}/{V2_TOTAL_DAYS}
          </span>
        </button>

        {/* Center: Only show Back to Path when in a Classic V1 subpage */}
        {isClassicSubpage && (
          <nav className="order-3 md:order-2 flex items-center justify-center">
            <button
              type="button"
              onClick={() => handleTabClick('island')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-display font-black whitespace-nowrap border-2 bg-sky-600 text-white border-sky-800 hover:bg-sky-700 transition cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Path</span>
            </button>
          </nav>
        )}

        {/* Right: Star Shop, Praise Cinema, Daily Recall, Leo, Mute, Cloud Sync, Parent Hub */}
        <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              if (onOpenStarShop) {
                playTap(isMuted);
                onOpenStarShop();
                return;
              }
              playComicPop(isMuted);
              const nextEmoji = SILLY_STAR_POPS[starPopIdxRef.current % SILLY_STAR_POPS.length];
              starPopIdxRef.current += 1;
              setSillyStarPop(nextEmoji);
              if (starTimerRef.current) clearTimeout(starTimerRef.current);
              starTimerRef.current = setTimeout(() => setSillyStarPop(''), 900);
            }}
            className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl px-2.5 py-1.5 text-amber-800 font-black text-xs cursor-pointer transition shadow-xs"
            title={onOpenStarShop ? 'Open Star Shop' : 'Stars'}
          >
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{availableStars}</span>
            {sillyStarPop && <span className="animate-bounce">{sillyStarPop}</span>}
          </button>

          {onOpenStickerBook && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenStickerBook();
              }}
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-black text-xs cursor-pointer transition shadow-xs border ${
                currentTab === 'stickers'
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-800'
              }`}
              title="Sticker Book"
              aria-label="Sticker Book"
            >
              <span>🎨</span>
              <span className="hidden sm:inline">Stickers</span>
              {ownedStickersCount > 0 && (
                <span className="opacity-80">({ownedStickersCount})</span>
              )}
            </button>
          )}

          {onOpenPraiseCinema && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenPraiseCinema();
              }}
              className="flex items-center gap-1 bg-purple-50 hover:bg-purple-100 border border-purple-300 rounded-xl px-2 sm:px-2.5 py-1.5 text-purple-800 font-black text-xs cursor-pointer transition shadow-xs"
              title="Praise Cinema"
              aria-label="Praise Cinema"
            >
              <Film className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden sm:inline">🎬</span>
            </button>
          )}

          {onOpenDailyRecall && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenDailyRecall();
              }}
              className="flex items-center gap-1 bg-orange-50 hover:bg-orange-100 border border-orange-300 rounded-xl px-2 sm:px-2.5 py-1.5 text-orange-800 font-black text-xs cursor-pointer transition shadow-xs"
              title="Daily Memory Recap"
            >
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              <span>{streak}d</span>
            </button>
          )}

          {onOpenWalkieTalkie && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenWalkieTalkie();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black text-xs sm:text-sm shadow-xs border border-amber-500 cursor-pointer transition"
            >
              <Radio className="w-4 h-4 text-slate-900" />
              <span>🎙️ Leo</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              onToggleMute?.();
            }}
            className={`p-1.5 rounded-xl border transition cursor-pointer ${
              isMuted
                ? 'bg-rose-50 border-rose-300 text-rose-600'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label="Toggle sound"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {familySync?.configured && !familySync?.session && (
            <button
              type="button"
              disabled={familySync.busy}
              onClick={() => handleTabClick('parent')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-display font-bold text-xs shadow-xs cursor-pointer transition disabled:opacity-50"
              title="Bulut Senkronizasyonu (E-posta ile Giriş)"
              aria-label="Cloud Sign In"
            >
              <Cloud className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline">Cloud Sign In</span>
            </button>
          )}

          {familySync?.configured && familySync?.session && (
            <span
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold"
              title={familySync.status || 'Cloud sync active'}
              aria-label="Cloud sync active"
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
            </span>
          )}

          <button
            type="button"
            onClick={() => handleTabClick('parent')}
            className={`p-1.5 rounded-xl border transition cursor-pointer ${
              currentTab === 'parent'
                ? 'bg-slate-900 text-white border-slate-950'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
            }`}
            title="Parent Hub"
            aria-label="Parent Hub"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
