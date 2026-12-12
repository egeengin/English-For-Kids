import React, { useEffect, useState, useRef, useCallback } from 'react';
import { V2_PRAISE_EPISODES } from '../data/v2RewardsData';
import { speakEnglish, stopSpeech } from '../utils/speech';
import { playTap, playVictoryFanfare, playStarSparkle } from '../utils/soundEffects';

const SCENE_DURATION_MS = 6500;

const THEME_GRADIENTS = {
  sunrise: 'from-amber-400 via-orange-400 to-rose-500',
  sparkle: 'from-violet-600 via-fuchsia-500 to-pink-500',
  dragon: 'from-emerald-500 via-teal-500 to-cyan-600',
  trophy: 'from-yellow-400 via-amber-500 to-orange-500',
  arena: 'from-orange-500 via-amber-500 to-red-500',
  bounce: 'from-sky-500 via-blue-500 to-indigo-600',
  swish: 'from-rose-500 via-orange-500 to-amber-400',
  stage: 'from-purple-700 via-fuchsia-600 to-rose-500',
  music: 'from-pink-500 via-purple-500 to-indigo-500',
  builder: 'from-sky-400 via-cyan-500 to-emerald-500',
  space: 'from-slate-900 via-indigo-900 to-purple-900',
  moon: 'from-indigo-900 via-blue-800 to-slate-900',
  turbo: 'from-cyan-500 via-blue-600 to-violet-700',
  castle: 'from-fuchsia-600 via-purple-600 to-indigo-700',
  crown: 'from-amber-500 via-yellow-400 to-rose-500',
};

export default function DenizPraiseVideoModal({
  isOpen,
  onClose,
  episodes = V2_PRAISE_EPISODES,
  unlockedEpisodes = ['ep-1'],
  initialEpisodeId = 'ep-1',
  childName = 'Deniz',
  isMuted = false,
}) {
  const episodeList = episodes && episodes.length > 0 ? episodes : V2_PRAISE_EPISODES;
  const unlockedSet = new Set(Array.isArray(unlockedEpisodes) ? unlockedEpisodes : ['ep-1']);

  const [activeEpId, setActiveEpId] = useState(initialEpisodeId || 'ep-1');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progressPct, setProgressPct] = useState(0);

  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const sceneStartRef = useRef(Date.now());

  const activeEpisode =
    episodeList.find((ep) => ep.id === activeEpId) || episodeList[0];
  const scenes = activeEpisode?.scenes || [];
  const currentScene = scenes[sceneIdx] || scenes[0];

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
  }, []);

  // Sync initialEpisodeId when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveEpId(initialEpisodeId || 'ep-1');
      setSceneIdx(0);
      setIsPlaying(true);
      setProgressPct(0);
    } else {
      clearTimers();
      stopSpeech();
    }
  }, [isOpen, initialEpisodeId, clearTimers]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, [clearTimers]);

  // Play scene audio & advance timeline
  useEffect(() => {
    if (!isOpen || !currentScene) return;

    clearTimers();
    stopSpeech();

    if (!isPlaying) {
      return;
    }

    const personalizedNarration = currentScene.narrationEn.replace(
      /Deniz/g,
      childName || 'Deniz'
    );

    if (sceneIdx === scenes.length - 1) {
      playVictoryFanfare(isMuted);
    } else {
      playStarSparkle(isMuted);
    }

    if (!isMuted) {
      speakEnglish(personalizedNarration);
    }

    sceneStartRef.current = Date.now();
    setProgressPct(0);

    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - sceneStartRef.current;
      const pct = Math.min(100, Math.round((elapsed / SCENE_DURATION_MS) * 100));
      setProgressPct(pct);
    }, 100);

    timerRef.current = setTimeout(() => {
      if (sceneIdx < scenes.length - 1) {
        setSceneIdx((prev) => prev + 1);
      } else {
        setIsPlaying(false);
        setProgressPct(100);
      }
    }, SCENE_DURATION_MS);

    return () => {
      clearTimers();
    };
  }, [isOpen, activeEpId, sceneIdx, isPlaying, isMuted, childName, currentScene, scenes.length, clearTimers]);

  if (!isOpen || !activeEpisode || !currentScene) return null;

  const handleClose = () => {
    clearTimers();
    stopSpeech();
    playTap(isMuted);
    onClose?.();
  };

  const handleTogglePlay = () => {
    playTap(isMuted);
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      if (sceneIdx >= scenes.length - 1 && progressPct >= 100) {
        setSceneIdx(0);
      }
      setIsPlaying(true);
    }
  };

  const handleReplay = () => {
    playTap(isMuted);
    stopSpeech();
    setSceneIdx(0);
    setProgressPct(0);
    setIsPlaying(true);
  };

  const handleSelectEpisode = (ep) => {
    if (!unlockedSet.has(ep.id)) return;
    playTap(isMuted);
    stopSpeech();
    setActiveEpId(ep.id);
    setSceneIdx(0);
    setProgressPct(0);
    setIsPlaying(true);
  };

  const handleSelectScene = (idx) => {
    playTap(isMuted);
    stopSpeech();
    setSceneIdx(idx);
    setProgressPct(0);
    setIsPlaying(true);
  };

  const gradientClass =
    THEME_GRADIENTS[currentScene.stageTheme] || 'from-indigo-600 via-purple-600 to-pink-500';
  const personalizedNarration = currentScene.narrationEn.replace(
    /Deniz/g,
    childName || 'Deniz'
  );
  const personalizedHeadline = currentScene.headlineEn.replace(
    /Deniz/g,
    childName || 'Deniz'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Deniz Praise Cinema"
    >
      <style>{`
        @keyframes cinemaFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.06); }
        }
        @keyframes cinemaPulseGlow {
          0%, 100% { opacity: 0.45; transform: scale(0.95); }
          50% { opacity: 0.85; transform: scale(1.08); }
        }
        .cinema-float {
          animation: cinemaFloat 2.8s ease-in-out infinite;
        }
        .cinema-glow {
          animation: cinemaPulseGlow 3.2s ease-in-out infinite;
        }
      `}</style>

      <div className="w-full max-w-4xl rounded-3xl bg-slate-900 border-2 border-amber-400/50 shadow-2xl overflow-hidden text-white">
        {/* Top Cinema Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{activeEpisode.emoji}</span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-amber-300">
                {childName} Praise Cinema
              </h2>
              <p className="text-xs text-slate-300 font-semibold">
                Episode {activeEpisode.number}: {activeEpisode.titleEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-200 transition cursor-pointer"
          >
            Close ✕
          </button>
        </div>

        {/* 16:9 Widescreen Stage */}
        <div className="p-3 sm:p-5">
          <div
            className={`relative w-full aspect-video rounded-2xl bg-gradient-to-br ${gradientClass} overflow-hidden shadow-inner border-2 border-white/20 flex flex-col justify-between p-4 sm:p-8`}
          >
            {/* Decorative Animated SVG Stars */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none cinema-glow"
              viewBox="0 0 800 450"
              fill="none"
            >
              <circle cx="90" cy="80" r="4" fill="white" fillOpacity="0.6" />
              <circle cx="710" cy="95" r="5" fill="white" fillOpacity="0.7" />
              <circle cx="150" cy="360" r="3" fill="white" fillOpacity="0.5" />
              <circle cx="660" cy="340" r="6" fill="white" fillOpacity="0.5" />
              <path
                d="M400 35 L406 52 L424 52 L410 62 L415 79 L400 69 L385 79 L390 62 L376 52 L394 52 Z"
                fill="white"
                fillOpacity="0.22"
              />
            </svg>

            {/* Scene Badge */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-sm px-3 py-1 text-xs font-extrabold tracking-wider uppercase text-amber-200 border border-white/15">
                🎬 {currentScene.badgeText}
              </span>
              <span className="rounded-full bg-black/35 px-3 py-1 text-xs font-bold text-white/90">
                Scene {sceneIdx + 1} / {scenes.length}
              </span>
            </div>

            {/* Center Animated Visual */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto">
              <div className="cinema-float text-6xl sm:text-8xl drop-shadow-lg select-none mb-3">
                {currentScene.centerVisual}
              </div>
              <h3 className="text-2xl sm:text-4xl font-black text-white drop-shadow-md tracking-tight">
                {personalizedHeadline}
              </h3>
            </div>

            {/* Subtitle / Narration Box */}
            <div className="relative z-10 mx-auto w-full max-w-2xl rounded-2xl bg-black/55 backdrop-blur-md px-4 py-3 border border-white/15 text-center">
              <p className="text-sm sm:text-lg font-bold text-white leading-snug">
                “{personalizedNarration}”
              </p>
            </div>
          </div>

          {/* Progress Timeline */}
          <div className="mt-3 flex items-center gap-2">
            {scenes.map((sc, idx) => {
              const isPast = idx < sceneIdx;
              const isCurrent = idx === sceneIdx;
              const fillWidth = isPast ? 100 : isCurrent ? progressPct : 0;
              return (
                <button
                  key={sc.sceneId}
                  type="button"
                  onClick={() => handleSelectScene(idx)}
                  aria-label={`Jump to scene ${idx + 1}`}
                  className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden cursor-pointer hover:ring-2 hover:ring-amber-400/60 transition"
                >
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-100"
                    style={{ width: `${fillWidth}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-4 py-2 text-sm shadow transition cursor-pointer"
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 text-sm transition cursor-pointer"
              >
                ↻ Replay
              </button>
            </div>

            {/* Episode Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {episodeList.map((ep) => {
                const isUnlocked = unlockedSet.has(ep.id);
                const isActive = ep.id === activeEpisode.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleSelectEpisode(ep)}
                    title={
                      isUnlocked
                        ? `Episode ${ep.number}: ${ep.titleEn}`
                        : `Unlocks on Day ${ep.unlockDay}`
                    }
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : isUnlocked
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
                          : 'bg-slate-800/40 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isUnlocked ? `${ep.emoji} Ep ${ep.number}` : `🔒 Ep ${ep.number}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
