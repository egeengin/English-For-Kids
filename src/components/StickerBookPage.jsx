import React, { useState, useEffect, useRef, useMemo } from 'react';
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
import {
  STICKER_SCALE_MAP,
  isUltraSticker,
  personalizeStickerLine,
  clampStageCoord,
  getStickerProgressStats,
  filterStickers,
  sortStickers,
  getAutoArrangeLayout,
  buildSceneStoryEn,
  pickStickerQuizRound,
  getBackdropImageUrl,
  renderSceneSnapshotCanvas,
} from '../utils/stickerBookHelpers';
import SceneBackdropDecor from './SceneBackdropDecor';

const FILTERS = [
  { id: 'all', label: '🌟 All' },
  { id: 'owned', label: '✅ My Stickers' },
  { id: 'placed', label: '📌 On Scene' },
  { id: 'shop', label: '🛍️ Shop (⭐)' },
  { id: 'drops', label: '🎁 Drops' },
  { id: 'ultra', label: '✨ Ultra' },
];

const RARITY_BADGE = {
  starter: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  rare: 'bg-sky-100 text-sky-800 border-sky-300',
  epic: 'bg-purple-100 text-purple-800 border-purple-300',
  legendary: 'bg-amber-100 text-amber-900 border-amber-400',
};

const MAX_QUIZ_BONUS_STARS = 10;

export default function StickerBookPage({
  childName = 'Deniz',
  v2Journey = {},
  availableStars = 0,
  isMuted = false,
  onPurchaseItem,
  onTogglePinSticker,
  onMoveSticker,
  onUpdateStickerTransform,
  onReplacePlacedStickers,
  onSelectBackdrop,
  onRewardEarned,
  onGrantPetXp,
  onOpenStarShop,
}) {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [bouncingId, setBouncingId] = useState(null);
  const [partyActive, setPartyActive] = useState(false);
  const [petBouncing, setPetBouncing] = useState(false);
  const [notice, setNotice] = useState('');
  const [speechBubble, setSpeechBubble] = useState(null); // { emoji, title, line }
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [dragState, setDragState] = useState(null); // { id, x, y }
  const [quizActive, setQuizActive] = useState(false);
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizStatus, setQuizStatus] = useState(null); // null | 'correct' | 'wrong'
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizRewardsGiven, setQuizRewardsGiven] = useState(0);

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
    noticeTimerRef.current = setTimeout(() => setNotice(''), 3000);
  };

  const ownedList = useMemo(
    () => (Array.isArray(v2Journey.ownedStickers) ? v2Journey.ownedStickers : []),
    [v2Journey.ownedStickers]
  );
  const ownedSet = useMemo(() => new Set(ownedList), [ownedList]);
  const ownedStickerObjects = useMemo(
    () => V2_STICKERS.filter((s) => ownedSet.has(s.id)),
    [ownedSet]
  );
  const placedMap = useMemo(
    () =>
      v2Journey.placedStickers && typeof v2Journey.placedStickers === 'object'
        ? v2Journey.placedStickers
        : {},
    [v2Journey.placedStickers]
  );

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

  const placedEntries = useMemo(
    () =>
      Object.entries(placedMap).map(([id, pos]) => ({
        id,
        x: Number(pos?.x ?? 50),
        y: Number(pos?.y ?? 50),
        scale: pos?.scale || 'md',
        flip: Boolean(pos?.flip),
      })),
    [placedMap]
  );

  const stats = useMemo(
    () => getStickerProgressStats(ownedList, V2_STICKERS),
    [ownedList]
  );

  const filteredStickers = useMemo(() => {
    const filtered = filterStickers(V2_STICKERS, {
      filter,
      query: searchQuery,
      ownedSet,
      placedMap,
    });
    return sortStickers(filtered, sortBy);
  }, [filter, searchQuery, ownedSet, placedMap, sortBy]);

  const selectedPin = selectedStickerId ? placedMap[selectedStickerId] : null;
  const selectedSticker = selectedStickerId
    ? V2_STICKERS.find((s) => s.id === selectedStickerId)
    : null;

  const quizRound = useMemo(
    () =>
      quizActive
        ? pickStickerQuizRound(ownedStickerObjects, quizSeed, childName)
        : null,
    [quizActive, ownedStickerObjects, quizSeed, childName]
  );

  const speakSticker = (sticker) => {
    if (!sticker) return;
    const line = personalizeStickerLine(sticker.voiceLineEn || sticker.titleEn, childName);
    setSpeechBubble({ emoji: sticker.emoji, title: sticker.titleEn, line });
    playCartoonSfx(sticker.sfx || 'pop', isMuted);
    if (!isMuted) speakEnglish(line);
  };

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
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
    } catch {
      // ignore
    }
    const line = personalizeStickerLine(sticker.voiceLineEn, childName);
    setSpeechBubble({ emoji: sticker.emoji, title: sticker.titleEn, line });
    if (!isMuted && line) speakEnglish(line);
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

  const saveUndo = () => {
    setUndoSnapshot(JSON.parse(JSON.stringify(placedMap)));
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    playTap(isMuted);
    if (onReplacePlacedStickers) {
      onReplacePlacedStickers(undoSnapshot);
    } else {
      Object.entries(undoSnapshot).forEach(([id, pos]) => {
        onMoveSticker?.(id, pos);
      });
    }
    setUndoSnapshot(null);
    showNotice('↩️ Undid last scene change!');
  };

  const handleFunArrange = () => {
    if (placedEntries.length === 0) return;
    saveUndo();
    playTap(isMuted);
    const nextMap = getAutoArrangeLayout(
      placedEntries.map((e) => e.id),
      placedMap
    );
    if (onReplacePlacedStickers) {
      onReplacePlacedStickers(nextMap);
    } else {
      Object.entries(nextMap).forEach(([id, pos]) => onMoveSticker?.(id, pos));
    }
    showNotice('🎲 Neatly arranged your stickers!');
  };

  const handlePlaceAllOwned = () => {
    if (ownedStickerObjects.length === 0) return;
    saveUndo();
    playSuccess(isMuted);
    const nextMap = getAutoArrangeLayout(
      ownedStickerObjects.slice(0, 12).map((s) => s.id),
      placedMap
    );
    if (onReplacePlacedStickers) {
      onReplacePlacedStickers(nextMap);
    } else {
      Object.entries(nextMap).forEach(([id, pos]) => onMoveSticker?.(id, pos));
    }
    showNotice(`✨ Placed ${Math.min(12, ownedStickerObjects.length)} favorite stickers on your scene!`);
  };

  const handleClearScene = () => {
    if (placedEntries.length === 0) return;
    saveUndo();
    playTap(isMuted);
    setSelectedStickerId(null);
    if (onReplacePlacedStickers) {
      onReplacePlacedStickers({});
    } else {
      placedEntries.forEach((e) => onTogglePinSticker?.(e.id));
    }
    showNotice('🧹 Scene cleared! Tap Undo to bring everything back.');
  };

  const handleTellStory = () => {
    const story = buildSceneStoryEn({
      backdropTitle: backdrop.titleEn,
      placedIds: placedEntries.map((e) => e.id),
      stickers: V2_STICKERS,
      childName,
    });
    playTap(isMuted);
    setSpeechBubble({ emoji: '📖', title: 'Scene Story', line: story });
    if (!isMuted) speakEnglish(story);
  };

  const handleSaveSnapshot = () => {
    const finalize = (backdropImage = null) => {
      const dataUrl = renderSceneSnapshotCanvas({
        backdrop,
        backdropImage,
        petStage,
        placedEntries,
        stickers: V2_STICKERS,
        childName,
      });
      if (!dataUrl) {
        showNotice('Could not save postcard on this device.');
        return;
      }
      playSuccess(isMuted);
      try {
        const link = document.createElement('a');
        link.download = `${(childName || 'deniz').toLowerCase()}-${backdrop.id}-scene.png`;
        link.href = dataUrl;
        link.click();
        showNotice('📸 Saved your sticker scene postcard!');
      } catch {
        showNotice('📸 Postcard ready!');
      }
    };

    const url = getBackdropImageUrl(backdrop);
    if (!url || typeof Image === 'undefined') {
      finalize(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finalize(img);
    img.onerror = () => finalize(null);
    img.src = url;
  };

  const handleStickerParty = () => {
    playSuccess(isMuted);
    setPartyActive(true);
    setTimeout(() => setPartyActive(false), 900);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.55 } });
    } catch {
      // ignore
    }
    const line = `Sticker party time, ${childName || 'Deniz'}!`;
    setSpeechBubble({ emoji: '🎉', title: 'Sticker Party', line });
    if (!isMuted) speakEnglish(line);
  };

  const handleStartQuiz = () => {
    if (ownedStickerObjects.length < 2) {
      showNotice('Unlock at least 2 stickers to play Find the Sticker!');
      return;
    }
    const nextSeed = quizSeed + 1;
    setQuizSeed(nextSeed);
    setQuizStatus(null);
    setQuizActive(true);
    const round = pickStickerQuizRound(ownedStickerObjects, nextSeed, childName);
    if (round && !isMuted) {
      speakEnglish(round.promptEn);
    }
  };

  const handleAnswerQuiz = (optionSticker) => {
    if (!quizRound || quizStatus === 'correct') return;
    if (optionSticker.id === quizRound.target.id) {
      playSuccess(isMuted);
      setQuizStatus('correct');
      setQuizStreak((s) => s + 1);
      speakSticker(quizRound.target);
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.55 } });
      } catch {
        // ignore
      }
      if (quizRewardsGiven < MAX_QUIZ_BONUS_STARS) {
        setQuizRewardsGiven((n) => n + 1);
        onRewardEarned?.({
          stars: 1,
          bricks: 0,
          gameName: 'Sticker Listening Quest',
          word: { word: quizRound.target.titleEn, emoji: quizRound.target.emoji, tr: '' },
        });
        onGrantPetXp?.(2);
      }
      showNotice(`🎉 Found ${quizRound.target.titleEn}!${quizRewardsGiven < MAX_QUIZ_BONUS_STARS ? ' +1 ⭐ +2 Sparky XP' : ''}`);
    } else {
      playGentleWobble(isMuted);
      setQuizStreak(0);
      setQuizStatus('wrong');
      if (!isMuted) {
        speakEnglish(`That is ${optionSticker.titleEn}. Find ${quizRound.target.titleEn}!`);
      }
    }
  };

  const handleStageKeyDown = (e) => {
    if (!selectedStickerId || !selectedPin) return;
    const step = e.shiftKey ? 8 : 3;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;
    e.preventDefault();
    onMoveSticker?.(selectedStickerId, {
      x: clampStageCoord((selectedPin.x ?? 50) + dx, 'x'),
      y: clampStageCoord((selectedPin.y ?? 50) + dy, 'y'),
    });
  };

  const handlePointerDown = (e, pin) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
    dragStartRef.current = {
      id: pin.id,
      clientX: e.clientX,
      clientY: e.clientY,
      moved: false,
    };
    setDragState({ id: pin.id, x: pin.x, y: pin.y });
  };

  const handlePointerMove = (e) => {
    if (!dragState || !stageRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.clientX);
    const dy = Math.abs(e.clientY - dragStartRef.current.clientY);
    if (dx > 5 || dy > 5) {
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
    if (dragStartRef.current.moved) {
      saveUndo();
      onMoveSticker?.(dragState.id, { x: dragState.x, y: dragState.y });
      setSelectedStickerId(dragState.id);
    }
    setDragState(null);
  };

  const handleTransform = (patch) => {
    if (!selectedStickerId || !selectedPin) return;
    playTap(isMuted);
    if (onUpdateStickerTransform) {
      onUpdateStickerTransform(selectedStickerId, patch);
    } else if (onReplacePlacedStickers) {
      onReplacePlacedStickers({
        ...placedMap,
        [selectedStickerId]: { ...selectedPin, ...patch },
      });
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-5 pb-16">
      {/* Page Header + Collection Progress */}
      <div className="bg-white rounded-3xl border-2 border-amber-300 px-5 py-4 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl sm:text-4xl">🎨</span>
            <div>
              <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight">
                {childName}&apos;s Sticker Book
              </h1>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Build your scene, tap stickers to hear English, and play Find the Sticker!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-100 border border-sky-300 text-sky-900 px-3 py-1.5 text-xs font-black">
              🌟 {stats.owned} / {stats.total} ({stats.pct}%)
            </span>
            <span className="rounded-full bg-slate-900 text-amber-300 px-3.5 py-1.5 text-xs sm:text-sm font-black shadow-xs">
              ⭐ {availableStars} Stars
            </span>
            <button
              type="button"
              onClick={handleStartQuiz}
              className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-display font-black px-3.5 py-2 text-xs sm:text-sm shadow-xs transition cursor-pointer"
            >
              🎯 Find the Sticker!
            </button>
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

        {/* Visual Progress Bar & Rarity Breakdown */}
        <div className="space-y-1.5">
          <div className="w-full h-3 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-sky-500 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(3, stats.pct)}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-extrabold text-slate-600">
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
              Starter {stats.byRarity.starter.owned}/{stats.byRarity.starter.total}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800">
              Rare {stats.byRarity.rare.owned}/{stats.byRarity.rare.total}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800">
              Epic {stats.byRarity.epic.owned}/{stats.byRarity.epic.total}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900">
              Legendary {stats.byRarity.legendary.owned}/{stats.byRarity.legendary.total}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-400 text-amber-950" title="Ultra stickers are included inside Legendary">
              (incl. ✨ Ultra {stats.byRarity.ultra.owned}/{stats.byRarity.ultra.total})
            </span>
          </div>
        </div>
      </div>

      {/* Optional Find-The-Sticker English Listening Quiz */}
      {quizActive && quizRound && (
        <section
          aria-label="Find the Sticker Listening Game"
          className="rounded-3xl border-4 border-indigo-400 bg-gradient-to-br from-indigo-50 via-sky-50 to-white p-4 sm:p-5 shadow-lg space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-indigo-600 text-white text-[11px] font-black px-2.5 py-0.5 uppercase">
                🎯 Sticker Listening Quest {quizStreak > 0 ? `• 🔥 ${quizStreak}` : ''}
              </span>
              <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 mt-1">
                {quizRound.promptEn}
              </h2>
              <p className="text-xs font-bold text-indigo-700">
                Clue: &ldquo;{quizRound.clueEn}&rdquo;
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!isMuted) speakEnglish(`${quizRound.promptEn} ${quizRound.clueEn}`);
                }}
                className="rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs px-3 py-2 cursor-pointer"
              >
                🔊 Hear Clue
              </button>
              <button
                type="button"
                onClick={() => setQuizActive(false)}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs px-3 py-2 cursor-pointer"
              >
                Close ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {quizRound.options.map((opt) => {
              const isSolvedTarget = quizStatus === 'correct' && opt.id === quizRound.target.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAnswerQuiz(opt)}
                  className={`rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                    isSolvedTarget
                      ? 'bg-emerald-100 border-emerald-500 scale-105 shadow-md'
                      : 'bg-white hover:bg-indigo-50 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span className="text-4xl sm:text-5xl">{opt.emoji}</span>
                  <span className="text-xs font-black text-slate-800">{opt.titleEn}</span>
                </button>
              );
            })}
          </div>

          {quizStatus === 'correct' && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-300 rounded-2xl px-4 py-2">
              <span className="text-xs sm:text-sm font-black text-emerald-900">
                ✓ Awesome! You found {quizRound.target.titleEn}!
              </span>
              <button
                type="button"
                onClick={handleStartQuiz}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-1.5 cursor-pointer"
              >
                Next Sticker →
              </button>
            </div>
          )}
          {quizStatus === 'wrong' && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-2 text-xs font-bold text-amber-900">
              Good try! Tap &ldquo;Hear Clue&rdquo; and try again!
            </div>
          )}
        </section>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 px-4 py-2.5 text-xs sm:text-sm font-black text-center shadow-xs"
        >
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
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          onClick={() => setSelectedStickerId(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-72 sm:h-96 select-none overflow-hidden touch-none outline-none"
        >
          <SceneBackdropDecor backdropId={backdrop.id} />

          {/* Speech Bubble Bar for Reading + Listening Practice */}
          {speechBubble && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-30 max-w-[92%] rounded-2xl bg-white/95 border-2 border-amber-300 shadow-lg px-4 py-2 flex items-center gap-2.5"
            >
              <span className="text-2xl shrink-0">{speechBubble.emoji}</span>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-700">
                  {speechBubble.title}
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                  {speechBubble.line}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isMuted) speakEnglish(speechBubble.line);
                }}
                aria-label="Replay spoken sentence"
                className="shrink-0 rounded-xl bg-sky-100 hover:bg-sky-200 px-2.5 py-1 text-xs font-black text-sky-900 cursor-pointer"
              >
                🔊
              </button>
              <button
                type="button"
                onClick={() => setSpeechBubble(null)}
                aria-label="Close speech bubble"
                className="shrink-0 text-slate-400 hover:text-slate-700 font-black text-xs px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Sparky Pet */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPetBouncing(true);
              setTimeout(() => setPetBouncing(false), 600);
              playSuccess(isMuted);
              const line = personalizeStickerLine(petStage.taglineEn, childName);
              setSpeechBubble({ emoji: petStage.emoji, title: `${petStage.nameEn} (Stage ${petStage.stage}/${V2_PET_STAGES.length})`, line });
              if (!isMuted) {
                speakEnglish(`${petStage.nameEn} says: ${line}`);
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
              <div className="text-[10px] font-bold opacity-80">
                Stage {petStage.stage} / {V2_PET_STAGES.length}
              </div>
              <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden mt-0.5">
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
              <p className="text-sm font-black bg-white/80 backdrop-blur-xs rounded-2xl px-4 py-2 shadow-xs">
                Tap &ldquo;Place on Scene&rdquo; below or &ldquo;✨ Place All&rdquo; to decorate!
              </p>
            </div>
          ) : (
            placedEntries.map((pin) => {
              const sticker = V2_STICKERS.find((s) => s.id === pin.id);
              if (!sticker) return null;
              const isDraggingThis = dragState?.id === sticker.id;
              const posX = isDraggingThis ? dragState.x : pin.x;
              const posY = isDraggingThis ? dragState.y : pin.y;
              const isSelected = selectedStickerId === sticker.id;
              const isBouncing = partyActive || bouncingId === sticker.id;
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
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragStartRef.current.moved) {
                      dragStartRef.current.moved = false;
                      return;
                    }
                    setSelectedStickerId(sticker.id);
                    setBouncingId(sticker.id);
                    setTimeout(() => setBouncingId(null), 650);
                    speakSticker(sticker);
                  }}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: `translate(-50%, -50%) scale(${effectiveScale}) ${
                      isBouncing ? 'rotate(-6deg)' : ''
                    }`,
                  }}
                  className={`absolute z-10 flex flex-col items-center justify-center rounded-2xl p-2 transition-transform duration-150 cursor-grab active:cursor-grabbing touch-none ${
                    isSelected
                      ? 'ring-4 ring-amber-400 bg-white/30 shadow-lg z-20'
                      : 'hover:bg-white/25'
                  }`}
                >
                  <span
                    className="text-4xl sm:text-5xl drop-shadow-md"
                    style={{ transform: `scaleX(${flipX})` }}
                  >
                    {sticker.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full mt-1 shadow-xs whitespace-nowrap ${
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

        {/* Selected Sticker Quick Customization Toolbar */}
        {selectedSticker && selectedPin && (
          <div className="bg-amber-50 border-t border-amber-300 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black text-slate-900">
              <span className="text-lg">{selectedSticker.emoji}</span>
              <span>{selectedSticker.titleEn}</span>
              <span className="text-[11px] font-bold text-slate-500 hidden sm:inline">
                (Use arrow keys or drag!)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakSticker(selectedSticker)}
                className="rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 px-2.5 py-1 text-xs font-extrabold cursor-pointer"
              >
                🔊 Speak
              </button>
              {['sm', 'md', 'lg'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleTransform({ scale: sz })}
                  className={`rounded-lg px-2 py-1 text-xs font-extrabold border cursor-pointer ${
                    (selectedPin.scale || 'md') === sz
                      ? 'bg-slate-900 text-amber-300 border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {sz.toUpperCase()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleTransform({ flip: !selectedPin.flip })}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold border cursor-pointer ${
                  selectedPin.flip
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                ↔ Flip
              </button>
              <button
                type="button"
                onClick={() => {
                  saveUndo();
                  playTap(isMuted);
                  onTogglePinSticker?.(selectedSticker.id);
                  setSelectedStickerId(null);
                }}
                className="rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 text-xs font-extrabold cursor-pointer"
              >
                ✕ Remove
              </button>
            </div>
          </div>
        )}

        {/* Stage Controls & Backdrop Switcher */}
        <div className="bg-white/95 backdrop-blur-xs border-t border-black/10 px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {V2_BACKDROPS.map((bd) => {
              const isOwned = ownedBackdrops.has(bd.id);
              const isActive = activeBackdropId === bd.id;
              const thumbUrl = getBackdropImageUrl(bd);
              return (
                <button
                  key={bd.id}
                  type="button"
                  onClick={() => {
                    if (isOwned) {
                      playTap(isMuted);
                      onSelectBackdrop?.(bd.id);
                    } else {
                      handleBuyBackdrop(bd);
                    }
                  }}
                  className={`group relative rounded-2xl overflow-hidden border-2 text-left transition cursor-pointer ${
                    isActive
                      ? 'border-emerald-600 ring-2 ring-emerald-300 shadow-md scale-[1.02]'
                      : isOwned
                      ? 'border-slate-200 hover:border-sky-400'
                      : 'border-amber-300 hover:border-amber-500'
                  }`}
                >
                  <div className={`relative aspect-video w-full bg-gradient-to-br ${bd.bgClass} overflow-hidden`}>
                    {thumbUrl && (
                      <img
                        src={thumbUrl}
                        alt={bd.titleEn}
                        loading="lazy"
                        className={`w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-105 ${
                          !isOwned ? 'opacity-80' : ''
                        }`}
                      />
                    )}
                    {isActive && (
                      <span className="absolute top-1 right-1 rounded-full bg-emerald-600 text-white text-[10px] font-black px-1.5 py-0.5 shadow">
                        ✓
                      </span>
                    )}
                    {!isOwned && (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                        <span className="rounded-full bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 shadow">
                          🔒 ⭐ {bd.costStars}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className={`px-2 py-1 text-[11px] font-extrabold truncate ${
                    isActive ? 'bg-emerald-600 text-white' : 'bg-white text-slate-800'
                  }`}>
                    {bd.emoji} {bd.titleEn}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handlePlaceAllOwned}
                className="rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 font-extrabold px-2.5 py-1.5 text-xs border border-sky-200 transition cursor-pointer"
              >
                ✨ Place All
              </button>
              <button
                type="button"
                onClick={handleFunArrange}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold px-2.5 py-1.5 text-xs border border-slate-200 transition cursor-pointer"
              >
                🎲 Fun Arrange
              </button>
              {undoSnapshot && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold px-2.5 py-1.5 text-xs border border-amber-300 transition cursor-pointer"
                >
                  ↩️ Undo
                </button>
              )}
              {placedEntries.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearScene}
                  className="rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-extrabold px-2.5 py-1.5 text-xs border border-rose-200 transition cursor-pointer"
                >
                  🧹 Clear
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleTellStory}
                className="rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-extrabold px-3 py-1.5 text-xs border border-indigo-200 transition cursor-pointer"
              >
                📖 Tell Story
              </button>
              <button
                type="button"
                onClick={handleSaveSnapshot}
                className="rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-extrabold px-3 py-1.5 text-xs border border-emerald-200 transition cursor-pointer"
              >
                📸 Save Card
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
        </div>
      </section>

      {/* Collectible Sticker Album */}
      <section className="bg-white rounded-3xl border-2 border-slate-200 p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-black text-lg sm:text-xl text-slate-900">
            📒 Sticker Album ({filteredStickers.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search stickers..."
              aria-label="Search stickers"
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 w-40 sm:w-48"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort stickers"
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
            >
              <option value="default">Sort: Default</option>
              <option value="rarity">Sort: Rarity</option>
              <option value="price-asc">Sort: Price ↑</option>
              <option value="price-desc">Sort: Price ↓</option>
              <option value="name">Sort: A–Z</option>
            </select>
          </div>
        </div>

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

        {filteredStickers.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 p-8 text-center">
            <p className="text-sm font-black text-slate-500">
              No stickers match that filter yet!
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 rounded-xl bg-slate-900 text-white text-xs font-black px-4 py-2 cursor-pointer"
            >
              Show All Stickers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {filteredStickers.map((sticker) => {
              const isOwned = ownedSet.has(sticker.id);
              const isPlaced = Boolean(placedMap[sticker.id]);
              const isUltra = isUltraSticker(sticker);
              const rarityStyle = isUltra
                ? 'bg-gradient-to-r from-amber-200 via-yellow-100 to-orange-200 text-amber-950 border-amber-500'
                : RARITY_BADGE[sticker.rarity] || RARITY_BADGE.rare;

              return (
                <div
                  key={sticker.id}
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 transition ${
                    isUltra
                      ? 'border-amber-500 bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 ring-2 ring-amber-300/60 shadow-md'
                      : isOwned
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
                      {isUltra ? '✨ ULTRA' : sticker.rarity}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {sticker.titleEn}
                    </div>
                    {isOwned && sticker.voiceLineEn && (
                      <p className="text-[11px] font-semibold text-slate-600 line-clamp-2 mt-0.5">
                        &ldquo;{personalizeStickerLine(sticker.voiceLineEn, childName)}&rdquo;
                      </p>
                    )}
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
                        onClick={() => speakSticker(sticker)}
                        className="rounded-xl bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                        title="Play sticker sound"
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          saveUndo();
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
        )}
      </section>
    </div>
  );
}
