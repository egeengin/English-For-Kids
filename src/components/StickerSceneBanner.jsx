import React, { useState, useRef, useEffect } from 'react';
import {
  V2_BACKDROPS,
  V2_STICKERS,
  V2_PET_STAGES,
  getPetStageForXp,
} from '../data/v2RewardsData';
import { speakEnglish } from '../utils/speech';
import { playTap, playCartoonSfx, playSuccess } from '../utils/soundEffects';
import {
  STICKER_SCALE_MAP,
  clampStageCoord,
  personalizeStickerLine,
} from '../utils/stickerBookHelpers';
import SceneBackdropDecor from './SceneBackdropDecor';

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
  const [dragState, setDragState] = useState(null); // { id, x, y }
  const [speechBubble, setSpeechBubble] = useState(null); // { emoji, speaker, text }
  const dragStartRef = useRef({ id: null, x: 0, y: 0, moved: false });
  const bubbleTimerRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const showBubble = (emoji, speaker, text) => {
    setSpeechBubble({ emoji, speaker, text });
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => setSpeechBubble(null), 4200);
  };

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
    scale: pos?.scale || 'md',
    flip: Boolean(pos?.flip),
  }));

  const isDarkBackdrop = backdrop.id === 'space_station';

  const handlePetTap = () => {
    setPetBouncing(true);
    setTimeout(() => setPetBouncing(false), 600);
    playSuccess(isMuted);
    const cheer = personalizeStickerLine(petStage.taglineEn, childName);
    showBubble(petStage.emoji, petStage.nameEn, cheer);
    if (!isMuted) {
      speakEnglish(`${petStage.nameEn} says: ${cheer}`);
    }
  };

  const handleStickerTap = (sticker) => {
    setBouncingStickerId(sticker.id);
    setTimeout(() => setBouncingStickerId(null), 650);
    playCartoonSfx(sticker.sfx || 'pop', isMuted);
    if (sticker.voiceLineEn) {
      const line = personalizeStickerLine(sticker.voiceLineEn, childName);
      showBubble(sticker.emoji, sticker.titleEn, line);
      if (!isMuted) {
        speakEnglish(line);
      }
    }
  };

  const handlePointerDown = (e, pin) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore pointer capture issues on older browsers
    }
    dragStartRef.current = {
      id: pin.id,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    setDragState({ id: pin.id, x: pin.x, y: pin.y });
  };

  const handlePointerMove = (e) => {
    if (!dragState || !stageRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    if (dx > 6 || dy > 6) {
      dragStartRef.current.moved = true;
    }
    if (!dragStartRef.current.moved) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    setDragState({
      id: dragState.id,
      x: clampStageCoord(relX, 'x'),
      y: clampStageCoord(relY, 'y'),
    });
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    if (dragStartRef.current.moved && onMoveSticker) {
      onMoveSticker(dragState.id, { x: dragState.x, y: dragState.y });
    }
    setDragState(null);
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
            : 'border-black/10 bg-white/65 text-slate-800'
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
        onPointerCancel={handlePointerUp}
        className="relative w-full h-44 sm:h-56 select-none overflow-hidden touch-none"
      >
        <SceneBackdropDecor backdropId={backdrop.id} />

        {/* Live Comic Speech Bubble when tapping a sticker or Sparky */}
        {speechBubble && (
          <div
            role="status"
            className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 max-w-[92%] rounded-2xl bg-white/95 border-2 border-amber-300 px-3.5 py-1.5 shadow-lg flex items-center gap-2 text-slate-900"
          >
            <span className="text-lg shrink-0">{speechBubble.emoji}</span>
            <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
              {speechBubble.text}
            </p>
          </div>
        )}

        {/* Sparky the Pet Widget (Bottom-Left) */}
        <button
          type="button"
          onClick={handlePetTap}
          className={`absolute left-3 bottom-3 z-20 flex items-center gap-2.5 rounded-2xl px-3 py-2 border shadow-md transition cursor-pointer ${
            isDarkBackdrop
              ? 'bg-slate-900/85 border-indigo-400/50 text-white hover:bg-slate-800'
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
            <p className="text-xs sm:text-sm font-bold bg-white/75 backdrop-blur-xs rounded-xl px-3 py-1.5 shadow-xs">
              Open Sticker Book or Star Shop to pin your favorite stickers here!
            </p>
          </div>
        ) : (
          placedStickers.map((pin) => {
            const sticker = V2_STICKERS.find((s) => s.id === pin.id);
            if (!sticker) return null;
            const isDraggingThis = dragState?.id === sticker.id;
            const posX = isDraggingThis ? dragState.x : pin.x;
            const posY = isDraggingThis ? dragState.y : pin.y;
            const isBouncing = bouncingStickerId === sticker.id;
            const baseScale = STICKER_SCALE_MAP[pin.scale] || 1;
            const effectiveScale = isDraggingThis
              ? baseScale * 1.18
              : isBouncing
              ? baseScale * 1.28
              : baseScale;
            const flipX = pin.flip ? -1 : 1;

            return (
              <button
                key={sticker.id}
                type="button"
                onPointerDown={(e) => handlePointerDown(e, pin)}
                onClick={() => {
                  if (dragStartRef.current.moved) {
                    dragStartRef.current.moved = false;
                    return;
                  }
                  handleStickerTap(sticker);
                }}
                title={`${sticker.titleEn} — Tap to hear, drag to move!`}
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: `translate(-50%, -50%) scale(${effectiveScale}) ${
                    isBouncing ? 'rotate(-6deg)' : ''
                  }`,
                }}
                className="absolute z-10 flex flex-col items-center justify-center rounded-2xl p-1.5 hover:bg-white/25 transition-transform duration-150 cursor-grab active:cursor-grabbing touch-none"
              >
                <span
                  className="text-3xl sm:text-4xl drop-shadow-md"
                  style={{ transform: `scaleX(${flipX})` }}
                >
                  {sticker.emoji}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full mt-0.5 shadow-sm whitespace-nowrap ${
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
