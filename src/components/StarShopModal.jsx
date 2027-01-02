import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  V2_STICKERS,
  V2_BACKDROPS,
  V2_PET_STAGES,
  V2_PET_ITEMS,
  V2_FAMILY_COUPONS,
  V2_PRAISE_EPISODES,
  getPetStageForXp,
} from '../data/v2RewardsData';
import { speakEnglish, stopSpeech } from '../utils/speech';
import {
  playTap,
  playCartoonSfx,
  playSuccess,
  playVictoryFanfare,
  playGentleWobble,
} from '../utils/soundEffects';
import { getBackdropImageUrl } from '../utils/stickerBookHelpers';

const TABS = [
  { id: 'stickers', label: '🌟 Stickers' },
  { id: 'cinema', label: '🎬 Praise Cinema' },
  { id: 'pet', label: '🐉 Sparky Pet' },
  { id: 'tickets', label: '🎟️ Golden Tickets' },
];

const RARITY_BADGE = {
  starter: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  rare: 'bg-sky-100 text-sky-800 border-sky-300',
  epic: 'bg-purple-100 text-purple-800 border-purple-300',
  legendary: 'bg-amber-100 text-amber-900 border-amber-400',
};

export default function StarShopModal({
  isOpen,
  onClose,
  v2Journey = {},
  availableStars = 0,
  childName = 'Deniz',
  isMuted = false,
  onPurchaseItem,
  onTogglePinSticker,
  onSelectBackdrop,
  onOpenEpisode,
  onOpenStickerBook,
}) {
  const [activeTab, setActiveTab] = useState('stickers');
  const [purchaseNotice, setPurchaseNotice] = useState('');
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      setPurchaseNotice('');
    }
    return () => {
      stopSpeech();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const ownedStickers = new Set(v2Journey.ownedStickers || []);
  const pinnedIds = new Set(Object.keys(v2Journey.placedStickers || {}));
  const ownedBackdrops = new Set(v2Journey.ownedBackdrops || ['treehouse']);
  const activeBackdrop = v2Journey.activeBackdrop || 'treehouse';
  const unlockedEpisodes = new Set(v2Journey.unlockedEpisodes || ['ep-1']);
  const rawCoupons = Array.isArray(v2Journey.redeemedCoupons)
    ? v2Journey.redeemedCoupons
    : [];
  const activeCouponIds = new Set(
    rawCoupons
      .filter((c) => typeof c === 'string' || !c?.fulfilled)
      .map((c) => (typeof c === 'string' ? c : c.id))
  );
  const petXp = Number(v2Journey.petXp) || 0;
  const petStage = getPetStageForXp(petXp);
  const nextStage = V2_PET_STAGES.find((s) => s.stage === petStage.stage + 1);

  const handleClose = () => {
    stopSpeech();
    playTap(isMuted);
    onClose?.();
  };

  const handleBuy = (itemType, item) => {
    const cost = item.costStars || 0;
    if (availableStars < cost) {
      playGentleWobble(isMuted);
      if (!isMuted) {
        speakEnglish('Not enough stars yet! Keep learning to earn more!');
      }
      setPurchaseNotice(`Need ${cost - availableStars} more ⭐ for ${item.titleEn}!`);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = setTimeout(() => setPurchaseNotice(''), 2600);
      return;
    }

    if (itemType === 'coupon' || itemType === 'episode') {
      playVictoryFanfare(isMuted);
    } else {
      playSuccess(isMuted);
    }

    try {
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
    } catch {
      // ignore
    }

    if (!isMuted && item.voiceLineEn) {
      speakEnglish(item.voiceLineEn.replace(/Deniz/g, childName || 'Deniz'));
    }

    const normalizedKind = itemType === 'petItem' ? 'pet_item' : itemType;
    onPurchaseItem?.({
      kind: normalizedKind,
      itemId: item.id,
      costStars: cost,
      xpGain: item.xpGain || 0,
    });

    const remaining = Math.max(0, availableStars - cost);
    setPurchaseNotice(
      normalizedKind === 'pet_item'
        ? `🎉 Fed Sparky ${item.titleEn} (+${item.xpGain || 0} XP)! ⭐ ${remaining} left.`
        : `🎉 Unlocked ${item.titleEn}! ⭐ ${remaining} left.`
    );
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setPurchaseNotice(''), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Star Shop"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white border-4 border-amber-300 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-b-2 border-amber-300">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl">🛍️</span>
            <div>
              <h2 className="text-xl font-black text-slate-900 leading-tight">
                Star Shop
              </h2>
              <p className="text-xs font-bold text-slate-800">
                Spend your hard-earned stars on awesome rewards!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-900 text-amber-300 px-3.5 py-1.5 text-sm font-black shadow">
              ⭐ {availableStars} Stars
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl bg-white/80 hover:bg-white text-slate-900 font-extrabold px-3 py-1.5 text-sm shadow-sm transition cursor-pointer"
            >
              Close ✕
            </button>
          </div>
        </div>

        {/* 4-Tab Navigation */}
        <div className="flex flex-wrap gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setActiveTab(tab.id);
                }}
                className={`rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-amber-300 shadow'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {purchaseNotice && (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 px-4 py-2.5 text-xs sm:text-sm font-black text-center shadow-xs">
              {purchaseNotice}
            </div>
          )}

          {activeTab === 'stickers' && (
            <>
              {/* Backdrop Switcher */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <h3 className="text-sm font-black text-slate-800 mb-3">
                  🖼️ Scene Backdrops
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {V2_BACKDROPS.map((bd) => {
                    const isOwned = ownedBackdrops.has(bd.id);
                    const isSelected = activeBackdrop === bd.id;
                    const thumbUrl = getBackdropImageUrl(bd);
                    return (
                      <div
                        key={bd.id}
                        className={`rounded-2xl overflow-hidden border-2 flex flex-col justify-between ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50 shadow-sm'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className={`relative aspect-video w-full bg-gradient-to-br ${bd.bgClass} overflow-hidden`}>
                          {thumbUrl && (
                            <img
                              src={thumbUrl}
                              alt={bd.titleEn}
                              loading="lazy"
                              className="w-full h-full object-cover object-center"
                            />
                          )}
                        </div>
                        <div className="p-2.5 flex flex-col gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">{bd.emoji}</span>
                            <span className="text-xs font-extrabold text-slate-800 truncate">
                              {bd.titleEn}
                            </span>
                          </div>
                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => {
                                playTap(isMuted);
                                onSelectBackdrop?.(bd.id);
                              }}
                              className={`w-full rounded-xl py-1.5 text-xs font-extrabold transition cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-900 hover:bg-slate-800 text-white'
                              }`}
                            >
                              {isSelected ? '✓ Active' : 'Use Scene'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleBuy('backdrop', bd)}
                              className="w-full rounded-xl py-1.5 text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950 transition cursor-pointer"
                            >
                              Unlock ⭐ {bd.costStars}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Stickers Grid */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-black text-slate-800">
                    🌟 Collectible Stickers ({ownedStickers.size} / {V2_STICKERS.length})
                  </h3>
                  {onOpenStickerBook && (
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        onClose?.();
                        onOpenStickerBook();
                      }}
                      className="rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-3 py-1.5 text-xs shadow-xs transition cursor-pointer"
                    >
                      🎨 Open Full Sticker Book →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {V2_STICKERS.map((sticker) => {
                    const isOwned = ownedStickers.has(sticker.id);
                    const isPinned = pinnedIds.has(sticker.id);
                    const isUltra = sticker.costStars >= 350;
                    const rarityStyle = isUltra
                      ? 'bg-gradient-to-r from-amber-200 via-yellow-100 to-orange-200 text-amber-950 border-amber-500'
                      : RARITY_BADGE[sticker.rarity] || RARITY_BADGE.rare;

                    return (
                      <div
                        key={sticker.id}
                        className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 transition ${
                          isUltra
                            ? 'border-amber-500 bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 ring-2 ring-amber-300/70 shadow-md shadow-amber-200/60'
                            : isOwned
                            ? 'border-amber-300 bg-amber-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className={`text-4xl ${isUltra ? 'drop-shadow-sm animate-pulse' : ''}`}>{sticker.emoji}</span>
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${rarityStyle}`}
                          >
                            {isUltra ? '✨ ULTRA' : sticker.rarity}
                          </span>
                        </div>

                        <div>
                          <div className="text-sm font-extrabold text-slate-900">
                            {sticker.titleEn}
                          </div>
                          {sticker.dropDay && !isOwned && (
                            <div className="text-[11px] font-bold text-indigo-600">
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
                                  speakEnglish(sticker.voiceLineEn.replace(/Deniz/g, childName || 'Deniz'));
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
                                isPinned
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-900 hover:bg-slate-800 text-white'
                              }`}
                            >
                              {isPinned ? '📌 Pinned' : 'Pin to My Screen'}
                            </button>
                          </div>
                        ) : sticker.costStars > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleBuy('sticker', sticker)}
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
                            Day {sticker.dropDay} Drop
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'cinema' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {V2_PRAISE_EPISODES.map((ep) => {
                const isUnlocked = unlockedEpisodes.has(ep.id);
                return (
                  <div
                    key={ep.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                      isUnlocked
                        ? 'border-fuchsia-300 bg-fuchsia-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-4xl">{ep.emoji}</span>
                      <div>
                        <div className="text-xs font-black uppercase text-fuchsia-700">
                          Episode {ep.number} • Day {ep.unlockDay}
                        </div>
                        <h4 className="text-base font-black text-slate-900">
                          {ep.titleEn}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          4 animated scenes starring {childName || 'Deniz'}!
                        </p>
                      </div>
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          playTap(isMuted);
                          onOpenEpisode?.(ep.id);
                        }}
                        className="w-full rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold py-2 text-sm shadow transition cursor-pointer"
                      >
                        ▶ Watch Episode
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuy('episode', ep)}
                        className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-2 text-sm shadow transition cursor-pointer"
                      >
                        Early Unlock ⭐ {ep.costStars}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'pet' && (
            <div className="space-y-5">
              {/* Sparky Status Card */}
              <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-5xl">{petStage.emoji}</span>
                  <div>
                    <div className="text-xs font-black uppercase text-emerald-700">
                      Stage {petStage.stage} / {V2_PET_STAGES.length}
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                      {petStage.nameEn}
                    </h3>
                    <p className="text-xs font-bold text-slate-600">
                      {petStage.taglineEn.replace(/Deniz/g, childName || 'Deniz')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-emerald-700">
                    {petXp} XP
                  </div>
                  <div className="text-xs font-bold text-slate-500">
                    {nextStage
                      ? `${nextStage.xpRequired - petXp} XP to ${nextStage.nameEn}`
                      : 'Max Evolution Reached!'}
                  </div>
                </div>
              </div>

              {/* Pet Treats & Gear */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {V2_PET_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{item.emoji}</span>
                      <div>
                        <div className="text-sm font-black text-slate-900">
                          {item.titleEn}
                        </div>
                        <div className="text-xs font-bold text-emerald-600">
                          +{item.xpGain} Sparky XP
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuy('petItem', item)}
                      className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 text-xs shadow transition cursor-pointer"
                    >
                      Feed ⭐ {item.costStars}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {V2_FAMILY_COUPONS.map((coupon) => {
                const isRedeemed = activeCouponIds.has(coupon.id);
                return (
                  <div
                    key={coupon.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                      isRedeemed
                        ? 'border-amber-400 bg-amber-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-4xl">{coupon.emoji}</span>
                      <div>
                        <h4 className="text-base font-black text-slate-900">
                          {coupon.titleEn}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {coupon.descEn}
                        </p>
                      </div>
                    </div>

                    {isRedeemed ? (
                      <div className="rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-center py-2 text-xs font-black">
                        🎟️ Ticket Claimed! Show Mom or Dad!
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuy('coupon', coupon)}
                        className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-2 text-sm shadow transition cursor-pointer"
                      >
                        Claim Ticket ⭐ {coupon.costStars}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
