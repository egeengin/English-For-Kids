import React, { lazy, Suspense, useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Lock, Volume2, Award, Mic, Sparkles } from 'lucide-react';
import { speakEnglish } from '../utils/speech';
import { playSnap, playVictoryFanfare, playGentleWobble, playTap } from '../utils/soundEffects';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import { recordMasteredWord } from '../utils/reviewTracker';

const LegoWorkshop = lazy(() => import('./LegoWorkshop'));

const STICKER_BADGES = [
  {
    id: 'pilot',
    cost: 10,
    emoji: '👨‍✈️',
    title: 'Antalya Pilot',
    powerLines: [
      'I can fly to Antalya!',
      'I am a pilot on a big plane!',
      'Look at the blue sea from the sky!',
    ],
  },
  {
    id: 'dolphin',
    cost: 25,
    emoji: '🐬',
    title: 'Happy Dolphin',
    powerLines: [
      'Dolphins swim fast in the sea!',
      'The happy dolphin can jump high!',
      'I see two dolphins in the blue water!',
    ],
  },
  {
    id: 'dino',
    cost: 45,
    emoji: '🦖',
    title: 'Museum T-Rex',
    powerLines: [
      'The giant dinosaur lives in the museum!',
      'T-Rex has got very big white teeth!',
      'Dinosaur bones are super old and huge!',
    ],
  },
  {
    id: 'piano',
    cost: 70,
    emoji: '🎹',
    title: 'Piano Star',
    powerLines: [
      'I play a happy song on the piano!',
      'Listen to my fast piano music!',
      'I practice piano every day at home!',
    ],
  },
  {
    id: 'rocket',
    cost: 100,
    emoji: '🚀',
    title: 'Space Explorer',
    powerLines: [
      'Three, two, one, blast off to space!',
      'My red Lego rocket flies to Mars!',
      'I can see the bright stars and moon!',
    ],
  },
  {
    id: 'parrot',
    cost: 140,
    emoji: '🦜',
    title: 'Pirate Parrot',
    powerLines: [
      'We found the gold treasure chest!',
      'The green pirate parrot can talk!',
      'Look behind the tree for the treasure!',
    ],
  },
  {
    id: 'ferry',
    cost: 190,
    emoji: '⛴️',
    title: 'Bosphorus Captain',
    powerLines: [
      'Seagulls fly next to our ferry in Istanbul!',
      'Our big white ferry crosses the sea!',
      'I like drinking tea on the ferry boat!',
    ],
  },
  {
    id: 'party',
    cost: 250,
    emoji: '🎂',
    title: 'Ballorig Champion',
    powerLines: [
      'Happy birthday party in Ballorig Kerkrade!',
      'Let us jump in the colorful ball pit!',
      'Can I have a slice of birthday cake, please?',
    ],
  },
];

export default function StickerCollection({
  bricks = 0,
  cardLevels = {},
  onEvolveCard,
  onRewardEarned: _onRewardEarned,
  unlockedStages = { rocket: [1], racecar: [], castle: [] },
  onUnlockStage,
  unlockedAccessories = ['cap'],
  equippedAccessory = 'cap',
  onUnlockAccessory,
  onEquipAccessory,
  onNavigateToArena,
  isMuted = false,
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
}) {
  const [activeView, setActiveView] = useState('cards'); // 'cards' | 'builder'
  const [localLevels, setLocalLevels] = useState({});
  const [listeningBadgeId, setListeningBadgeId] = useState(null);
  const [statusByBadge, setStatusByBadge] = useState({});
  const listenerRef = useRef(null);
  const handledRef = useRef(false);
  const micSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      if (listenerRef.current) listenerRef.current.abort();
    };
  }, []);

  const getLevel = (badgeId) =>
    Math.min(3, Math.max(1, Number(cardLevels?.[badgeId] || localLevels[badgeId] || 1)));

  const unlockedBadges = STICKER_BADGES.filter((b) => bricks >= b.cost);
  const unlockedCount = unlockedBadges.length;
  const maxTotalEvolution = STICKER_BADGES.length * 3;
  const currentTotalEvolution = unlockedBadges.reduce((sum, b) => sum + getLevel(b.id), 0);
  const evolutionPct = Math.round((currentTotalEvolution / maxTotalEvolution) * 100);

  const celebrateMaxBadge = (badge) => {
    playVictoryFanfare(isMuted);
    try {
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    if (!isMuted) {
      speakEnglish(badge.powerLines[badge.powerLines.length - 1] || badge.title);
    }
  };

  const completeEvolution = (badge, currentLv, targetLine) => {
    const nextLv = Math.min(3, currentLv + 1);
    setLocalLevels((prev) => ({ ...prev, [badge.id]: nextLv }));
    if (onEvolveCard) onEvolveCard(badge.id, nextLv);
    recordMasteredWord(targetLine, badge.emoji);
    playVictoryFanfare(isMuted);
    try {
      confetti({ particleCount: nextLv === 3 ? 110 : 75, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    setStatusByBadge((prev) => ({
      ...prev,
      [badge.id]: {
        type: 'success',
        text: nextLv === 3 ? '👑 Legendary MAX Evolved!' : `✨ Silver Lv.${nextLv} Evolved!`,
      },
    }));
    if (!isMuted) {
      speakEnglish(nextLv === 3 ? `Max level! Legendary ${badge.title}!` : `Level up! Silver hero ${badge.title}!`);
    }
  };

  const handleStartEvolve = (badge) => {
    const currentLv = getLevel(badge.id);
    if (currentLv >= 3) return;
    const targetLine = badge.powerLines[currentLv - 1] || badge.powerLines[0];

    if (!micSupported) {
      setStatusByBadge((prev) => ({
        ...prev,
        [badge.id]: { type: 'fallback', text: 'Listen and tap "I said it ✓"!' },
      }));
      return;
    }

    if (listeningBadgeId === badge.id) {
      if (listenerRef.current) listenerRef.current.stop();
      setListeningBadgeId(null);
      return;
    }

    if (listenerRef.current) listenerRef.current.abort();
    playTap(isMuted);
    handledRef.current = false;
    setListeningBadgeId(badge.id);
    setStatusByBadge((prev) => ({
      ...prev,
      [badge.id]: { type: 'listening', text: '🎙️ Listening... Say the sentence!' },
    }));

    listenerRef.current = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript || handledRef.current) return;
        handledRef.current = true;
        setListeningBadgeId(null);

        const evalRes = await evaluateKidPronunciation({
          targetPhrase: targetLine,
          transcript,
          childName,
          childAge,
          geminiApiKey,
        });

        if (evalRes?.isAccepted) {
          completeEvolution(badge, currentLv, targetLine);
        } else {
          playGentleWobble(isMuted);
          setStatusByBadge((prev) => ({
            ...prev,
            [badge.id]: {
              type: 'retry',
              text: `Heard "${transcript}". Try again or tap ✓!`,
            },
          }));
        }
      },
      onError: () => {
        setListeningBadgeId(null);
        setStatusByBadge((prev) => ({
          ...prev,
          [badge.id]: {
            type: 'retry',
            text: 'No voice heard. Try again or tap ✓!',
          },
        }));
      },
      onEnd: () => {
        setListeningBadgeId(null);
      },
    });

    if (listenerRef.current) {
      listenerRef.current.start();
    } else {
      setListeningBadgeId(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 py-4 space-y-4">
      {/* Switcher: Hero Cards vs Lego Builder */}
      <div className="flex items-center justify-center gap-2.5 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap(isMuted);
            setActiveView('cards');
          }}
          className={`px-4 py-2 rounded-2xl border-2 font-display font-black text-xs sm:text-sm cursor-pointer transition ${
            activeView === 'cards'
              ? 'bg-amber-400 text-slate-950 border-amber-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
          }`}
        >
          🏆 Hero Badge Cards ({unlockedCount}/{STICKER_BADGES.length})
        </button>
        <button
          type="button"
          onClick={() => {
            playTap(isMuted);
            setActiveView('builder');
          }}
          className={`px-4 py-2 rounded-2xl border-2 font-display font-black text-xs sm:text-sm cursor-pointer transition ${
            activeView === 'builder'
              ? 'bg-blue-600 text-white border-blue-800 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
          }`}
        >
          🧱 Lego Builder ({bricks} Bricks)
        </button>
      </div>

      {activeView === 'builder' ? (
        <Suspense fallback={<div className="p-8 text-center font-display font-black text-slate-600">Loading Lego Builder...</div>}>
          <LegoWorkshop
            unlockedStages={unlockedStages}
            bricks={bricks}
            onUnlockStage={onUnlockStage || (() => {})}
            onNavigateToArena={onNavigateToArena || (() => {})}
            isMuted={isMuted}
            unlockedAccessories={unlockedAccessories}
            equippedAccessory={equippedAccessory}
            onUnlockAccessory={onUnlockAccessory || (() => {})}
            onEquipAccessory={onEquipAccessory || (() => {})}
            childName={childName}
          />
        </Suspense>
      ) : (
      <div className="bg-white rounded-3xl shadow-xl border-4 border-amber-200 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <Award className="w-7 h-7 text-amber-500" />
            <span>{childName}&apos;s Hero Cards ({unlockedCount}/{STICKER_BADGES.length})</span>
          </h2>
          <span className="px-4 py-1.5 rounded-full bg-amber-100 text-amber-950 font-black text-sm border-2 border-amber-300">
            🧱 {bricks} · ✨ {currentTotalEvolution}/{maxTotalEvolution}
          </span>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-600 mb-1">
            <span>Collection Power</span>
            <span>{evolutionPct}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-purple-500 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(4, evolutionPct)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STICKER_BADGES.map((badge) => {
            const isUnlocked = bricks >= badge.cost;
            const lv = getLevel(badge.id);
            const targetLine = badge.powerLines[lv - 1] || badge.powerLines[0];
            const isListeningThis = listeningBadgeId === badge.id;
            const status = statusByBadge[badge.id];

            if (!isUnlocked) {
              return (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => {
                    playSnap(isMuted);
                    if (!isMuted) {
                      speakEnglish(`Earn ${badge.cost} bricks to unlock ${badge.title}!`);
                    }
                  }}
                  className="p-5 rounded-3xl border-4 border-slate-200 bg-slate-100 opacity-75 hover:opacity-95 flex flex-col items-center justify-center text-center gap-2 transition cursor-pointer shadow-sm"
                >
                  <span className="text-5xl leading-none grayscale opacity-50">{badge.emoji}</span>
                  <div className="font-display font-black text-base text-slate-900 leading-tight">
                    {badge.title}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-black text-slate-600 bg-slate-200 px-2.5 py-0.5 rounded-full">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{badge.cost} 🧱</span>
                  </span>
                </button>
              );
            }

            const cardBorder =
              lv === 3
                ? 'bg-gradient-to-br from-amber-200 via-yellow-50 to-orange-100 border-amber-500 ring-4 ring-amber-300/70 shadow-xl shadow-amber-200/70'
                : lv === 2
                ? 'bg-gradient-to-br from-indigo-100 via-purple-50 to-white border-purple-500 ring-2 ring-purple-200 shadow-lg shadow-purple-100'
                : 'bg-gradient-to-b from-sky-50 to-white border-sky-300 shadow-md';

            const lvBadgeStyle =
              lv === 3
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                : lv === 2
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                : 'bg-sky-600 text-white';

            const avatarWrapStyle =
              lv === 3
                ? 'bg-gradient-to-tr from-amber-300 via-yellow-100 to-orange-200 border-4 border-amber-500 shadow-md'
                : lv === 2
                ? 'bg-gradient-to-tr from-purple-200 via-white to-indigo-100 border-4 border-purple-400 shadow-sm'
                : 'bg-white border-2 border-sky-200';

            const tierLabel = lv === 3 ? 'LEGENDARY' : lv === 2 ? 'SILVER' : 'BRONZE';

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-3xl border-4 flex flex-col justify-between text-center gap-2.5 transition-all duration-300 hover:-translate-y-0.5 ${cardBorder}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wide ${lvBadgeStyle}`}>
                    {lv === 3 ? '👑 MAX' : `Lv.${lv} ${tierLabel}`}
                  </span>
                  <div className="flex items-center gap-1" aria-label={`Level ${lv} of 3`}>
                    {[1, 2, 3].map((pip) => (
                      <span
                        key={pip}
                        className={`w-2.5 h-2.5 rounded-full border ${
                          pip <= lv
                            ? lv === 3
                              ? 'bg-amber-500 border-amber-700'
                              : lv === 2
                              ? 'bg-purple-500 border-purple-700'
                              : 'bg-sky-500 border-sky-700'
                            : 'bg-white/70 border-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <div className="relative mb-2">
                    {lv === 3 && (
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl drop-shadow-sm select-none">
                        👑
                      </span>
                    )}
                    {lv === 2 && (
                      <span className="absolute -top-2 -right-2 text-lg select-none">
                        ✨
                      </span>
                    )}
                    <div
                      className={`w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-300 ${avatarWrapStyle} ${
                        lv === 3 ? 'scale-105' : lv === 2 ? 'scale-100' : 'scale-95'
                      }`}
                    >
                      <span className={`${lv === 3 ? 'text-5xl' : 'text-4xl'} leading-none`}>
                        {badge.emoji}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-0.5 text-sm mb-1" aria-hidden="true">
                    {[1, 2, 3].map((s) => (
                      <span key={s} className={s <= lv ? 'opacity-100' : 'opacity-20 grayscale'}>
                        ⭐
                      </span>
                    ))}
                  </div>
                  <div className="font-display font-black text-base text-slate-900 leading-tight">
                    {badge.title}
                  </div>
                  <p className="mt-1.5 w-full text-xs font-bold text-slate-700 bg-white/85 border border-slate-200 rounded-xl px-2.5 py-1.5 leading-snug">
                    “{targetLine}”
                  </p>
                </div>

                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSnap(isMuted);
                        if (!isMuted) speakEnglish(targetLine);
                      }}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-blue-50 border-2 border-blue-200 text-blue-800 font-display font-black text-xs flex items-center justify-center gap-1 cursor-pointer flex-shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>

                    {lv < 3 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStartEvolve(badge)}
                          className={`flex-1 py-2 px-2.5 rounded-xl font-display font-black text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs ${
                            isListeningThis
                              ? 'bg-rose-500 text-white animate-pulse'
                              : 'bg-purple-600 hover:bg-purple-700 text-white'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>{isListeningThis ? 'Listening...' : 'Evolve'}</span>
                        </button>
                        {(!micSupported || status?.type === 'retry' || status?.type === 'fallback') && (
                          <button
                            type="button"
                            onClick={() => completeEvolution(badge, lv, targetLine)}
                            className="py-2 px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-xs cursor-pointer"
                            title="I said it ✓"
                          >
                            ✓
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => celebrateMaxBadge(badge)}
                        className="flex-1 py-2 px-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-amber-950 font-black text-xs inline-flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Celebrate!</span>
                      </button>
                    )}
                  </div>

                  {status?.text && (
                    <div
                      className={`text-[11px] font-bold px-2 py-1 rounded-lg ${
                        status.type === 'success'
                          ? 'bg-emerald-100 text-emerald-900'
                          : status.type === 'listening'
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {status.text}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}
