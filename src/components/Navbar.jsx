import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Gamepad2,
  ShieldCheck,
  BookOpen,
  Compass,
  Map,
  Star,
  Radio,
  Flame,
  Cloud,
} from 'lucide-react';
import { playTap, playComicPop } from '../utils/soundEffects';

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
}) {
  const [sillyStarPop, setSillyStarPop] = useState('');
  const starPopIdxRef = useRef(0);
  const starTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (starTimerRef.current) clearTimeout(starTimerRef.current);
    };
  }, []);

  const tabs = [
    { id: 'island', label: '🏝️ Island', icon: Map, activeClass: 'bg-sky-600 text-white border-sky-800' },
    { id: 'daily', label: '🗺️ Quest', icon: Compass, activeClass: 'bg-emerald-600 text-white border-emerald-800' },
    { id: 'story', label: '📖 Stories', icon: BookOpen, activeClass: 'bg-purple-600 text-white border-purple-800' },
    { id: 'games', label: '🕹️ Arcade', icon: Gamepad2, activeClass: 'bg-rose-500 text-white border-rose-700' },
  ];

  const handleTabClick = (tabId) => {
    playTap(isMuted);
    onTabChange(tabId);
  };

  return (
    <header
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm text-slate-900 shadow-xs border-b border-amber-200/80 print:hidden"
    >
      <div className="w-full max-w-none px-3 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Minimal Brand */}
        <button
          type="button"
          onClick={() => handleTabClick('island')}
          className="flex items-center gap-1.5 cursor-pointer text-left flex-shrink-0"
        >
          <span className="text-xl sm:text-2xl">🏝️</span>
          <span className="font-display font-black text-base sm:text-lg text-slate-900">
            {childName}’s Island
          </span>
        </button>

        {/* Center: 4 Clean English Navigation Pills */}
        <nav className="order-3 md:order-2 w-full md:w-auto flex items-center justify-start md:justify-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.id === 'games'
                ? ['games', 'silly_sentences', 'balloons', 'phonics', 'differences', 'memory', 'sound_pairs', 'rhymes', 'questions', 'quick_speak', 'smart_review', 'listen_color', 'put_it', 'collection', 'discovery', 'arena'].includes(currentTab)
                : tab.id === 'story'
                ? currentTab === 'story' || currentTab === 'books'
                : currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-display font-black whitespace-nowrap border-2 transition cursor-pointer ${
                  isActive
                    ? tab.activeClass
                    : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Stars, Streak Memory, Leo, Mute, Parent */}
        <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              playComicPop(isMuted);
              const nextEmoji = SILLY_STAR_POPS[starPopIdxRef.current % SILLY_STAR_POPS.length];
              starPopIdxRef.current += 1;
              setSillyStarPop(nextEmoji);
              if (starTimerRef.current) clearTimeout(starTimerRef.current);
              starTimerRef.current = setTimeout(() => setSillyStarPop(''), 900);
            }}
            className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl px-2.5 py-1.5 text-amber-800 font-black text-xs cursor-pointer transition"
            title="Stars"
          >
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{stars}</span>
            {sillyStarPop && <span className="animate-bounce">{sillyStarPop}</span>}
          </button>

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
              onToggleMute();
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
              onClick={() => {
                playTap(isMuted);
                familySync.signInWithGoogle?.();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-display font-bold text-xs shadow-xs cursor-pointer transition disabled:opacity-50"
              title="Google ile giriş yap ve senkronize et"
              aria-label="Google ile giriş yap"
            >
              <Cloud className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline">Google ile Giriş</span>
            </button>
          )}

          {familySync?.configured && familySync?.session && (
            <span
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold"
              title={familySync.status || 'Bulut senkronizasyonu aktif'}
              aria-label="Bulut senkronizasyonu aktif"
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
