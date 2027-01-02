import React, { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { useFamilySync } from './utils/useFamilySync';
import Navbar from './components/Navbar';
import SillyPopInOverlay from './components/SillyPopInOverlay';
import UpdateBanner from './components/UpdateBanner';
const GameArena = lazy(() => import('./components/GameArena'));
const ParentDashboard = lazy(() => import('./components/ParentDashboard'));
const MathGateModal = lazy(() => import('./components/MathGateModal'));
const BreakModal = lazy(() => import('./components/BreakModal'));
const ArcadeHub = lazy(() => import('./components/ArcadeHub'));
const SceneExplorer = lazy(() => import('./components/SceneExplorer'));
const StoryAdventure = lazy(() => import('./components/StoryAdventure'));
const BalloonPopGame = lazy(() => import('./components/BalloonPopGame'));
const PhonicsBuilder = lazy(() => import('./components/PhonicsBuilder'));
const AudioMemoryGame = lazy(() => import('./components/AudioMemoryGame'));
const SoundDetectiveGame = lazy(() => import('./components/SoundDetectiveGame'));
const RhymingPairsGame = lazy(() => import('./components/RhymingPairsGame'));
const StickerCollection = lazy(() => import('./components/StickerCollection'));
const MiniBooksReader = lazy(() => import('./components/MiniBooksReader'));
const QuestionQuizGame = lazy(() => import('./components/QuestionQuizGame'));
const QuickSpeakGame = lazy(() => import('./components/QuickSpeakGame'));
const SmartReviewGame = lazy(() => import('./components/SmartReviewGame'));
const ListenColorGame = lazy(() => import('./components/ListenColorGame'));
const PutItThereGame = lazy(() => import('./components/PutItThereGame'));
const TigerPrepositionsLab = lazy(() => import('./components/TigerPrepositionsLab'));
const FiveWDetectiveGame = lazy(() => import('./components/FiveWDetectiveGame'));
const WalkieTalkieModal = lazy(() => import('./components/WalkieTalkieModal'));
const CertificateModal = lazy(() => import('./components/CertificateModal'));
const DailyMissionHub = lazy(() => import('./components/DailyMissionHub'));
const LevelDiscoveryGame = lazy(() => import('./components/LevelDiscoveryGame'));
const SillySentenceGame = lazy(() => import('./components/SillySentenceGame'));
const PrintableMissionSheetModal = lazy(() => import('./components/PrintableMissionSheetModal'));
const DailyRecallModal = lazy(() => import('./components/DailyRecallModal'));
const V2JourneyHub = lazy(() => import('./components/V2JourneyHub'));
const V2DailySession = lazy(() => import('./components/V2DailySession'));
const V2SessionSummaryModal = lazy(() => import('./components/V2SessionSummaryModal'));
const StarShopModal = lazy(() => import('./components/StarShopModal'));
const StickerBookPage = lazy(() => import('./components/StickerBookPage'));
const DenizPraiseVideoModal = lazy(() => import('./components/DenizPraiseVideoModal'));
import { CURRICULUM_LEVELS } from './data/curriculum';
import { getV2DayByNumber } from './data/v2CurriculumData';
import {
  V2_PRAISE_EPISODES,
  getCapsuleStickerForDay,
} from './data/v2RewardsData';
import {
  V2_SESSION_PET_XP,
  ensureV2JourneyState,
  getAvailableStars,
  markV2DayStep,
  completeV2DaySession,
  setV2PlacementDay,
  purchaseV2ShopItem,
  togglePinV2Sticker,
  movePinnedV2Sticker,
  updateV2StickerTransform,
  replacePlacedV2Stickers,
  normalizeWordResultPayload,
  grantParentBonusStars,
  fulfillV2FamilyCoupon,
} from './utils/v2Migration';
import { buildLeoLearningContext, readLeoChatMemory } from './utils/leoProgressContext';
import {
  markQuestStepInProgress,
  markSpokenPhraseInProgress,
} from './data/islandMapData';
import { loadSavedState, saveState, VALID_KID_TABS, INITIAL_STATE } from './utils/storage';
import { saveGeminiApiKey } from './utils/gemini';
import { stopSpeech, cancelHoverSpeech, preloadSpeechManifest } from './utils/speech';
import { pickSillySurpriseGuest } from './data/funnyData';
import {
  getDueReviewCount,
  getAllReviewItems,
  clearReviewTracker,
  recordMasteredWord,
  recordMissedWord,
} from './utils/reviewTracker';
import { clearCompletedKeys } from './utils/seenTracker';
import {
  logDailyActivity,
  getDailyMemorySummary,
  readDailyLogs,
  shouldShowDailyRecall,
  markDailyRecallSeen,
  clearDailyLogs,
} from './utils/dailyMemory';
import {
  ShieldCheck,
  Map,
  Star,
  Radio,
  ArrowLeft,
} from 'lucide-react';

const findCurriculumWord = (wordId) => {
  for (const level of CURRICULUM_LEVELS) {
    const found = level.items?.find(
      (i) => i.id === wordId || i.word.toLowerCase() === String(wordId).toLowerCase()
    );
    if (found) return found;
  }
  return null;
};

export default function App() {
  const [state, setState] = useState(() => loadSavedState());
  const [currentTab, setCurrentTab] = useState(() => state.lastTab || 'island');
  const [isMathGateOpen, setIsMathGateOpen] = useState(false);
  const [isParentUnlocked, setIsParentUnlocked] = useState(false);
  const [isDailyRecallOpen, setIsDailyRecallOpen] = useState(() => {
    if (!shouldShowDailyRecall()) return false;
    return Boolean(
      getDailyMemorySummary({
        childName: state.childName || 'Deniz',
        streak: state.streak || 1,
      })?.hasPreviousActivity
    );
  });
  const [sessionQuestionsCount, setSessionQuestionsCount] = useState(0);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [isWalkieTalkieOpen, setIsWalkieTalkieOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isPrintableOpen, setIsPrintableOpen] = useState(false);
  const [selectedDayId, setSelectedDayId] = useState(() => state.selectedDayId || 'day-1');
  const [requestedQuestStep, setRequestedQuestStep] = useState({
    dayId: null,
    step: null,
    seq: 0,
  });
  const [printConfig, setPrintConfig] = useState({
    mode: 'stage',
    stageId: 'stage-1',
    dayId: 'day-1',
  });
  const [sillyPopup, setSillyPopup] = useState(null);
  const [activeV2DayNumber, setActiveV2DayNumber] = useState(null);
  const [v2SessionSummary, setV2SessionSummary] = useState(null);
  const [isStarShopOpen, setIsStarShopOpen] = useState(false);
  const [praiseCinemaState, setPraiseCinemaState] = useState({ isOpen: false, episodeId: 'ep-1' });
  const surpriseCounterRef = useRef(0);

  const applyFamilyProgress = useCallback(() => {
    const saved = loadSavedState();
    setState(saved);
    setSelectedDayId(saved.selectedDayId || 'day-1');
    setRequestedQuestStep({ dayId: null, step: null, seq: 0 });
  }, []);
  const familySync = useFamilySync(
    currentTab === 'island' || currentTab === 'parent' || currentTab === 'stickers' || currentTab === 'collection',
    applyFamilyProgress
  );

  const handleCloseSillyPopup = useCallback(() => {
    setSillyPopup(null);
  }, []);

  const handleTriggerSillyGuest = useCallback((customGuest = null, { isQuizSurprise = false } = {}) => {
    const guest = customGuest || pickSillySurpriseGuest(surpriseCounterRef.current);
    surpriseCounterRef.current += 1;
    setSillyPopup({
      guest,
      isQuizSurprise: Boolean(isQuizSurprise),
      triggerId: Date.now() + surpriseCounterRef.current,
    });
  }, []);

  // Preload audio manifest immediately on boot so hover/click speech resolves synchronously
  useEffect(() => {
    preloadSpeechManifest();
  }, []);

  // Sync state to localStorage & nudge immediate cloud sync
  useEffect(() => {
    saveState(state);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('english-island-sync-now'));
    }
  }, [state]);

  // Track playtime in minutes
  useEffect(() => {
    const timer = setInterval(() => {
      setState(prev => ({
        ...prev,
        playtimeMinutes: (prev.playtimeMinutes || 0) + 1,
      }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Handle Tab Switch (guards parent dashboard with math challenge)
  const handleTabChange = (tabId) => {
    stopSpeech();
    cancelHoverSpeech();
    setSillyPopup(null);
    if (tabId === 'island') {
      setActiveV2DayNumber(null);
    }
    if (tabId === 'parent') {
      if (!isParentUnlocked) {
        setIsMathGateOpen(true);
        return;
      }
    }
    setCurrentTab(tabId);
    if (tabId !== 'parent') {
      setState(prev => ({ ...prev, lastTab: tabId }));
    }
  };

  const handleSelectDayId = (dayId) => {
    setSelectedDayId(dayId);
    setState(prev => ({ ...prev, selectedDayId: dayId }));
  };

  const handleMarkQuestStep = useCallback((dayId, stepKey) => {
    if (!dayId || !stepKey) return;
    logDailyActivity({ missionTitle: `${dayId} (${stepKey})` });
    setState((prev) => {
      const nextProgress = markQuestStepInProgress(prev.questProgress, dayId, stepKey);
      if (nextProgress === prev.questProgress) return prev;
      return {
        ...prev,
        questProgress: nextProgress,
      };
    });
  }, []);

  const handleMarkSpokenPhrase = useCallback((dayId, phrase) => {
    if (!dayId || !phrase) return;
    logDailyActivity({ word: phrase });
    setState((prev) => {
      const nextProgress = markSpokenPhraseInProgress(prev.questProgress, dayId, phrase);
      if (nextProgress === prev.questProgress) return prev;
      return {
        ...prev,
        questProgress: nextProgress,
      };
    });
  }, []);

  // Math gate solved successfully
  const handleMathGateSuccess = () => {
    setIsMathGateOpen(false);
    setIsParentUnlocked(true);
    setCurrentTab('parent');
  };

  // Reward earned from quiz completion or question
  const handleRewardEarned = useCallback((reward = {}) => {
    const stars = typeof reward === 'number' ? reward : (reward.stars || 0);
    const bricks = typeof reward === 'number' ? reward : (reward.bricks || 0);
    const bookTitle = typeof reward === 'object' ? reward.bookTitle : null;
    const missionTitle = typeof reward === 'object' ? reward.missionTitle : null;
    const gameName = typeof reward === 'object' ? reward.gameName : null;
    const word = typeof reward === 'object' ? reward.word : null;

    logDailyActivity({ stars, bricks, bookTitle, missionTitle, gameName, word });

    setState(prev => ({
      ...prev,
      stars: prev.stars + stars,
      bricks: prev.bricks + bricks,
      totalQuestionsAnswered: (prev.totalQuestionsAnswered || 0) + 1,
    }));
  }, []);

  // Track question completion for milestone / screen-time awareness
  const handleQuestionCompleted = useCallback(() => {
    logDailyActivity({ questionAnswered: true });
    setSessionQuestionsCount((prev) => {
      const newCount = prev + 1;
      if (newCount % 10 === 0) {
        setShowBreakModal(true);
      }
      return newCount;
    });
  }, []);

  // Word result telemetry from quiz (handles both V1 GameArena and V2 DailySession payloads)
  const handleWordResult = useCallback((rawPayload) => {
    const normalized = normalizeWordResultPayload(rawPayload);
    if (!normalized) return;
    const { wordId, word, isMastered, tr, emoji, phraseEn } = normalized;
    const found = findCurriculumWord(wordId) || findCurriculumWord(word);
    const wordObj = found
      ? { word: found.word, emoji: found.emoji, tr: found.translation }
      : { word: String(word || wordId), emoji: emoji || '⭐', tr: tr || '' };

    if (isMastered) {
      recordMasteredWord(wordObj.word, wordObj.emoji, wordObj.tr, { phraseEn });
    } else {
      recordMissedWord(wordObj.word, wordObj.emoji, wordObj.tr, { phraseEn });
    }

    logDailyActivity({ word: wordObj, questionAnswered: true });

    setState(prev => {
      const mastered = new Set(prev.masteredWords || []);
      const practicing = new Set(prev.practicingWords || []);

      if (isMastered) {
        mastered.add(wordId);
        practicing.delete(wordId);
      } else {
        practicing.add(wordId);
      }

      return {
        ...prev,
        masteredWords: Array.from(mastered),
        practicingWords: Array.from(practicing),
      };
    });
  }, []);

  // Parent adds custom word
  const handleAddCustomWord = (newWordObj) => {
    setState(prev => ({
      ...prev,
      customWords: [newWordObj, ...(prev.customWords || [])],
    }));
  };

  // Parent deletes custom word
  const handleDeleteCustomWord = (wordId) => {
    setState(prev => ({
      ...prev,
      customWords: (prev.customWords || []).filter(w => w.id !== wordId),
      masteredWords: (prev.masteredWords || []).filter(id => id !== wordId),
      practicingWords: (prev.practicingWords || []).filter(id => id !== wordId),
    }));
  };

  // Parent resets learning progress
  const handleResetProgress = () => {
    clearReviewTracker();
    clearDailyLogs();
    clearCompletedKeys([
      'lego_played_arcade_v1',
      'lego_story_solved_chapters_v1',
      'lego_completed_minibooks_v1',
      'lego_phonics_completed_v1',
      'lego_completed_scenes_v1',
      'lego_scene_found_map_v1',
      'lego_completed_rhyme_sets_v1',
      'lego_completed_coloring_v1',
      'lego_balloon_mastered_v1',
      'lego_balloon_review_v1',
    ]);
    setState(prev => ({
      ...prev,
      stars: 0,
      bricks: 4,
      masteredWords: [],
      practicingWords: [],
      unlockedStages: { rocket: [1], racecar: [], castle: [] },
      unlockedAccessories: ['cap'],
      equippedAccessory: 'cap',
      cardLevels: {},
      questProgress: {},
      dailyQuizAnswers: {},
      discoveryResults: {},
      dailyChecklist: {},
      totalQuestionsAnswered: 0,
    }));
    setSessionQuestionsCount(0);
  };

  // Evolve collectible hero card level (Lv.1 -> Lv.2 -> Lv.3)
  const handleEvolveCard = (badgeId, nextLevel) => {
    setState(prev => ({
      ...prev,
      cardLevels: {
        ...(prev.cardLevels || {}),
        [badgeId]: nextLevel,
      },
    }));
  };

  const handleUnlockStage = (modelId, stageNum, cost = 0) => {
    setState((prev) => {
      const currentStages = prev.unlockedStages?.[modelId] || [];
      if (currentStages.includes(stageNum) || (prev.bricks || 0) < cost) return prev;
      return {
        ...prev,
        bricks: (prev.bricks || 0) - cost,
        unlockedStages: {
          ...(prev.unlockedStages || {}),
          [modelId]: [...currentStages, stageNum],
        },
      };
    });
  };

  const handleUnlockAccessory = (accId, cost = 0) => {
    setState((prev) => {
      const unlocked = prev.unlockedAccessories || ['cap'];
      if (unlocked.includes(accId) || (prev.bricks || 0) < cost) return prev;
      return {
        ...prev,
        bricks: (prev.bricks || 0) - cost,
        unlockedAccessories: [...unlocked, accId],
        equippedAccessory: accId,
      };
    });
  };

  const handleEquipAccessory = (accId) => {
    setState((prev) => ({
      ...prev,
      equippedAccessory: accId || 'cap',
    }));
  };

  // Parent updates child profile, personal notes, or Gemini API settings
  const handleUpdateProfile = ({ childName, childAge, geminiApiKey, personalNotes }) => {
    saveGeminiApiKey(geminiApiKey);
    setState(prev => {
      const nextName = (childName && childName.trim()) || 'Deniz';
      const nextAge = Number(childAge) || 7;
      const currentProfiles = Array.isArray(prev.profiles) && prev.profiles.length > 0
        ? prev.profiles
        : INITIAL_STATE.profiles;
      const updatedProfiles = currentProfiles.map((p) =>
        p.id === (prev.activeProfileId || 'p-1')
          ? { ...p, name: nextName, age: nextAge }
          : p
      );
      return {
        ...prev,
        childName: nextName,
        childAge: nextAge,
        geminiApiKey: typeof geminiApiKey === 'string' ? geminiApiKey.trim() : '',
        personalNotes: typeof personalNotes === 'string' ? personalNotes : (prev.personalNotes || ''),
        profiles: updatedProfiles,
      };
    });
  };

  const extractProfileSnapshot = (s) => ({
    childName: s.childName,
    childAge: s.childAge,
    stars: s.stars,
    bricks: s.bricks,
    streak: s.streak,
    totalQuestionsAnswered: s.totalQuestionsAnswered,
    masteredWords: s.masteredWords || [],
    practicingWords: s.practicingWords || [],
    unlockedStages: s.unlockedStages || { rocket: [1], racecar: [], castle: [] },
    unlockedAccessories: s.unlockedAccessories || ['cap'],
    equippedAccessory: s.equippedAccessory || 'cap',
    customWords: s.customWords || [],
    personalNotes: s.personalNotes || '',
    questProgress: s.questProgress || {},
    dailyQuizAnswers: s.dailyQuizAnswers || {},
    discoveryResults: s.discoveryResults || {},
    dailyChecklist: s.dailyChecklist || {},
    cardLevels: s.cardLevels || {},
    selectedDayId: s.selectedDayId || 'day-1',
  });

  const handleSwitchProfile = (targetId) => {
    setState((prev) => {
      const currentId = prev.activeProfileId || 'p-1';
      if (targetId === currentId) return prev;
      const targetMeta = (prev.profiles || []).find((p) => p.id === targetId);
      if (!targetMeta) return prev;
      const snapshots = {
        ...(prev.profileSnapshots || {}),
        [currentId]: extractProfileSnapshot(prev),
      };
      const restored = snapshots[targetId] || {
        ...extractProfileSnapshot(INITIAL_STATE),
        childName: targetMeta.name,
        childAge: targetMeta.age,
      };
      return {
        ...prev,
        ...restored,
        activeProfileId: targetId,
        profileSnapshots: snapshots,
      };
    });
  };

  const handleCreateProfile = (name, age = 7) => {
    const cleanName = String(name || '').trim();
    if (!cleanName) return;
    setState((prev) => {
      const currentId = prev.activeProfileId || 'p-1';
      const newId = `p-${Date.now()}`;
      const newMeta = {
        id: newId,
        name: cleanName,
        age: Number(age) || 7,
        avatar: '🧒',
        targetLanguage: 'en',
        nativeLanguages: ['de', 'tr'],
      };
      const snapshots = {
        ...(prev.profileSnapshots || {}),
        [currentId]: extractProfileSnapshot(prev),
      };
      const freshSnapshot = {
        ...extractProfileSnapshot(INITIAL_STATE),
        childName: cleanName,
        childAge: Number(age) || 7,
      };
      return {
        ...prev,
        ...freshSnapshot,
        profiles: [...(prev.profiles || INITIAL_STATE.profiles), newMeta],
        activeProfileId: newId,
        profileSnapshots: snapshots,
      };
    });
  };

  const handleImportBackup = (validatedState) => {
    if (!validatedState) return;
    setState((prev) => ({
      ...validatedState,
      geminiApiKey: prev.geminiApiKey || '',
    }));
  };

  // Sound toggle
  const handleToggleMute = () => {
    setState(prev => ({
      ...prev,
      soundMuted: !prev.soundMuted,
    }));
  };

  // Daily Mission checklist toggle
  const handleToggleChecklistItem = (itemId) => {
    setState(prev => {
      const current = prev.dailyChecklist || {};
      const nextVal = !current[itemId];
      if (nextVal) {
        logDailyActivity({ stars: 1, missionTitle: `Görev: ${itemId}` });
      }
      return {
        ...prev,
        stars: nextVal ? prev.stars + 1 : Math.max(0, prev.stars - 1),
        dailyChecklist: {
          ...current,
          [itemId]: nextVal,
        },
      };
    });
  };

  // Save 5-Stage Level Discovery evaluation
  const handleSaveDiscoveryResult = (questionId, resultObj) => {
    setState(prev => {
      const existing = prev.discoveryResults || {};
      const isNew = !existing[questionId];
      return {
        ...prev,
        stars: isNew ? prev.stars + 1 : prev.stars,
        discoveryResults: {
          ...existing,
          [questionId]: resultObj,
        },
      };
    });
  };

  // Clear specific question results (e.g. "Yanlışları Tekrar Çöz")
  const handleClearDiscoveryQuestions = (questionIds = []) => {
    if (!Array.isArray(questionIds) || questionIds.length === 0) return;
    setState(prev => {
      const existing = { ...(prev.discoveryResults || {}) };
      questionIds.forEach(id => {
        delete existing[id];
      });
      return {
        ...prev,
        discoveryResults: existing,
      };
    });
  };

  // Reset 5-Stage Level Discovery progress
  const handleResetDiscovery = () => {
    setState(prev => ({
      ...prev,
      discoveryResults: {},
    }));
  };

  // Save Daily 10-Question Quiz answer & award +1 star on first answer
  const handleSaveDailyQuizAnswer = (questionId, optionId) => {
    setState(prev => {
      const existing = prev.dailyQuizAnswers || {};
      const isNew = !existing[questionId];
      return {
        ...prev,
        stars: isNew ? prev.stars + 1 : prev.stars,
        dailyQuizAnswers: {
          ...existing,
          [questionId]: optionId,
        },
      };
    });
  };

  // Clear Daily Quiz answers for a specific day
  const handleResetDailyQuizQuestions = (questionIds = []) => {
    if (!Array.isArray(questionIds) || questionIds.length === 0) return;
    setState(prev => {
      const next = { ...(prev.dailyQuizAnswers || {}) };
      questionIds.forEach(id => {
        delete next[id];
      });
      return {
        ...prev,
        dailyQuizAnswers: next,
      };
    });
  };

  const handleSwitchToDay = (dayId) => {
    if (dayId) setSelectedDayId(dayId);
    setCurrentTab('daily');
  };

  const handleOpenPrintable = (config) => {
    if (config && typeof config === 'object') {
      setPrintConfig(prev => ({
        ...prev,
        mode: config.mode || prev.mode || 'stage',
        stageId: config.stageId || prev.stageId || 'stage-1',
        dayId: config.dayId || selectedDayId || 'day-1',
      }));
      if (config.dayId) {
        setSelectedDayId(config.dayId);
      }
    } else {
      setPrintConfig(prev => ({
        ...prev,
        mode: currentTab === 'daily' ? 'day' : 'stage',
        dayId: selectedDayId || 'day-1',
      }));
    }
    setIsPrintableOpen(true);
  };

  const childName = state.childName || 'Deniz';
  const childAge = state.childAge || 7;
  const geminiApiKey = state.geminiApiKey || '';
  const dueReviewCount = getDueReviewCount();
  const reviewItems = getAllReviewItems();
  const v2Journey = state.v2Journey || ensureV2JourneyState(state).v2Journey;
  const availableStars = getAvailableStars(state);
  const leoLearningContext = buildLeoLearningContext({
    v2Journey,
    reviewItems,
    personalNotes: state.personalNotes || '',
    childName,
    customWords: state.customWords || [],
    dailyLogs: readDailyLogs(),
    recentChatMemory: readLeoChatMemory(),
  });
  const isClassicSubpage =
    currentTab !== 'island' &&
    currentTab !== 'parent' &&
    VALID_KID_TABS.has(currentTab);

  // V2 Handlers
  const handleStartV2Day = useCallback((dayNum) => {
    stopSpeech();
    cancelHoverSpeech();
    setSillyPopup(null);
    setV2SessionSummary(null);
    setActiveV2DayNumber(dayNum);
    setCurrentTab('island');
  }, []);

  const handleMarkV2Step = useCallback((dayNum, stepKey) => {
    if (!dayNum || !stepKey) return;
    logDailyActivity({ missionTitle: `Day ${dayNum} (${stepKey})` });
    setState((prev) => ({
      ...prev,
      v2Journey: markV2DayStep(prev.v2Journey, dayNum, stepKey),
    }));
  }, []);

  const handleCompleteV2Session = useCallback(
    ({ dayNumber, accuracy = 100, starsEarned = 10 }) => {
      const dayData = getV2DayByNumber(dayNumber);
      const currentOwned = state.v2Journey?.ownedStickers || [];
      const currentEpisodes = state.v2Journey?.unlockedEpisodes || ['ep-1'];
      const earnedSticker = getCapsuleStickerForDay(dayNumber, currentOwned);
      const episodeId = dayData?.praiseEpisodeId || null;
      const isNewEpisode = episodeId && !currentEpisodes.includes(episodeId);
      const unlockedEpisode = isNewEpisode
        ? V2_PRAISE_EPISODES.find((e) => e.id === episodeId) || null
        : null;

      logDailyActivity({
        stars: starsEarned,
        missionTitle: `Completed Day ${dayNumber}: ${dayData?.titleEn || ''}`,
      });

      setState((prev) =>
        completeV2DaySession(prev, {
          dayNumber,
          accuracy,
          starsEarned,
          earnedStickerId: earnedSticker?.id || null,
          unlockedEpisodeId: episodeId,
        })
      );

      setV2SessionSummary({
        dayNumber,
        accuracy,
        starsEarned,
        petXpGained: V2_SESSION_PET_XP,
        earnedSticker,
        unlockedEpisode,
      });
    },
    [state.v2Journey?.ownedStickers, state.v2Journey?.unlockedEpisodes]
  );

  const handleDismissV2Welcome = useCallback(() => {
    setState((prev) => ({
      ...prev,
      v2Journey: {
        ...(prev.v2Journey || {}),
        welcomeSeen: true,
      },
    }));
  }, []);

  const handlePurchaseV2Item = useCallback((payloadOrType, maybeItem) => {
    const normalized =
      typeof payloadOrType === 'string' && maybeItem
        ? {
            kind: payloadOrType === 'petItem' ? 'pet_item' : payloadOrType,
            itemId: maybeItem.id,
            costStars: maybeItem.costStars || 0,
            xpGain: maybeItem.xpGain || 0,
          }
        : payloadOrType;
    if (!normalized) return;
    setState((prev) => purchaseV2ShopItem(prev, normalized));
  }, []);

  const handleTogglePinV2Sticker = useCallback((stickerId) => {
    setState((prev) => ({
      ...prev,
      v2Journey: togglePinV2Sticker(prev.v2Journey, stickerId),
    }));
  }, []);

  const handleMoveV2Sticker = useCallback((stickerId, posOrX, maybeY) => {
    const position =
      typeof posOrX === 'object' && posOrX !== null
        ? posOrX
        : { x: posOrX, y: maybeY };
    setState((prev) => ({
      ...prev,
      v2Journey: movePinnedV2Sticker(prev.v2Journey, stickerId, position),
    }));
  }, []);

  const handleUpdateV2StickerTransform = useCallback((stickerId, patch) => {
    setState((prev) => ({
      ...prev,
      v2Journey: updateV2StickerTransform(prev.v2Journey, stickerId, patch),
    }));
  }, []);

  const handleReplacePlacedV2Stickers = useCallback((nextPlacedMap) => {
    setState((prev) => ({
      ...prev,
      v2Journey: replacePlacedV2Stickers(prev.v2Journey, nextPlacedMap),
    }));
  }, []);

  const handleSelectV2Backdrop = useCallback((backdropId) => {
    setState((prev) => ({
      ...prev,
      v2Journey: {
        ...(prev.v2Journey || {}),
        activeBackdrop: backdropId,
      },
    }));
  }, []);

  const handleSetV2PlacementDay = useCallback((targetDay) => {
    setState((prev) => ({
      ...prev,
      v2Journey: setV2PlacementDay(prev.v2Journey, targetDay),
    }));
  }, []);

  const handleGrantBonusStars = useCallback((amount) => {
    setState((prev) => ({
      ...prev,
      v2Journey: grantParentBonusStars(prev.v2Journey, amount),
    }));
  }, []);

  const handleFulfillCoupon = useCallback((redemptionKey) => {
    setState((prev) => ({
      ...prev,
      v2Journey: fulfillV2FamilyCoupon(prev.v2Journey, redemptionKey),
    }));
  }, []);

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#FFFDF5] font-display font-black text-slate-700">Loading {childName}’s English Journey…</div>}>
    <div className="min-h-screen flex flex-col island-sky-bg text-slate-900 pb-32 sm:pb-8 print:bg-white print:pb-0">
      
      {/* Break & Screen-Time Awareness Modal */}
      <BreakModal
        isOpen={showBreakModal}
        onContinue={() => setShowBreakModal(false)}
        isMuted={state.soundMuted}
        milestoneCount={sessionQuestionsCount}
      />

      {/* Daily Recall & Memory Welcome Modal */}
      <DailyRecallModal
        isOpen={isDailyRecallOpen}
        onClose={() => {
          stopSpeech();
          markDailyRecallSeen();
          setIsDailyRecallOpen(false);
        }}
        summary={getDailyMemorySummary({
          childName,
          streak: state.streak || 1,
          fallbackMasteredWords: state.masteredWords || [],
        })}
        childName={childName}
        isMuted={state.soundMuted}
        onNavigateTab={(tabId) => {
          markDailyRecallSeen();
          setIsDailyRecallOpen(false);
          handleTabChange(tabId);
        }}
      />

      {/* Lego Header & Navigation */}
      <Navbar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        stars={state.stars}
        availableStars={availableStars}
        currentDayNumber={v2Journey.currentDayNumber || 1}
        isClassicSubpage={isClassicSubpage}
        onOpenStarShop={() => {
          stopSpeech();
          setIsStarShopOpen(true);
        }}
        onOpenStickerBook={() => handleTabChange('stickers')}
        ownedStickersCount={(v2Journey.ownedStickers || []).length}
        onOpenPraiseCinema={() => {
          stopSpeech();
          setPraiseCinemaState((prev) => ({ ...prev, isOpen: true }));
        }}
        streak={state.streak || 1}
        isMuted={state.soundMuted}
        onToggleMute={handleToggleMute}
        onOpenWalkieTalkie={() => setIsWalkieTalkieOpen(true)}
        onOpenDailyRecall={() => setIsDailyRecallOpen(true)}
        childName={childName}
        familySync={familySync}
      />

      {/* Main Content Arena */}
      <main className={`flex-1 w-full flex flex-col items-center ${isPrintableOpen || isCertificateOpen ? 'print:hidden' : ''}`}>
        {/* Unified Version 2 Single-Track Journey Home OR Focused Daily Session */}
        {(currentTab === 'island' || (currentTab !== 'parent' && !VALID_KID_TABS.has(currentTab))) && (
          activeV2DayNumber !== null ? (
            <V2DailySession
              key={`v2-day-${activeV2DayNumber}`}
              dayNumber={activeV2DayNumber}
              v2Journey={v2Journey}
              childName={childName}
              leoCostume={state.equippedAccessory || 'cap'}
              isMuted={state.soundMuted}
              reviewItems={reviewItems}
              onBackToPath={() => {
                stopSpeech();
                setActiveV2DayNumber(null);
              }}
              onMarkStep={handleMarkV2Step}
              onRewardEarned={handleRewardEarned}
              onWordResult={handleWordResult}
              onCompleteSession={handleCompleteV2Session}
            />
          ) : (
            <V2JourneyHub
              childName={childName}
              v2Journey={v2Journey}
              availableStars={availableStars}
              streak={state.streak || 1}
              dueReviewCount={dueReviewCount}
              leoCostume={state.equippedAccessory || 'cap'}
              isMuted={state.soundMuted}
              onStartDay={handleStartV2Day}
              onDismissWelcome={handleDismissV2Welcome}
              onMoveSticker={handleMoveV2Sticker}
              onOpenStarShop={() => {
                stopSpeech();
                setIsStarShopOpen(true);
              }}
              onOpenStickerBook={() => handleTabChange('stickers')}
              onOpenPraiseCinema={(episodeId) => {
                stopSpeech();
                setPraiseCinemaState({
                  isOpen: true,
                  episodeId: episodeId || (v2Journey.unlockedEpisodes?.[0] || 'ep-1'),
                });
              }}
              onOpenWalkieTalkie={() => setIsWalkieTalkieOpen(true)}
            />
          )
        )}

        {/* Daily Mission Hub */}
        {currentTab === 'daily' && (
          <DailyMissionHub
            key={`${selectedDayId}-${requestedQuestStep.seq}`}
            dailyChecklist={state.dailyChecklist || {}}
            onToggleChecklistItem={handleToggleChecklistItem}
            dailyQuizAnswers={state.dailyQuizAnswers || {}}
            onSaveDailyQuizAnswer={handleSaveDailyQuizAnswer}
            onResetDailyQuizQuestions={handleResetDailyQuizQuestions}
            onRewardEarned={handleRewardEarned}
            onQuestionCompleted={handleQuestionCompleted}
            onOpenDiscoveryGame={() => setCurrentTab('discovery')}
            onOpenStory={() => setCurrentTab('story')}
            onOpenDailyRecall={() => setIsDailyRecallOpen(true)}
            onOpenPrintable={handleOpenPrintable}
            selectedDayId={selectedDayId}
            onSelectDayId={handleSelectDayId}
            initialStep={requestedQuestStep.dayId === selectedDayId ? requestedQuestStep.step : null}
            questProgress={state.questProgress || {}}
            leoCostume={state.equippedAccessory || 'cap'}
            onMarkQuestStep={handleMarkQuestStep}
            onMarkSpokenPhrase={handleMarkSpokenPhrase}
            onBackToIsland={() => handleTabChange('island')}
            onTriggerSillyGuest={handleTriggerSillyGuest}
            childName={childName}
            isMuted={state.soundMuted}
          />
        )}

        {/* 5-Stage Progressive Level Discovery Game */}
        {currentTab === 'discovery' && (
          <LevelDiscoveryGame
            discoveryResults={state.discoveryResults || {}}
            onSaveDiscoveryResult={handleSaveDiscoveryResult}
            onClearDiscoveryQuestions={handleClearDiscoveryQuestions}
            onResetDiscovery={handleResetDiscovery}
            onRewardEarned={handleRewardEarned}
            onQuestionCompleted={handleQuestionCompleted}
            onOpenPrintable={handleOpenPrintable}
            onSwitchToDay={handleSwitchToDay}
            onTriggerSillyGuest={handleTriggerSillyGuest}
            isMuted={state.soundMuted}
            childName={childName}
          />
        )}

        {/* Guru Feature 2: Phonics Letter-Brick Snapping */}
        {currentTab === 'phonics' && (
          <PhonicsBuilder
            onRewardEarned={handleRewardEarned}
            onNavigateToWorkshop={() => setCurrentTab('collection')}
            isMuted={state.soundMuted}
            childName={childName}
            childAge={childAge}
          />
        )}

        {/* Spot 7 Differences Explorer */}
        {currentTab === 'differences' && (
          <SceneExplorer
            onRewardEarned={handleRewardEarned}
            onNavigateToWorkshop={() => setCurrentTab('collection')}
            isMuted={state.soundMuted}
          />
        )}

        {/* Story Mode Switcher: Interactive Scenes vs Mini Reading Books */}
        {(currentTab === 'story' || currentTab === 'books') && (
          <div className="w-full max-w-4xl mx-auto px-3 pt-3 pb-0 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleTabChange('story')}
              className={`px-3.5 py-1.5 rounded-xl border-2 font-display font-black text-xs sm:text-sm transition cursor-pointer ${
                currentTab === 'story'
                  ? 'bg-purple-600 text-white border-purple-800 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-purple-300'
              }`}
            >
              🗺️ Story Scenes
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('books')}
              className={`px-3.5 py-1.5 rounded-xl border-2 font-display font-black text-xs sm:text-sm transition cursor-pointer ${
                currentTab === 'books'
                  ? 'bg-blue-600 text-white border-blue-800 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              📖 Mini Books
            </button>
          </div>
        )}

        {/* Story Adventure with Voice Talk & Karaoke */}
        {currentTab === 'story' && (
          <StoryAdventure
            onRewardEarned={handleRewardEarned}
            onNavigateToWorkshop={() => setCurrentTab('collection')}
            isMuted={state.soundMuted}
            childName={childName}
            childAge={childAge}
            geminiApiKey={geminiApiKey}
          />
        )}

        {currentTab === 'books' && (
          <MiniBooksReader
            onRewardEarned={handleRewardEarned}
            isMuted={state.soundMuted}
            childName={childName}
          />
        )}

        {/* Clean Back-to-Arcade Bar inside Individual Mini-Games */}
        {['silly_sentences', 'balloons', 'phonics', 'differences', 'memory', 'sound_pairs', 'rhymes', 'questions', 'quick_speak', 'smart_review', 'listen_color', 'put_it', 'tiger_prep', 'detective_5w', 'collection', 'discovery', 'arena'].includes(currentTab) && (
          <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 pb-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleTabChange('games')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white hover:bg-rose-50 text-slate-800 border-2 border-slate-200 hover:border-rose-300 font-display font-black text-xs sm:text-sm shadow-2xs cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Arcade</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('island')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-900 border-2 border-sky-200 font-display font-black text-xs sm:text-sm shadow-2xs cursor-pointer transition"
            >
              <span>🏝️ Island Map</span>
            </button>
          </div>
        )}

        {/* Curated Arcade Pier */}
        {currentTab === 'games' && (
          <ArcadeHub
            childName={childName}
            stars={state.stars}
            dueReviewCount={dueReviewCount}
            leoCostume={state.equippedAccessory || 'cap'}
            onSelectGame={(gameId) => handleTabChange(gameId)}
            onOpenWalkieTalkie={() => setIsWalkieTalkieOpen(true)}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'silly_sentences' && (
          <SillySentenceGame
            onRewardEarned={handleRewardEarned}
            costume={state.equippedAccessory || 'cap'}
            isMuted={state.soundMuted}
          />
        )}

        {/* Active Listening Balloon Pop */}
        {currentTab === 'balloons' && (
          <BalloonPopGame
            onRewardEarned={handleRewardEarned}
            onQuestionCompleted={handleQuestionCompleted}
            customWords={state.customWords || []}
            onNavigateToWorkshop={() => setCurrentTab('daily')}
            onTriggerSillyGuest={handleTriggerSillyGuest}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'memory' && (
          <AudioMemoryGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'sound_pairs' && (
          <SoundDetectiveGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'rhymes' && (
          <RhymingPairsGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'questions' && (
          <QuestionQuizGame
            onRewardEarned={handleRewardEarned}
            onTriggerSillyGuest={handleTriggerSillyGuest}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'quick_speak' && (
          <QuickSpeakGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'smart_review' && (
          <SmartReviewGame
            onRewardEarned={handleRewardEarned}
            onQuestionCompleted={handleQuestionCompleted}
            customWords={state.customWords || []}
            childName={childName}
            childAge={childAge}
            geminiApiKey={geminiApiKey}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'listen_color' && (
          <ListenColorGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'put_it' && (
          <PutItThereGame onRewardEarned={handleRewardEarned} isMuted={state.soundMuted} />
        )}

        {currentTab === 'tiger_prep' && (
          <TigerPrepositionsLab
            childName={childName}
            onRewardEarned={handleRewardEarned}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'detective_5w' && (
          <FiveWDetectiveGame
            childName={childName}
            onRewardEarned={handleRewardEarned}
            isMuted={state.soundMuted}
          />
        )}

        {currentTab === 'stickers' && (
          <StickerBookPage
            childName={childName}
            v2Journey={v2Journey}
            availableStars={availableStars}
            isMuted={state.soundMuted}
            onPurchaseItem={handlePurchaseV2Item}
            onTogglePinSticker={handleTogglePinV2Sticker}
            onMoveSticker={handleMoveV2Sticker}
            onUpdateStickerTransform={handleUpdateV2StickerTransform}
            onReplacePlacedStickers={handleReplacePlacedV2Stickers}
            onSelectBackdrop={handleSelectV2Backdrop}
            onRewardEarned={handleRewardEarned}
            onGrantPetXp={(xp) =>
              setState((prev) => ({
                ...prev,
                v2Journey: {
                  ...(prev.v2Journey || {}),
                  petXp: ((prev.v2Journey || {}).petXp || 0) + Math.max(0, Number(xp) || 0),
                },
              }))
            }
            onOpenStarShop={() => {
              stopSpeech();
              setIsStarShopOpen(true);
            }}
          />
        )}

        {currentTab === 'collection' && (
          <StickerCollection
            bricks={state.bricks}
            cardLevels={state.cardLevels || {}}
            onEvolveCard={handleEvolveCard}
            onRewardEarned={handleRewardEarned}
            unlockedStages={state.unlockedStages || { rocket: [1], racecar: [], castle: [] }}
            onUnlockStage={handleUnlockStage}
            unlockedAccessories={state.unlockedAccessories || ['cap']}
            equippedAccessory={state.equippedAccessory || 'cap'}
            onUnlockAccessory={handleUnlockAccessory}
            onEquipAccessory={handleEquipAccessory}
            onNavigateToArena={() => handleTabChange('arena')}
            isMuted={state.soundMuted}
            childName={childName}
            childAge={childAge}
            geminiApiKey={geminiApiKey}
          />
        )}

        {/* Traditional Quiz Arena */}
        {currentTab === 'arena' && (
          <GameArena
            curriculumLevels={CURRICULUM_LEVELS}
            customWords={state.customWords || []}
            onRewardEarned={handleRewardEarned}
            onWordResult={handleWordResult}
            onNavigateToWorkshop={() => setCurrentTab('collection')}
            onQuestionCompleted={handleQuestionCompleted}
            isAdventureStarted={true}
            isMuted={state.soundMuted}
            childName={childName}
            childAge={childAge}
            geminiApiKey={geminiApiKey}
          />
        )}

        {/* Parent Hub & Multi-Child Settings */}
        {currentTab === 'parent' && (
          <ParentDashboard
            streak={state.streak}
            playtimeMinutes={state.playtimeMinutes}
            totalQuestionsAnswered={state.totalQuestionsAnswered || 0}
            masteredWords={state.masteredWords || []}
            practicingWords={state.practicingWords || []}
            questProgress={state.questProgress || {}}
            dailyQuizAnswers={state.dailyQuizAnswers || {}}
            curriculumLevels={CURRICULUM_LEVELS}
            customWords={state.customWords || []}
            personalNotes={state.personalNotes || ''}
            profiles={state.profiles || []}
            activeProfileId={state.activeProfileId || 'p-1'}
            appState={state}
            familySync={familySync}
            v2Journey={v2Journey}
            availableStars={availableStars}
            onSetV2PlacementDay={handleSetV2PlacementDay}
            onGrantBonusStars={handleGrantBonusStars}
            onFulfillCoupon={handleFulfillCoupon}
            onLaunchClassicTab={(tabId) => handleTabChange(tabId)}
            onAddCustomWord={handleAddCustomWord}
            onDeleteCustomWord={handleDeleteCustomWord}
            onResetProgress={handleResetProgress}
            onCloseDashboard={() => setCurrentTab('island')}
            isMuted={state.soundMuted}
            childName={childName}
            childAge={childAge}
            geminiApiKey={geminiApiKey}
            onUpdateProfile={handleUpdateProfile}
            onSwitchProfile={handleSwitchProfile}
            onCreateProfile={handleCreateProfile}
            onImportBackup={handleImportBackup}
            onOpenCertificate={() => setIsCertificateOpen(true)}
          />
        )}
      </main>

      {/* Mobile Sticky Thumb Bar (Clean Single-Track Controls + iPhone Safe Area) */}
      <div
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-800 px-2 pt-2 flex items-center justify-around print:hidden"
      >
        <button
          onClick={() => handleTabChange('island')}
          className={`min-h-[50px] flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer ${
            currentTab === 'island' ? 'text-sky-400 font-black' : 'text-slate-400'
          }`}
        >
          <Map className="w-5 h-5" />
          <span>Path</span>
        </button>

        <button
          onClick={() => handleTabChange('stickers')}
          className={`min-h-[50px] flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer ${
            currentTab === 'stickers' ? 'text-amber-300 font-black' : 'text-slate-400'
          }`}
        >
          <span className="text-lg leading-none">🎨</span>
          <span>Stickers</span>
        </button>

        <button
          onClick={() => {
            stopSpeech();
            setIsStarShopOpen(true);
          }}
          className="min-h-[50px] flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-amber-300 cursor-pointer"
        >
          <Star className="w-5 h-5" />
          <span>Shop</span>
        </button>

        <button
          onClick={() => setIsWalkieTalkieOpen(true)}
          className="min-h-[50px] flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-emerald-300 cursor-pointer"
        >
          <Radio className="w-5 h-5" />
          <span>Leo</span>
        </button>

        <button
          onClick={() => handleTabChange('parent')}
          className={`min-h-[50px] flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer ${
            currentTab === 'parent' ? 'text-emerald-400 font-black' : 'text-slate-400'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span>Parent</span>
        </button>
      </div>

      {/* V2 Session Summary Modal (Stars, Pet XP, Mystery Sticker Capsule) */}
      <V2SessionSummaryModal
        isOpen={Boolean(v2SessionSummary)}
        summary={v2SessionSummary}
        childName={childName}
        isMuted={state.soundMuted}
        onContinueToPath={() => {
          setV2SessionSummary(null);
          setActiveV2DayNumber(null);
        }}
        onReplayDay={() => {
          const dayNum = v2SessionSummary?.dayNumber || activeV2DayNumber || 1;
          setV2SessionSummary(null);
          setActiveV2DayNumber(dayNum);
        }}
        onOpenPraiseEpisode={(epId) => {
          setV2SessionSummary(null);
          setActiveV2DayNumber(null);
          setPraiseCinemaState({ isOpen: true, episodeId: epId || 'ep-1' });
        }}
      />

      {/* V2 Star Shop & Sticker Studio Modal */}
      <StarShopModal
        isOpen={isStarShopOpen}
        onClose={() => {
          stopSpeech();
          setIsStarShopOpen(false);
        }}
        v2Journey={v2Journey}
        availableStars={availableStars}
        childName={childName}
        isMuted={state.soundMuted}
        onPurchaseItem={handlePurchaseV2Item}
        onTogglePinSticker={handleTogglePinV2Sticker}
        onSelectBackdrop={handleSelectV2Backdrop}
        onOpenStickerBook={() => handleTabChange('stickers')}
        onOpenEpisode={(epId) => {
          setIsStarShopOpen(false);
          setPraiseCinemaState({ isOpen: true, episodeId: epId || 'ep-1' });
        }}
      />

      {/* Custom Deniz Praise Cinema Modal */}
      <DenizPraiseVideoModal
        isOpen={praiseCinemaState.isOpen}
        onClose={() => {
          stopSpeech();
          setPraiseCinemaState((prev) => ({ ...prev, isOpen: false }));
        }}
        episodes={V2_PRAISE_EPISODES}
        unlockedEpisodes={v2Journey.unlockedEpisodes || ['ep-1']}
        initialEpisodeId={praiseCinemaState.episodeId}
        childName={childName}
        isMuted={state.soundMuted}
      />

      {/* Black & White Printable 10-Question Test Worksheet Modal */}
      <PrintableMissionSheetModal
        isOpen={isPrintableOpen}
        onClose={() => setIsPrintableOpen(false)}
        childName={childName}
        childAge={childAge}
        printConfig={printConfig}
        isMuted={state.soundMuted}
      />

      {/* Math Gate Modal for Parent Protection */}
      <MathGateModal
        isOpen={isMathGateOpen}
        onClose={() => setIsMathGateOpen(false)}
        onSuccess={handleMathGateSuccess}
        isMuted={state.soundMuted}
      />

      {/* Walkie-Talkie Open-Ended Gemini Companion Modal */}
      <WalkieTalkieModal
        isOpen={isWalkieTalkieOpen}
        onClose={() => {
          stopSpeech();
          setIsWalkieTalkieOpen(false);
        }}
        onRewardEarned={handleRewardEarned}
        childName={childName}
        childAge={childAge}
        geminiApiKey={geminiApiKey}
        personalContext={state.personalNotes || ''}
        learningContext={leoLearningContext}
        leoCostume={state.equippedAccessory || 'cap'}
        isMuted={state.soundMuted}
      />

      {/* Printable Refrigerator Diploma / Certificate Modal */}
      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        childName={childName}
        childAge={childAge}
        masteredWordsCount={(state.masteredWords || []).length || 18}
        totalBricks={state.bricks || 12}
        totalStars={state.stars || 36}
        isMuted={state.soundMuted}
      />

      {/* Animated Silly Island Pop-In Comedy Overlay */}
      <SillyPopInOverlay
        key={sillyPopup?.triggerId || 'silly-idle'}
        guest={sillyPopup?.guest || null}
        isQuizSurprise={Boolean(sillyPopup?.isQuizSurprise)}
        isMuted={state.soundMuted}
        onClose={handleCloseSillyPopup}
      />

      <UpdateBanner />
    </div>
    </Suspense>
  );
}
