import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  RotateCcw,
  Languages,
  Send,
} from 'lucide-react';
import {
  TIGER_ROOM_VIEWBOX,
  TIGER_BUDDIES,
  PREPOSITION_SPOTS,
  CORE_PREPOSITION_CHOICES,
  ALL_PREPOSITION_CHOICES,
  TIGER_MISSIONS,
  getPrepositionSpotById,
  getTigerQuestion,
  describeTigerPosition,
  formatMissionInstruction,
  findNearestPrepositionSpot,
  evaluateWrittenPrepositionAnswer,
} from '../data/interactiveLabsData';
import { speakEnglish, stopSpeech, unlockAudio } from '../utils/speech';
import {
  createSpeechListener,
  evaluateKidPronunciation,
  isSpeechRecognitionSupported,
} from '../utils/speechRecognition';
import {
  playTap,
  playSnap,
  playSuccess,
  playGentleWobble,
  playStarSparkle,
  playVictoryFanfare,
} from '../utils/soundEffects';
import { saveGameProgress } from '../utils/arcadeProgress';
import { recordMasteredWord, recordMissedWord } from '../utils/reviewTracker';

const GAME_ID = 'tiger_prep';

function TigerAvatar({ emoji, x, y, isDragging, showBadge = false, badgeLabel = '' }) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{
        transition: isDragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1.35, 0.36, 1)',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      data-testid="tiger-avatar"
    >
      {/* Subtle drop shadow while standing/dragging */}
      <ellipse
        cx="0"
        cy={isDragging ? '28' : '22'}
        rx={isDragging ? '24' : '19'}
        ry={isDragging ? '6' : '5'}
        fill="rgba(15, 23, 42, 0.22)"
      />
      <circle
        cx="0"
        cy="0"
        r={isDragging ? '30' : '26'}
        fill="rgba(255, 255, 255, 0.92)"
        stroke={isDragging ? '#f59e0b' : '#fb923c'}
        strokeWidth={isDragging ? '4' : '3'}
      />
      <text
        x="0"
        y="12"
        textAnchor="middle"
        fontSize="36"
        style={{ userSelect: 'none', pointerEvents: 'none' }}
      >
        {emoji}
      </text>
      {showBadge && badgeLabel && (
        <g transform="translate(0, -39)">
          <rect
            x="-42"
            y="-13"
            width="84"
            height="22"
            rx="11"
            fill="#0f172a"
            opacity="0.88"
          />
          <text
            x="0"
            y="2"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#fef08a"
            style={{ userSelect: 'none', pointerEvents: 'none' }}
          >
            {badgeLabel}
          </text>
        </g>
      )}
    </g>
  );
}

export default function TigerPrepositionsLab({
  childName = 'Deniz',
  isMuted = false,
  showHelper: initialShowHelper = false,
  isEmbedded = false,
  isRefresher = false,
  scope = 'full', // 'core' | 'full'
  badgeLabel = '',
  titleOverride = '',
  introOverride = '',
  onRewardEarned,
}) {
  const [activeScope, setActiveScope] = useState(scope === 'core' ? 'core' : 'full');
  const [mode, setMode] = useState('mission'); // 'mission' | 'explore'
  const [buddyId, setBuddyId] = useState('tiger');
  const [helperOverride, setHelperOverride] = useState(null);
  const showHelper = helperOverride ?? initialShowHelper;

  const visibleSpots = useMemo(
    () => (activeScope === 'core' ? PREPOSITION_SPOTS.filter((s) => s.isCore) : PREPOSITION_SPOTS),
    [activeScope]
  );
  const visibleMissions = useMemo(
    () => (activeScope === 'core' ? TIGER_MISSIONS.filter((m) => m.isCore) : TIGER_MISSIONS),
    [activeScope]
  );
  const prepositionChoices = useMemo(
    () => (activeScope === 'core' ? CORE_PREPOSITION_CHOICES : ALL_PREPOSITION_CHOICES),
    [activeScope]
  );

  const buddy = useMemo(
    () => TIGER_BUDDIES.find((b) => b.id === buddyId) || TIGER_BUDDIES[0],
    [buddyId]
  );

  // Mission & placement state
  const [missionIdx, setMissionIdx] = useState(0);
  const [tigerSpotId, setTigerSpotId] = useState('on_sofa');
  const [dragPos, setDragPos] = useState(null); // { x, y } in SVG units
  const [placementDone, setPlacementDone] = useState(false);
  const [wrongSpotId, setWrongSpotId] = useState(null);

  // Active output state (Pick -> Write -> Say)
  const [pickedPrep, setPickedPrep] = useState('');
  const [pickFeedback, setPickFeedback] = useState(null);
  const [writeInput, setWriteInput] = useState('');
  const [writeFeedback, setWriteFeedback] = useState(null);
  const [writeDone, setWriteDone] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [speakDone, setSpeakDone] = useState(false);
  const [speakFeedback, setSpeakFeedback] = useState(null);
  const [isListening, setIsListening] = useState(false);

  // Progress / rewards (prevent double-claiming same spot in same session)
  const [completedMissions, setCompletedMissions] = useState({});
  const [exploredSpots, setExploredSpots] = useState({});
  const [rewardedKeys, setRewardedKeys] = useState({});

  const svgRef = useRef(null);
  const listenerRef = useRef(null);
  const wrongTimerRef = useRef(null);
  const isPointerDownRef = useRef(false);

  const currentMission = visibleMissions[missionIdx % visibleMissions.length] || visibleMissions[0];
  const effectiveSpotId = visibleSpots.some((s) => s.id === tigerSpotId)
    ? tigerSpotId
    : visibleSpots[0]?.id || 'in_box';
  const activeSpot = getPrepositionSpotById(effectiveSpotId) || visibleSpots[0];

  // Cleanup timers, speech, and mic on unmount
  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      if (listenerRef.current) {
        listenerRef.current.abort();
        listenerRef.current = null;
      }
      stopSpeech();
    };
  }, []);

  const resetOutputChecks = useCallback(() => {
    if (listenerRef.current) {
      listenerRef.current.abort();
      listenerRef.current = null;
    }
    setIsListening(false);
    setPickedPrep('');
    setPickFeedback(null);
    setWriteInput('');
    setWriteFeedback(null);
    setWriteDone(false);
    setShowHint(false);
    setSpeakDone(false);
    setSpeakFeedback(null);
  }, []);

  const speak = useCallback(
    (text, opts = {}) => {
      if (isMuted || !text) return;
      unlockAudio();
      speakEnglish(text, undefined, opts);
    },
    [isMuted]
  );

  const grantOnce = useCallback(
    (key, stars = 2, bricks = 1) => {
      if (rewardedKeys[key]) return;
      setRewardedKeys((prev) => ({ ...prev, [key]: true }));
      onRewardEarned?.({
        stars,
        bricks,
        gameName: 'Tiger Prepositions Lab',
      });
    },
    [onRewardEarned, rewardedKeys]
  );

  const persistProgress = useCallback(
    (nextMissionMap, nextExploreMap) => {
      if (isEmbedded) return;
      const done = Object.keys(nextMissionMap).length;
      const total = visibleMissions.length;
      if (mode === 'explore') {
        saveGameProgress(
          GAME_ID,
          Object.keys(nextExploreMap).length,
          visibleSpots.length,
          'Explore'
        );
      } else {
        saveGameProgress(GAME_ID, done, total, 'Missions');
      }
    },
    [isEmbedded, mode, visibleMissions.length, visibleSpots.length]
  );

  const handleSpotChosen = useCallback(
    (spot) => {
      if (!spot) return;
      unlockAudio();
      playSnap(isMuted);

      if (mode === 'explore') {
        setTigerSpotId(spot.id);
        setPlacementDone(true);
        setWrongSpotId(null);
        resetOutputChecks();
        const q = getTigerQuestion(buddy.name);
        speak(q);
        return;
      }

      // Mission mode
      if (!currentMission) return;
      if (spot.id === currentMission.spotId) {
        setTigerSpotId(spot.id);
        setPlacementDone(true);
        setWrongSpotId(null);
        resetOutputChecks();
        playStarSparkle(isMuted);
        grantOnce(`place:${currentMission.id}`, 1, 1);
        recordMasteredWord(spot.preposition, '📍', spot.hintTr, {
          phraseEn: describeTigerPosition(spot, buddy.name),
        });
        speak(`Yes! ${getTigerQuestion(buddy.name)} Now say and write it!`);
      } else {
        playGentleWobble(isMuted);
        setTigerSpotId(spot.id);
        setPlacementDone(false);
        setWrongSpotId(spot.id);
        if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = setTimeout(() => setWrongSpotId(null), 900);
        const targetSpot = getPrepositionSpotById(currentMission.spotId);
        recordMissedWord(targetSpot?.preposition || spot.preposition, '📍', targetSpot?.hintTr || '', {
          phraseEn: formatMissionInstruction(currentMission, buddy.name),
        });
        speak(
          `Oops! That is ${spot.targetPhrase}. Try again: ${formatMissionInstruction(currentMission, buddy.name)}`
        );
      }
    },
    [buddy.name, currentMission, grantOnce, isMuted, mode, resetOutputChecks, speak]
  );

  // Convert client pointer position to SVG viewBox coords
  const clientToSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * TIGER_ROOM_VIEWBOX.width;
    const y = ((clientY - rect.top) / rect.height) * TIGER_ROOM_VIEWBOX.height;
    return {
      x: Math.max(28, Math.min(TIGER_ROOM_VIEWBOX.width - 28, x)),
      y: Math.max(28, Math.min(TIGER_ROOM_VIEWBOX.height - 28, y)),
    };
  };

  const handleSvgPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    // Allow dragging if user grabbed near tiger OR clicking directly on a spot
    const curX = activeSpot?.x || 120;
    const curY = activeSpot?.y || 200;
    const distToTiger = Math.hypot(pt.x - curX, pt.y - curY);
    if (distToTiger <= 56) {
      isPointerDownRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDragPos(pt);
    }
  };

  const handleSvgPointerMove = (e) => {
    if (!isPointerDownRef.current) return;
    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setDragPos(pt);
  };

  const handleSvgPointerUp = (e) => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    const pt = clientToSvgCoords(e.clientX, e.clientY) || dragPos;
    setDragPos(null);
    if (!pt) return;
    const nearest = findNearestPrepositionSpot(pt.x, pt.y, visibleSpots, 92);
    if (nearest) {
      handleSpotChosen(nearest);
    }
  };

  const handlePickPreposition = (prep) => {
    if (!activeSpot) return;
    unlockAudio();
    playTap(isMuted);
    setPickedPrep(prep);
    if (prep === activeSpot.preposition) {
      playSuccess(isMuted);
      setPickFeedback({
        ok: true,
        text: `Yes! "${activeSpot.preposition}"! Full sentence: ${describeTigerPosition(activeSpot, buddy.name)}`,
      });
      speak(describeTigerPosition(activeSpot, buddy.name));
    } else {
      playGentleWobble(isMuted);
      setPickFeedback({
        ok: false,
        text: `Look closely at the ${buddy.name}! Is it really "${prep}"?`,
      });
    }
  };

  const markSpotComplete = useCallback(
    (bonusKey) => {
      if (!activeSpot) return;
      if (mode === 'explore') {
        const nextExplore = { ...exploredSpots, [activeSpot.id]: true };
        setExploredSpots(nextExplore);
        grantOnce(`explore:${activeSpot.id}:${bonusKey}`, 1, 1);
        persistProgress(completedMissions, nextExplore);
      } else if (currentMission) {
        const nextMission = { ...completedMissions, [currentMission.id]: true };
        setCompletedMissions(nextMission);
        grantOnce(`mission:${currentMission.id}:${bonusKey}`, 1, 1);
        persistProgress(nextMission, exploredSpots);
      }
    },
    [activeSpot, completedMissions, currentMission, exploredSpots, grantOnce, mode, persistProgress]
  );

  const handleCheckWrite = (e) => {
    e?.preventDefault?.();
    if (!activeSpot) return;
    unlockAudio();
    const res = evaluateWrittenPrepositionAnswer(writeInput, activeSpot, buddy.name);
    setWriteFeedback(res);
    if (res.isCorrect) {
      setWriteDone(true);
      playStarSparkle(isMuted);
      speak(describeTigerPosition(activeSpot, buddy.name));
      markSpotComplete('write');
    } else {
      playGentleWobble(isMuted);
    }
  };

  const handleStartSpeak = () => {
    if (!activeSpot) return;
    if (!isSpeechRecognitionSupported()) {
      setSpeakFeedback({
        ok: false,
        text: 'Mic is not available in this browser — say it aloud and tap "I said it aloud! ✓"',
      });
      return;
    }
    if (isListening && listenerRef.current) {
      listenerRef.current.stop();
      setIsListening(false);
      return;
    }
    if (listenerRef.current) listenerRef.current.abort();

    playTap(isMuted);
    setIsListening(true);
    setSpeakFeedback({ ok: true, text: `🎙️ Say: "${describeTigerPosition(activeSpot, buddy.name)}"` });

    const targetSentence = describeTigerPosition(activeSpot, buddy.name);
    const prepKey = activeSpot.preposition.toLowerCase();

    const listener = createSpeechListener({
      lang: 'en-US',
      onResult: async ({ transcript, isFinal } = {}) => {
        if (!isFinal || !transcript) return;
        setIsListening(false);
        const norm = String(transcript).toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
        const prepRegex = new RegExp(`\\b${prepKey.replace(/\s+/g, '\\s+')}\\b`, 'i');
        const hasTargetPrep = prepRegex.test(norm);

        if (hasTargetPrep) {
          const evalRes = await evaluateKidPronunciation({
            targetPhrase: targetSentence,
            transcript,
            childName,
          });
          if (evalRes.isAccepted || norm.includes(activeSpot.anchor.replace(/^the\s+/, ''))) {
            setSpeakDone(true);
            playStarSparkle(isMuted);
            setSpeakFeedback({
              ok: true,
              text: `🎉 Super speaking! "${targetSentence}" (+2 stars!)`,
            });
            grantOnce(`speak:${activeSpot.id}:${mode}`, 2, 1);
            markSpotComplete('speak');
            return;
          }
          setSpeakDone(true);
          playSuccess(isMuted);
          setSpeakFeedback({
            ok: true,
            text: `🎉 Nice! You said "${prepKey}"! Full sentence: "${targetSentence}"`,
          });
          markSpotComplete('speak');
          return;
        }

        playGentleWobble(isMuted);
        setSpeakFeedback({
          ok: false,
          text: `Heard "${transcript}". Try saying "${activeSpot.targetPhrase}"!`,
        });
      },
      onError: () => {
        setIsListening(false);
        setSpeakFeedback({
          ok: false,
          text: 'Could not hear the mic — try again or tap "I said it aloud! ✓"',
        });
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (listener) {
      listenerRef.current = listener;
      listener.start();
    }
  };

  const handleManualSpoken = () => {
    if (!activeSpot) return;
    unlockAudio();
    setSpeakDone(true);
    playSuccess(isMuted);
    setSpeakFeedback({
      ok: true,
      text: `Awesome! Keep practicing: "${describeTigerPosition(activeSpot, buddy.name)}"`,
    });
    markSpotComplete('speak_self');
  };

  const handleNextMission = () => {
    playTap(isMuted);
    const nextIdx = missionIdx + 1;
    if (nextIdx >= visibleMissions.length) {
      playVictoryFanfare(isMuted);
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    }
    setMissionIdx(nextIdx % visibleMissions.length);
    setPlacementDone(false);
    setWrongSpotId(null);
    resetOutputChecks();
    const nextM = visibleMissions[nextIdx % visibleMissions.length];
    if (nextM) {
      speak(formatMissionInstruction(nextM, buddy.name));
    }
  };

  const handleModeSwitch = (nextMode) => {
    playTap(isMuted);
    setMode(nextMode);
    setWrongSpotId(null);
    setPlacementDone(nextMode === 'explore');
    resetOutputChecks();
  };

  const missionsDoneCount = visibleMissions.filter((m) => completedMissions[m.id]).length;
  const exploredCount = visibleSpots.filter((s) => exploredSpots[s.id]).length;
  const targetSentence = describeTigerPosition(activeSpot, buddy.name);
  const questionText = getTigerQuestion(buddy.name);

  // Tiger coordinates (live drag OR snapped spot)
  const tigerX = dragPos ? dragPos.x : activeSpot?.x || 84;
  const tigerY = dragPos ? dragPos.y : activeSpot?.y || 174;
  const renderBehindTree = !dragPos && activeSpot?.layer === 'behind_tree';
  const renderInsideBox = !dragPos && activeSpot?.layer === 'inside_box';
  const showTigerBadge = Boolean(
    !dragPos && placementDone && (pickedPrep === activeSpot?.preposition || writeDone || speakDone)
  );

  const tigerNode = (
    <TigerAvatar
      emoji={buddy.emoji}
      x={tigerX}
      y={tigerY}
      isDragging={Boolean(dragPos)}
      showBadge={showTigerBadge}
      badgeLabel={activeSpot?.preposition || ''}
    />
  );

  const renderSpotButton = (spot) => {
    const isCurrent = !dragPos && activeSpot?.id === spot.id;
    const isWrong = wrongSpotId === spot.id;
    const isTargetHint =
      mode === 'mission' && !placementDone && currentMission?.spotId === spot.id && showHint;
    const isExplored = mode === 'explore' && exploredSpots[spot.id];
    const showLabel = mode === 'explore';
    const labelY = spot.id === 'in_box' ? -30 : spot.id === 'in_front_of_sofa' ? 20 : 32;
    const labelWidth = Math.max(34, spot.preposition.length * 6.8 + 14);

    return (
      <g
        key={spot.id}
        transform={`translate(${spot.x}, ${spot.y})`}
        onClick={(e) => {
          e.stopPropagation();
          handleSpotChosen(spot);
        }}
        className="cursor-pointer focus:outline-none"
        role="button"
        tabIndex={0}
        aria-label={showLabel ? `Move ${buddy.name} ${spot.targetPhrase}` : spot.shortLabel}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSpotChosen(spot);
          }
        }}
        data-testid={`spot-${spot.id}`}
      >
        <circle
          cx="0"
          cy="0"
          r={isCurrent ? '29' : '24'}
          fill={
            isWrong
              ? 'rgba(244, 63, 94, 0.32)'
              : isTargetHint
              ? 'rgba(251, 191, 36, 0.4)'
              : isExplored
              ? 'rgba(16, 185, 129, 0.25)'
              : 'rgba(14, 165, 233, 0.16)'
          }
          stroke={
            isWrong
              ? '#e11d48'
              : isTargetHint
              ? '#d97706'
              : isExplored
              ? '#059669'
              : '#0284c7'
          }
          strokeWidth={isCurrent || isTargetHint ? '3' : '2'}
          strokeDasharray={isCurrent ? 'none' : '5 4'}
        />
        {!isCurrent && (
          <circle
            cx="0"
            cy="0"
            r="5"
            fill={isWrong ? '#e11d48' : isExplored ? '#059669' : '#0284c7'}
            opacity="0.85"
          />
        )}
        {showLabel && !isCurrent && (
          <g transform={`translate(0, ${labelY})`} style={{ pointerEvents: 'none' }}>
            <rect
              x={-labelWidth / 2}
              y="-10"
              width={labelWidth}
              height="16"
              rx="8"
              fill="#ffffff"
              fillOpacity="0.96"
              stroke={isExplored ? '#059669' : '#0284c7'}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="1.5"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="900"
              fill="#0f172a"
              style={{ userSelect: 'none' }}
            >
              {spot.preposition}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <section
      className={`w-full ${
        isEmbedded
          ? 'rounded-3xl border-3 border-orange-300 bg-gradient-to-br from-orange-50 via-amber-50 to-sky-50 p-4 sm:p-5 shadow-md'
          : 'max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4'
      }`}
    >
      {/* Header */}
      <div className="rounded-3xl bg-white/95 border-2 border-orange-200 p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wide ${
                  isRefresher
                    ? 'bg-amber-200 text-amber-950 border border-amber-400'
                    : 'bg-orange-100 text-orange-900 border border-orange-300'
                }`}
              >
                {isRefresher ? '🔁 ' : '🎮 '}
                {badgeLabel || (isRefresher ? 'Quick Refresher' : 'Interactive Lab')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-black">
                {mode === 'mission'
                  ? `Missions: ${missionsDoneCount}/${visibleMissions.length}`
                  : `Explored: ${exploredCount}/${visibleSpots.length}`}
              </span>
            </div>
            <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight">
              {buddy.emoji} {titleOverride || 'Move the Tiger! Prepositions Lab'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
              {introOverride ||
                `Drag or tap to move the ${buddy.name}, then pick, write, and say where it is!`}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setHelperOverride(!showHelper);
              }}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1 cursor-pointer transition ${
                showHelper
                  ? 'bg-indigo-600 text-white border-indigo-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>TR / DE</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch(mode === 'mission' ? 'explore' : 'mission')}
              className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-950 text-xs font-black cursor-pointer transition"
            >
              {mode === 'mission' ? '🧪 Free Explore' : '🎯 Missions'}
            </button>
            {!isEmbedded && (
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setActiveScope((s) => (s === 'core' ? 'full' : 'core'));
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 text-xs font-black cursor-pointer transition"
              >
                {activeScope === 'core' ? '4 Core' : 'All 8 Spots'}
              </button>
            )}
          </div>
        </div>

        {/* Buddy selector pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-black uppercase tracking-wide text-slate-500 mr-1">
            Buddy:
          </span>
          {TIGER_BUDDIES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                playTap(isMuted);
                setBuddyId(b.id);
              }}
              className={`px-2.5 py-1 rounded-full text-xs font-black border-2 transition cursor-pointer flex items-center gap-1 ${
                buddyId === b.id
                  ? 'bg-orange-500 text-white border-orange-700 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300'
              }`}
            >
              <span>{b.emoji}</span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mission Banner */}
      <div className="mt-3 rounded-2xl border-2 border-sky-200 bg-sky-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black uppercase tracking-wider text-sky-700">
            {mode === 'mission'
              ? `Mission ${(missionIdx % visibleMissions.length) + 1} of ${visibleMissions.length}`
              : 'Free Explore Mode'}
          </div>
          <div className="font-display font-black text-lg sm:text-xl text-slate-900">
            {mode === 'mission'
              ? formatMissionInstruction(currentMission, buddy.name)
              : `Drag or tap the ${buddy.name} anywhere — then say & write where it is!`}
          </div>
          {showHelper && mode === 'mission' && currentMission && (() => {
            const target = getPrepositionSpotById(currentMission.spotId);
            return target ? (
              <div className="text-xs font-bold text-indigo-800 mt-0.5">
                🇹🇷 {target.hintTr} &nbsp;•&nbsp; 🇩🇪 {target.hintDe}
              </div>
            ) : null;
          })()}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              speak(
                mode === 'mission'
                  ? formatMissionInstruction(currentMission, buddy.name)
                  : questionText
              );
            }}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs sm:text-sm border-b-3 border-sky-800 flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Hear</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              speak(
                mode === 'mission'
                  ? formatMissionInstruction(currentMission, buddy.name)
                  : questionText,
                { rate: 0.72 }
              );
            }}
            className="px-3 py-2 rounded-xl bg-white hover:bg-sky-100 text-sky-900 font-black text-xs border-2 border-sky-300 cursor-pointer"
          >
            🐢 Slow
          </button>
          {mode === 'mission' && (
            <button
              type="button"
              onClick={() => {
                playTap(isMuted);
                setShowHint((h) => !h);
              }}
              className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border-2 border-amber-300 flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Hint</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive SVG Room + Garden Scene */}
      <div className="mt-3 rounded-3xl border-3 border-amber-200 bg-white overflow-hidden shadow-md">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${TIGER_ROOM_VIEWBOX.width} ${TIGER_ROOM_VIEWBOX.height}`}
          className="w-full h-auto block touch-none select-none"
          role="img"
          aria-label="Cozy room and garden scene where you move the tiger"
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerCancel={handleSvgPointerUp}
        >
          {/* Warm Wall & Sky Window */}
          <rect x="0" y="0" width="680" height="210" fill="#fef3c7" />
          <rect x="0" y="202" width="680" height="12" fill="#fde68a" />
          {/* Wooden Floor */}
          <rect x="0" y="214" width="680" height="106" fill="#d6a573" />
          <line x1="0" y1="242" x2="680" y2="242" stroke="#c08d5b" strokeWidth="1.5" />
          <line x1="0" y1="274" x2="680" y2="274" stroke="#c08d5b" strokeWidth="1.5" />
          <line x1="0" y1="302" x2="680" y2="302" stroke="#c08d5b" strokeWidth="1.5" />

          {/* Window */}
          <g>
            <rect x="152" y="22" width="128" height="86" rx="10" fill="#bae6fd" stroke="#f8fafc" strokeWidth="6" />
            <circle cx="242" cy="48" r="14" fill="#fde047" />
            <ellipse cx="186" cy="56" rx="18" ry="8" fill="#ffffff" />
            <ellipse cx="198" cy="51" rx="12" ry="7" fill="#ffffff" />
            <line x1="216" y1="22" x2="216" y2="108" stroke="#f8fafc" strokeWidth="4" />
            <line x1="152" y1="65" x2="280" y2="65" stroke="#f8fafc" strokeWidth="4" />
          </g>

          {/* Cozy Round Rug under table area */}
          <ellipse cx="295" cy="264" rx="115" ry="22" fill="#fecdd3" stroke="#fda4af" strokeWidth="3" opacity="0.85" />

          {/* Garden grass patch on right for tree */}
          <ellipse cx="604" cy="252" rx="68" ry="24" fill="#86efac" stroke="#4ade80" strokeWidth="2" />

          {/* SOFA (left) */}
          <g>
            <rect x="24" y="142" width="120" height="58" rx="14" fill="#2563eb" stroke="#1d4ed8" strokeWidth="3" />
            <rect x="16" y="176" width="18" height="52" rx="8" fill="#1d4ed8" />
            <rect x="134" y="176" width="18" height="52" rx="8" fill="#1d4ed8" />
            <rect x="30" y="186" width="108" height="28" rx="8" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
            <rect x="30" y="210" width="108" height="20" rx="5" fill="#1e40af" />
            <rect x="34" y="228" width="12" height="14" rx="3" fill="#78350f" />
            <rect x="122" y="228" width="12" height="14" rx="3" fill="#78350f" />
          </g>

          {/* WOODEN TABLE (center) */}
          <g>
            {/* Back legs */}
            <rect x="240" y="196" width="10" height="54" rx="3" fill="#78350f" />
            <rect x="340" y="196" width="10" height="54" rx="3" fill="#78350f" />
            {/* Front legs */}
            <rect x="232" y="196" width="12" height="66" rx="3" fill="#92400e" />
            <rect x="346" y="196" width="12" height="66" rx="3" fill="#92400e" />
            {/* Tabletop */}
            <rect x="224" y="180" width="142" height="18" rx="7" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
            <rect x="230" y="183" width="130" height="6" rx="3" fill="#d97706" opacity="0.7" />
          </g>

          {/* TOY BOX — Back Wall Layer */}
          <g>
            <polygon points="396,204 406,190 458,190 468,204" fill="#d97706" stroke="#92400e" strokeWidth="2" />
            <rect x="396" y="204" width="72" height="58" rx="4" fill="#92400e" />
          </g>

          {/* Target Spots Layer (under tiger when active) */}
          {visibleSpots.map(renderSpotButton)}

          {/* If tiger is BEHIND the tree, render tiger BEFORE the tree trunk & canopy */}
          {renderBehindTree && tigerNode}

          {/* GARDEN TREE (far right, drawn over tiger when tiger is behind_tree!) */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x="590" y="164" width="28" height="90" rx="8" fill="#7c2d12" stroke="#451a03" strokeWidth="2" />
            <circle cx="604" cy="120" r="46" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
            <circle cx="574" cy="140" r="30" fill="#16a34a" />
            <circle cx="634" cy="142" r="28" fill="#16a34a" />
            <circle cx="604" cy="106" r="28" fill="#4ade80" opacity="0.65" />
            <circle cx="585" cy="118" r="5" fill="#ef4444" />
            <circle cx="622" cy="134" r="5" fill="#ef4444" />
            <circle cx="606" cy="148" r="4.5" fill="#ef4444" />
          </g>

          {/* If tiger is IN the box, render tiger BEFORE box front wall so it peeks inside! */}
          {renderInsideBox && tigerNode}

          {/* TOY BOX — Front Wall Layer */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x="394" y="218" width="76" height="46" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
            <rect x="404" y="228" width="56" height="24" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
            <text
              x="432"
              y="245"
              textAnchor="middle"
              fontSize="12"
              fontWeight="900"
              fill="#92400e"
            >
              BOX
            </text>
          </g>

          {/* Normal front-layer tiger OR live-dragged tiger */}
          {!renderBehindTree && !renderInsideBox && tigerNode}

          {/* Cute prop label chips (anchors only — never preposition spoilers!) */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x="52" y="294" width="64" height="18" rx="9" fill="#1e293b" opacity="0.72" />
            <text x="84" y="307" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">SOFA</text>
            <rect x="261" y="294" width="68" height="18" rx="9" fill="#1e293b" opacity="0.72" />
            <text x="295" y="307" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">TABLE</text>
            <rect x="406" y="294" width="52" height="18" rx="9" fill="#1e293b" opacity="0.72" />
            <text x="432" y="307" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">BOX</text>
            <rect x="576" y="294" width="56" height="18" rx="9" fill="#1e293b" opacity="0.72" />
            <text x="604" y="307" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">TREE</text>
          </g>
        </svg>
      </div>

      {/* Step 2: Tell Where It Is — Pick + Write + Say */}
      {placementDone && activeSpot && (
        <div className="mt-3 rounded-3xl border-2 border-emerald-300 bg-white p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-emerald-700">
                ✅ Great Placement! Now tell Leo:
              </div>
              <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
                {questionText}
              </h3>
              {showHelper && (
                <p className="text-xs font-bold text-indigo-800 mt-0.5">
                  🇹🇷 {activeSpot.hintTr} &nbsp;•&nbsp; 🇩🇪 {activeSpot.hintDe}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speak(targetSentence)}
                className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Answer</span>
              </button>
              <button
                type="button"
                onClick={() => speak(targetSentence, { rate: 0.72 })}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-black text-xs cursor-pointer"
              >
                🐢 Slow
              </button>
            </div>
          </div>

          {/* 1. PICK the preposition brick */}
          <div className="space-y-1.5">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500">
              1️⃣ Pick the word:
            </div>
            <div className="flex flex-wrap gap-2">
              {prepositionChoices.map((prep) => {
                const isSelected = pickedPrep === prep;
                const isRight = isSelected && prep === activeSpot.preposition;
                const isWrong = isSelected && prep !== activeSpot.preposition;
                return (
                  <button
                    key={prep}
                    type="button"
                    onClick={() => handlePickPreposition(prep)}
                    className={`px-3.5 py-2 rounded-2xl font-display font-black text-sm border-b-4 transition cursor-pointer ${
                      isRight
                        ? 'bg-emerald-500 text-white border-emerald-700'
                        : isWrong
                        ? 'bg-rose-500 text-white border-rose-700'
                        : 'bg-amber-100 hover:bg-amber-200 text-slate-900 border-amber-400'
                    }`}
                  >
                    {prep}
                  </button>
                );
              })}
            </div>
            {pickFeedback && (
              <div
                className={`text-xs font-extrabold px-3 py-1.5 rounded-xl ${
                  pickFeedback.ok
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {pickFeedback.text}
              </div>
            )}
          </div>

          {/* 2. WRITE it! */}
          <form onSubmit={handleCheckWrite} className="space-y-1.5">
            <label
              htmlFor={`tiger-write-${activeScope}-${isEmbedded ? 'emb' : 'std'}`}
              className="block text-xs font-black uppercase tracking-wider text-slate-500"
            >
              2️⃣ Write where the {buddy.name} is:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center rounded-2xl border-2 border-slate-300 focus-within:border-sky-500 bg-slate-50 px-3 py-2 gap-2">
                <span className="text-xs sm:text-sm font-black text-slate-500 whitespace-nowrap">
                  The {buddy.name} is
                </span>
                <input
                  id={`tiger-write-${activeScope}-${isEmbedded ? 'emb' : 'std'}`}
                  type="text"
                  value={writeInput}
                  onChange={(e) => {
                    setWriteInput(e.target.value);
                    if (writeFeedback) setWriteFeedback(null);
                  }}
                  placeholder={showHint ? activeSpot.targetPhrase : 'type in / on / under...'}
                  className="flex-1 min-w-0 bg-transparent text-sm sm:text-base font-black text-slate-900 outline-none placeholder:text-slate-400 placeholder:font-bold"
                  autoComplete="off"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-sm border-b-4 border-sky-800 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Check</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap(isMuted);
                  setWriteInput(activeSpot.targetPhrase);
                }}
                className="px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 font-black text-xs border-2 border-amber-300 cursor-pointer whitespace-nowrap"
              >
                💡 Fill Hint
              </button>
            </div>
            {writeFeedback && (
              <div
                className={`text-xs font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 ${
                  writeFeedback.isCorrect
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-amber-50 text-amber-950 border border-amber-200'
                }`}
              >
                {writeFeedback.isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                <span>{writeFeedback.feedback}</span>
              </div>
            )}
          </form>

          {/* 3. SAY it! */}
          <div className="space-y-1.5">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500">
              3️⃣ Say it aloud in English:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartSpeak}
                className={`px-4 py-2.5 rounded-2xl font-black text-sm border-b-4 flex items-center gap-1.5 cursor-pointer transition ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                    : 'bg-purple-600 hover:bg-purple-500 text-white border-purple-800'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Listening... Stop' : 'Speak Answer'}</span>
              </button>
              <button
                type="button"
                onClick={handleManualSpoken}
                className={`px-3.5 py-2.5 rounded-2xl font-black text-xs sm:text-sm border-2 flex items-center gap-1.5 cursor-pointer transition ${
                  speakDone
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                    : 'bg-white hover:bg-emerald-50 text-slate-800 border-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>I said it aloud!</span>
              </button>
              {mode === 'mission' && (
                <button
                  type="button"
                  onClick={handleNextMission}
                  className="ml-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm border-b-4 border-emerald-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {missionIdx + 1 >= visibleMissions.length ? 'Restart Missions!' : 'Next Mission →'}
                  </span>
                </button>
              )}
              {mode === 'explore' && (
                <button
                  type="button"
                  onClick={() => {
                    playTap(isMuted);
                    resetOutputChecks();
                  }}
                  className="ml-auto px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border-2 border-slate-300 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            {speakFeedback && (
              <div
                className={`text-xs font-extrabold px-3 py-1.5 rounded-xl ${
                  speakFeedback.ok
                    ? 'bg-purple-50 text-purple-950 border border-purple-200'
                    : 'bg-amber-50 text-amber-950 border border-amber-200'
                }`}
              >
                {speakFeedback.text}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
