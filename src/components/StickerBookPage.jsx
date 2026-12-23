import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  V2_STICKERS,
  V2_BACKDROPS,
  V2_PET_STAGES,
  getPetStageForXp,
} from '../data/v2RewardsData';
import { speakEnglish, stopSpeech } from '../utils/speech';
import {
  playTap,
  playCartoonSfx,
  playSuccess,
  playGentleWobble,
} from '../utils/soundEffects';

const FILTERS = [
  { id: 'all', label: '🌟 All Stickers' },
  { id: 'owned', label: '✅ My Stickers' },
  { id: 'shop', label: '🛍️ Shop (⭐)' },
  { id: 'drops', label: '🎁 Milestone Drops' },
];

const RARITY_BADGE = {
  starter: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  rare: 'bg-sky-100 text-sky-800 border-sky-300',
  epic: 'bg-purple-100 text-purple-800 border-purple-300',
  legendary: 'bg-amber-100 text-amber-900 border-amber-400',
};

const ARRANGE_SLOTS = [
  { x: 18, y: 34 },
  { x: 38, y: 28 },
  { x: 58, y: 32 },
  { x: 78, y: 30 },
  { x: 26, y: 66 },
  { x: 48, y: 64 },
  { x: 70, y: 68 },
  { x: 86, y: 54 },
  { x: 14, y: 52 },
  { x: 64, y: 46 },
];

export default function StickerBookPage({
  childName = 'Deniz',
  v2Journey = {},
  availableStars = 0,
  isMuted = false,
  onPurchaseItem,
  onTogglePinSticker,
  onMoveSticker,
  onSelectBackdrop,
  onOpenStarShop,
}) {
  const [filter, setFilter] = useState('all');
  const [bouncingId, setBouncingId] = useState(null);
  const [partyActive, setPartyActive] = useState(false);
  const [petBouncing, setPetBouncing] = useState(false);
  const [notice, setNotice] = useState('');
  const [dragState, setDragState] = useState(null); // { id, x, y }
  const dragStartRef = useRef({ id: null, clientX: 0, clientY: 0, moved: false });
  const stageRef = useRef(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showNotice = (msg) => {
    setNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(''), 2600);
  };

  const ownedSet = new Set(v2Journey.ownedStickers || []);
  const placedMap =
    v2Journey.placedStickers && typeof v2Journey.placedStickers === 'object'
      ? v2Journey.placedStickers
      : {};
  const ownedBackdrops = new Set(v2Journey.ownedBackdrops || ['treehouse']);
  const activeBackdropId = v2Journey.activeBackdrop || 'treehouse';
  const backdrop =
    V2_BACKDROPS.find((b) => b.id === activeBackdropId) || V2_BACKDROPS[0];
  const isDarkBackdrop = backdrop.id === 'space_station';

  const petXp = Number(v2Journey.petXp) || 0;
  const petStage = getPetStageForXp(petXp);
  const nextStage = V2_PET_STAGES.find((s) => s.stage === petStage.stage + 1);
  const prevXp = petStage.xpRequired;
  const nextXp = nextStage ? nextStage.xpRequired : petStage.xpRequired + 100;
  const xpPct = nextStage
    ? Math.min(100, Math.round(((petXp - prevXp) / (nextXp - prevXp)) * 100))
    : 100;

  const placedEntries = Object.entries(placedMap).map(([id, pos]) => ({
    id,
    x: Number(pos?.x ?? 50),
    y: Number(pos?.y ?? 50),
  }));

  const filteredStickers = V2_STICKERS.filter((s) => {
    if (filter === 'owned') return ownedSet.has(s.id);
    if (filter === 'shop') return s.costStars > 0;
    if (filter === 'drops') return s.dropDay != null;
    return true;
  });

  const handleBuySticker = (sticker) => {
    const cost = sticker.costStars || 0;
    if (availableStars < cost) {
      playGentleWobble(isMuted);
      if (!isMuted) {
        speakEnglish('Not enough stars yet! Keep learning to earn more!');
      }
      showNotice(`Need ${cost - availableStars} more ⭐ for ${sticker.titleEn}!`);
      return;
    }

    playSuccess(isMuted);
    try {
      confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
    } catch {
      // ignore
    }
    if (!isMuted && sticker.voiceLineEn) {
      speakEnglish(sticker.voiceLineEn.replace(/Deniz/g, childName || 'Deniz'));
    }
    onPurchaseItem?.({
      kind: 'sticker',
      itemId: sticker.id,
      costStars: cost,
    });
    showNotice(`🎉 Unlocked ${sticker.titleEn} and placed it on your scene!`);
  };

  const handleBuyBackdrop = (bd) => {
    const cost = bd.costStars || 0;
    if (availableStars < cost) {
      playGentleWobble(isMuted);
      if (!isMuted) {
        speakEnglish('Not enough stars yet! Keep learning to earn more!');
      }
      showNotice(`Need ${cost - availableStars} more ⭐ for ${bd.titleEn}!`);
      return;
    }
    playSuccess(isMuted);
    if (!isMuted) {
      speakEnglish(`${bd.titleEn} unlocked!`);
    }
    onPurchaseItem?.({
      kind: 'backdrop',
      itemId: bd.id,
      costStars: cost,
    });
    showNotice(`🖼️ Unlocked ${bd.titleEn}!`);
  };

  const handleFunArrange = () => {
    if (placedEntries.length === 0) return;
    playTap(isMuted);
    placedEntries.forEach((entry, idx) => {
      const slot = ARRANGE_SLOTS[idx % ARRANGE_SLOTS.length];
      onMoveSticker?.(entry.id, { x: slot.x, y: slot.y });
    });
    showNotice('🎲 Arranged your stickers!');
  };

  const handleStickerParty = () => {
    playSuccess(isMuted);
    setPartyActive(true);
    setTimeout(() => setPartyActive(false), 900);
    try {
      confetti({ particleCount: 60, spread: 75, origin: { y: 0.55 } });
    } catch {
      // ignore
    }
    if (!isMuted) {
      speakEnglish(`Sticker party time, ${childName || 'Deniz'}!`);
    }
  };

  const handlePointerDown = (e, stickerId) => {
    e.stopPropagation();
    dragStartRef.current = {
      id: stickerId,
      clientX: e.clientX,
      clientY: e.clientY,
      moved: false,
    };
    const current = placedMap[stickerId] || { x: 50, y: 50 };
    setDragState({ id: stickerId, x: current.x, y: current.y });
  };

  const handlePointerMove = (e) => {
    if (!dragState || !stageRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.clientX);
    const dy = Math.abs(e.clientY - dragStartRef.current.clientY);
    if (dx > 5 || dy > 5) {
      dragStartRef.current.moved = true;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    setDragState({
      id: dragState.id,
      x: Math.max(8, Math.min(92, Math.round(relX))),
      y: Math.max(14, Math.min(86, Math.round(relY))),
    });
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    if (dragStartRef.current.moved) {
      onMoveSticker?.(dragState.id, { x: dragState.x, y: dragState.y });
    }
    setDragState(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border-2 border-amber-300 px-5 py-4 shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">🎨</span>
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight">
              {childName}&apos;s Sticker Book
            </h1>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Drag stickers onto your scene, tap to hear them speak, and unlock new ones!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-sky-100 border border-sky-300 text-sky-900 px-3 py-1.5 text-xs font-black">
            🌟 {ownedSet.size} / {V2_STICKERS.length} Owned
          </span>
          <span className="rounded-full bg-slate-900 text-amber-300 px-3.5 py-1.5 text-xs sm:text-sm font-black shadow-xs">
            ⭐ {availableStars} Stars
          </span>
          {onOpenStarShop && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenStarShop();
              }}
              className="rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black px-3.5 py-2 text-xs sm:text-sm shadow-xs transition cursor-pointer"
            >
              🛍️ Star Shop
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 px-4 py-2.5 text-xs sm:text-sm font-black text-center shadow-xs">
          {notice}
        </div>
      )}

      {/* Large Interactive Scene Stage */}
      <section
        aria-label="Sticker Scene Studio"
        className={`rounded-3xl border-4 ${backdrop.borderClass} bg-gradient-to-br ${backdrop.bgClass} shadow-xl overflow-hidden`}
      >
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full h-72 sm:h-96 select-none overflow-hidden touch-none"
        >
          {/* Sparky Pet */}
          <button
            type="button"
            onClick={() => {
              setPetBouncing(true);
              setTimeout(() => setPetBouncing(false), 600);
              playSuccess(isMuted);
              if (!isMuted) {
                speakEnglish(
                  `${petStage.nameEn} says: ${petStage.taglineEn.replace(
                    /Deniz/g,
                    childName || 'Deniz'
                  )}`
                );
              }
            }}
            className={`absolute left-4 bottom-4 z-20 flex items-center gap-2.5 rounded-2xl px-3.5 py-2 border shadow-md transition cursor-pointer ${
              isDarkBackdrop
                ? 'bg-slate-900/85 border-indigo-400/50 text-white hover:bg-slate-800'
                : 'bg-white/90 border-amber-300 text-slate-900 hover:bg-white'
            } ${petBouncing ? 'scale-110 -translate-y-1' : ''}`}
          >
            <span className="text-3xl sm:text-4xl">{petStage.emoji}</span>
            <div className="text-left">
              <div className="text-xs font-black leading-tight">{petStage.nameEn}</div>
              <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
              <div className="text-[10px] font-bold opacity-75 mt-0.5">
                {petXp} XP {nextStage ? `/ ${nextXp}` : 'MAX'}
              </div>
            </div>
          </button>

          {placedEntries.length === 0 ? (
            <div
              className={`absolute inset-0 flex items-center justify-center pointer-events-none px-4 text-center ${
                isDarkBackdrop ? 'text-indigo-200' : 'text-slate-700'
              }`}
            >
              <p className="text-sm font-black bg-white/75 backdrop-blur-xs rounded-2xl px-4 py-2 shadow-xs">
                Tap &ldquo;Place on Scene&rdquo; on any sticker below to decorate!
              </p>
            </div>
          ) : (
            placedEntries.map((pin) => {
              const sticker = V2_STICKERS.find((s) => s.id === pin.id);
              if (!sticker) return null;
              const isDraggingThis = dragState?.id === sticker.id;
              const posX = isDraggingThis ? dragState.x : pin.x;
              const posY = isDraggingThis ? dragState.y : pin.y;
              const isBouncing = partyActive || bouncingId === sticker.id;

              return (
                <button
                  key={sticker.id}
                  type="button"
                  onPointerDown={(e) => handlePointerDown(e, sticker.id)}
                  onClick={() => {
                    if (dragStartRef.current.moved) {
                      dragStartRef.current.moved = false;
                      return;
                    }
                    setBouncingId(sticker.id);
                    setTimeout(() => setBouncingId(null), 650);
                    playCartoonSfx(sticker.sfx || 'pop', isMuted);
                    if (!isMuted && sticker.voiceLineEn) {
                      speakEnglish(
                        sticker.voiceLineEn.replace(/Deniz/g, childName || 'Deniz')
                      );
                    }
                  }}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: `translate(-50%, -50%) ${
                      isDraggingThis
                        ? 'scale(1.22)'
                        : isBouncing
                        ? 'scale(1.3) rotate(-6deg)'
                        : 'scale(1)'
                    }`,
                  }}
                  className="absolute z-10 flex flex-col items-center justify-center rounded-2xl p-2 hover:bg-white/25 transition-transform duration-150 cursor-grab active:cursor-grabbing touch-none"
                >
                  <span className="text-4xl sm:text-5xl drop-shadow-md">
                    {sticker.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full mt-1 shadow-xs ${
                      isDarkBackdrop
                        ? 'bg-slate-900/85 text-amber-200'
                        : 'bg-white/90 text-slate-800'
                    }`}
                  >
                    {sticker.titleEn}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Stage Controls & Backdrop Switcher */}
        <div className="bg-white/90 backdrop-blur-xs border-t border-black/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {V2_BACKDROPS.map((bd) => {
              const isOwned = ownedBackdrops.has(bd.id);
              const isActive = activeBackdropId === bd.id;
              return isOwned ? (
                <button
                  key={bd.id}
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    onSelectBackdrop?.(bd.id);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {bd.emoji} {bd.titleEn}
                </button>
              ) : (
                <button
                  key={bd.id}
                  type="button"
                  onClick={() => handleBuyBackdrop(bd)}
                  className="rounded-xl px-3 py-1.5 text-xs font-extrabold border border-amber-300 bg-amber-100 hover:bg-amber-200 text-slate-900 transition cursor-pointer"
                >
                  {bd.emoji} Unlock ⭐ {bd.costStars}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFunArrange}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold px-3 py-1.5 text-xs border border-slate-200 transition cursor-pointer"
            >
              🎲 Fun Arrange
            </button>
            <button
              type="button"
              onClick={handleStickerParty}
              className="rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold px-3 py-1.5 text-xs shadow-xs transition cursor-pointer"
            >
              🔊 Sticker Party!
            </button>
          </div>
        </div>
      </section>

      {/* Collectible Sticker Album */}
      <section className="bg-white rounded-3xl border-2 border-slate-200 p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-black text-lg sm:text-xl text-slate-900">
            📒 Sticker Album
          </h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setFilter(f.id);
                }}
                className={`rounded-2xl px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                  filter === f.id
                    ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {filteredStickers.map((sticker) => {
            const isOwned = ownedSet.has(sticker.id);
            const isPlaced = Boolean(placedMap[sticker.id]);
            const rarityStyle = RARITY_BADGE[sticker.rarity] || RARITY_BADGE.rare;

            return (
              <div
                key={sticker.id}
                className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 transition ${
                  isOwned
                    ? 'border-amber-300 bg-amber-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className={`text-4xl ${!isOwned ? 'opacity-80' : ''}`}>
                    {sticker.emoji}
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${rarityStyle}`}
                  >
                    {sticker.rarity}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {sticker.titleEn}
                  </div>
                  {sticker.dropDay && !isOwned && (
                    <div className="text-[11px] font-bold text-indigo-600 mt-0.5">
                      🎁 Day {sticker.dropDay} Capsule
                    </div>
                  )}
                </div>

                {isOwned ? (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playCartoonSfx(sticker.sfx || 'pop', isMuted);
                        if (!isMuted && sticker.voiceLineEn) {
                          speakEnglish(
                            sticker.voiceLineEn.replace(/Deniz/g, childName || 'Deniz')
                          );
                        }
                      }}
                      className="rounded-xl bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                      title="Play sticker sound"
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        onTogglePinSticker?.(sticker.id);
                      }}
                      className={`flex-1 rounded-xl py-1.5 px-2 text-xs font-extrabold transition cursor-pointer ${
                        isPlaced
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isPlaced ? '📌 On Scene' : 'Place on Scene'}
                    </button>
                  </div>
                ) : sticker.costStars > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleBuySticker(sticker)}
                    className={`w-full rounded-xl py-1.5 text-xs font-extrabold transition cursor-pointer ${
                      availableStars >= sticker.costStars
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                    }`}
                  >
                    {availableStars >= sticker.costStars
                      ? `Buy ⭐ ${sticker.costStars}`
                      : `Need ${sticker.costStars - availableStars} more ⭐`}
                  </button>
                ) : (
                  <div className="rounded-xl bg-slate-100 text-slate-500 text-center py-1.5 text-xs font-bold">
                    🎁 Unlock on Day {sticker.dropDay}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
