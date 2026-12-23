import React, { useState, useRef } from 'react';
import {
  V2_BACKDROPS,
  V2_STICKERS,
  V2_PET_STAGES,
  getPetStageForXp,
} from '../data/v2RewardsData';
import { speakEnglish } from '../utils/speech';
import { playTap, playCartoonSfx, playSuccess } from '../utils/soundEffects';

const CYCLE_POSITIONS = [
  { x: 18, y: 68 },
  { x: 35, y: 35 },
  { x: 52, y: 72 },
  { x: 68, y: 34 },
  { x: 84, y: 66 },
  { x: 26, y: 50 },
  { x: 75, y: 52 },
];

export default function StickerSceneBanner({
  v2Journey = {},
  availableStars = 0,
  childName = 'Deniz',
  isMuted = false,
  onMoveSticker,
  onOpenStarShop,
  onOpenPraiseCinema,
  onOpenStickerBook,
}) {
  const [bouncingStickerId, setBouncingStickerId] = useState(null);
  const [petBouncing, setPetBouncing] = useState(false);
  const [draggingId, setDraggingId] = useState(null);
  const dragStartRef = useRef({ id: null, x: 0, y: 0, moved: false });
  const stageRef = useRef(null);

  const activeBackdropId = v2Journey.activeBackdrop || 'treehouse';
  const backdrop =
    V2_BACKDROPS.find((b) => b.id === activeBackdropId) || V2_BACKDROPS[0];

  const petXp = Number(v2Journey.petXp) || 0;
  const petStage = getPetStageForXp(petXp);
  const nextStage = V2_PET_STAGES.find((s) => s.stage === petStage.stage + 1);
  const prevXp = petStage.xpRequired;
  const nextXp = nextStage ? nextStage.xpRequired : petStage.xpRequired + 100;
  const xpPct = nextStage
    ? Math.min(100, Math.round(((petXp - prevXp) / (nextXp - prevXp)) * 100))
    : 100;

  const placedStickersMap =
    v2Journey.placedStickers && typeof v2Journey.placedStickers === 'object'
      ? v2Journey.placedStickers
      : {};
  const placedStickers = Object.entries(placedStickersMap).map(([id, pos]) => ({
    id,
    x: Number(pos?.x ?? 50),
    y: Number(pos?.y ?? 50),
  }));

  const isDarkBackdrop = backdrop.id === 'space_station';

  const handlePetTap = () => {
    setPetBouncing(true);
    setTimeout(() => setPetBouncing(false), 600);
    playSuccess(isMuted);
    const cheer = petStage.taglineEn.replace(/Deniz/g, childName || 'Deniz');
    if (!isMuted) {
      speakEnglish(`${petStage.nameEn} says: ${cheer}`);
    }
  };

  const handleStickerTap = (sticker, pin) => {
    setBouncingStickerId(sticker.id);
    setTimeout(() => setBouncingStickerId(null), 650);
    playCartoonSfx(sticker.sfx || 'pop', isMuted);
    if (!isMuted && sticker.voiceLineEn) {
      const line = sticker.voiceLineEn.replace(/Deniz/g, childName || 'Deniz');
      speakEnglish(line);
    }

    // Cycle position if user Shift-clicks or if no drag occurred
    if (onMoveSticker && pin) {
      const currentIdx = CYCLE_POSITIONS.findIndex(
        (p) => Math.abs(p.x - pin.x) < 6 && Math.abs(p.y - pin.y) < 6
      );
      const nextPos = CYCLE_POSITIONS[(currentIdx + 1) % CYCLE_POSITIONS.length];
      if (currentIdx !== -1) {
        onMoveSticker(sticker.id, nextPos.x, nextPos.y);
      }
    }
  };

  const handlePointerDown = (e, stickerId) => {
    e.stopPropagation();
    dragStartRef.current = {
      id: stickerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    setDraggingId(stickerId);
  };

  const handlePointerMove = (e) => {
    if (!draggingId) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    if (dx > 6 || dy > 6) {
      dragStartRef.current.moved = true;
    }
  };

  const handlePointerUp = (e) => {
    if (!draggingId || !stageRef.current || !onMoveSticker) {
      setDraggingId(null);
      return;
    }
    if (dragStartRef.current.moved) {
      const rect = stageRef.current.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * 100;
      const relY = ((e.clientY - rect.top) / rect.height) * 100;
      const clampedX = Math.max(8, Math.min(92, Math.round(relX)));
      const clampedY = Math.max(18, Math.min(84, Math.round(relY)));
      onMoveSticker(draggingId, { x: clampedX, y: clampedY });
    }
    setDraggingId(null);
  };

  return (
    <section
      aria-label="Interactive Sticker Scene"
      className={`w-full rounded-3xl border-2 ${backdrop.borderClass} bg-gradient-to-br ${backdrop.bgClass} shadow-lg overflow-hidden mb-5`}
    >
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b ${
          isDarkBackdrop
            ? 'border-white/15 bg-black/25 text-white'
            : 'border-black/10 bg-white/60 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">{backdrop.emoji}</span>
          <span className="font-extrabold text-sm sm:text-base">
            {childName}&apos;s {backdrop.titleEn}
          </span>
          <span className="rounded-full bg-amber-400 text-slate-950 px-2.5 py-0.5 text-xs font-black shadow-sm">
            ⭐ {availableStars} Stars
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenStickerBook && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                onOpenStickerBook();
              }}
              className="rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-3 py-1.5 text-xs sm:text-sm shadow transition cursor-pointer"
            >
              🎨 Sticker Book
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              onOpenPraiseCinema?.();
            }}
            className="rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold px-3 py-1.5 text-xs sm:text-sm shadow transition cursor-pointer"
          >
            🎬 Praise Cinema
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              onOpenStarShop?.();
            }}
            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3 py-1.5 text-xs sm:text-sm shadow transition cursor-pointer"
          >
            🛍️ Star Shop
          </button>
        </div>
      </div>

      {/* Interactive Panorama Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative w-full h-44 sm:h-52 select-none overflow-hidden touch-none"
      >
        {/* Sparky the Pet Widget (Bottom-Left) */}
        <button
          type="button"
          onClick={handlePetTap}
          className={`absolute left-3 bottom-3 z-20 flex items-center gap-2.5 rounded-2xl px-3 py-2 border shadow-md transition cursor-pointer ${
            isDarkBackdrop
              ? 'bg-slate-900/80 border-indigo-400/50 text-white hover:bg-slate-800'
              : 'bg-white/90 border-amber-300 text-slate-900 hover:bg-white'
          } ${petBouncing ? 'scale-110 -translate-y-1' : ''}`}
        >
          <span className="text-3xl sm:text-4xl">{petStage.emoji}</span>
          <div className="text-left">
            <div className="text-xs font-black leading-tight">
              {petStage.nameEn}
            </div>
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

        {/* Pinned Stickers */}
        {placedStickers.length === 0 ? (
          <div
            className={`absolute inset-0 flex items-center justify-center pointer-events-none px-4 text-center ${
              isDarkBackdrop ? 'text-indigo-200' : 'text-slate-600'
            }`}
          >
            <p className="text-xs sm:text-sm font-bold bg-black/10 backdrop-blur-xs rounded-xl px-3 py-1.5">
              Open Sticker Book or Star Shop to pin your favorite stickers here!
            </p>
          </div>
        ) : (
          placedStickers.map((pin) => {
            const sticker = V2_STICKERS.find((s) => s.id === pin.id);
            if (!sticker) return null;
            const isBouncing = bouncingStickerId === sticker.id;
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
                  handleStickerTap(sticker, pin);
                }}
                title={`${sticker.titleEn} — Tap to play sound!`}
                style={{
                  left: `${pin.x}%`,
                  top: `${pin.y}%`,
                  transform: `translate(-50%, -50%) ${
                    isBouncing ? 'scale(1.32) rotate(-6deg)' : 'scale(1)'
                  }`,
                }}
                className="absolute z-10 flex flex-col items-center justify-center rounded-2xl p-1.5 hover:bg-white/25 transition-transform duration-200 cursor-grab active:cursor-grabbing"
              >
                <span className="text-3xl sm:text-4xl drop-shadow-md">
                  {sticker.emoji}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full mt-0.5 shadow-sm ${
                    isDarkBackdrop
                      ? 'bg-slate-900/80 text-amber-200'
                      : 'bg-white/85 text-slate-800'
                  }`}
                >
                  {sticker.titleEn}
                </span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
