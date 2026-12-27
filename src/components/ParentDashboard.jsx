import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  BookOpen,
  PlusCircle,
  Trash2,
  Volume2,
  Flame,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  RefreshCw,
  LogOut,
  User,
  Key,
  Eye,
  EyeOff,
  Check,
  Bot,
  ExternalLink,
  Download,
  Upload,
} from 'lucide-react';
import { speakEnglish, speakTurkish, precacheSpeechLibrary } from '../utils/speech';
import { getStoryWorlds } from '../data/storyData';
import { DAILY_EXPEDITION_DAYS, DISCOVERY_STAGES, getWorksheetQuestions } from '../data/dailyMissionsData';
import { getIslandOverallSummary } from '../data/islandMapData';
import { EXTRA_LEVELS } from '../data/extraLevelsData';
import { SCENES_DATA } from '../data/scenesData';
import { playTap, playSuccessChime, playGentleWobble } from '../utils/soundEffects';
import { testGeminiApiKey } from '../utils/gemini';
import { getEffectiveGroqApiKey, saveGroqApiKey, testGroqApiKey } from '../utils/groq';
import { getWeeklySummary, getAllReviewItems, addWordToReview } from '../utils/reviewTracker';
import { readDailyLogs } from '../utils/dailyMemory';
import { loadCompletedSet } from '../utils/seenTracker';
import { exportStateSnapshot, validateImportedState } from '../utils/storage';
import { V2_UNITS, V2_DAY_SCHEDULE, getCumulativeVocabularySet } from '../data/v2WordSchedule';
import { V2_FAMILY_COUPONS } from '../data/v2RewardsData';
import FamilySyncPanel from './FamilySyncPanel';

export default function ParentDashboard({
  streak,
  playtimeMinutes: _playtimeMinutes,
  totalQuestionsAnswered,
  masteredWords,
  practicingWords,
  curriculumLevels,
  customWords,
  questProgress = {},
  dailyQuizAnswers = {},
  onAddCustomWord,
  onDeleteCustomWord,
  onResetProgress,
  onCloseDashboard,
  isMuted,
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
  personalNotes = '',
  profiles = [],
  activeProfileId = 'p-1',
  appState = null,
  familySync,
  onUpdateProfile,
  onSwitchProfile,
  onCreateProfile,
  onImportBackup,
  onOpenCertificate,
  v2Journey = null,
  availableStars = 0,
  onSetV2PlacementDay,
  onGrantBonusStars,
  onFulfillCoupon,
  onLaunchClassicTab,
}) {
  // Child Profile & Gemini AI state
  const [profileName, setProfileName] = useState(childName);
  const [profileAge, setProfileAge] = useState(childAge);
  const [notesInput, setNotesInput] = useState(personalNotes || '');
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingApiKey, setTestingApiKey] = useState(false);
  const [apiTestResult, setApiTestResult] = useState(null);
  const [groqKeyInput, setGroqKeyInput] = useState(() => getEffectiveGroqApiKey());
  const [showGroqKey, setShowGroqKey] = useState(false);
  const [testingGroqKey, setTestingGroqKey] = useState(false);
  const [groqTestResult, setGroqTestResult] = useState(null);
  const [groqSaved, setGroqSaved] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [geminiSaved, setGeminiSaved] = useState(false);
  const [precacheStatus, setPrecacheStatus] = useState(null);
  const [backupNotice, setBackupNotice] = useState(null);
  const [sentReviewWords, setSentReviewWords] = useState({});

  // New word form state
  const [newWord, setNewWord] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newCategory, setNewCategory] = useState('Home');
  const [newHintSentence, setNewHintSentence] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [selectedLogDate, setSelectedLogDate] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'profile' | 'gemini' | 'words' | 'add'
  const [selectedPlacementDay, setSelectedPlacementDay] = useState(
    Math.max(1, Math.min(36, Number(v2Journey?.currentDayNumber) || 1))
  );

  useEffect(() => {
    if (v2Journey?.currentDayNumber) {
      setSelectedPlacementDay(Math.max(1, Math.min(36, Number(v2Journey.currentDayNumber))));
    }
  }, [v2Journey?.currentDayNumber]);

  // Map all curriculum items for lookup
  const allCurriculumItems = [
    ...curriculumLevels.flatMap(l => l.items),
    ...customWords,
  ];

  const masteredItemsList = allCurriculumItems.filter(item => masteredWords.includes(item.id));
  const practicingItemsList = allCurriculumItems.filter(item => practicingWords.includes(item.id));

  const reviewItems = getAllReviewItems();
  const reviewMasteredList = reviewItems.filter((i) => (i.mastered || 0) > 0 && (i.misses || 0) === 0);
  const reviewTrickyList = reviewItems.filter((i) => (i.misses || 0) > 0);
  const combinedMasteredCount = new Set([
    ...masteredItemsList.map((i) => i.word.toLowerCase()),
    ...reviewMasteredList.map((i) => i.word.toLowerCase()),
  ]).size;
  const combinedPracticingCount = new Set([
    ...practicingItemsList.map((i) => i.word.toLowerCase()),
    ...reviewTrickyList.map((i) => i.word.toLowerCase()),
  ]).size;
  const booksReadCount = loadCompletedSet('lego_completed_minibooks_v1').size;
  const phonicsDoneCount = loadCompletedSet('lego_phonics_completed_v1').size;

  // Form submission
  const handleAddWordSubmit = (e) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;

    const customItem = {
      id: `custom_${Date.now()}`,
      word: newWord.trim().charAt(0).toUpperCase() + newWord.trim().slice(1),
      translation: newTranslation.trim().charAt(0).toUpperCase() + newTranslation.trim().slice(1),
      phonetic: newPhonetic.trim() || newWord.trim(),
      category: newCategory,
      icon: 'Star',
      bgClass: 'bg-purple-600 hover:bg-purple-700 text-white',
      borderClass: 'border-purple-800',
      studColor: '#c084fc',
      hintSentence: newHintSentence.trim() || `Like a nice ${newWord.trim()}! ⭐`,
      hintSentenceTr: `Güzel bir ${newTranslation.trim()} gibi!`,
      dateAdded: new Date().toISOString(),
    };

    onAddCustomWord(customItem);
    playSuccessChime(isMuted);

    // Reset form
    setNewWord('');
    setNewTranslation('');
    setNewPhonetic('');
    setNewHintSentence('');
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    if (onUpdateProfile) {
      onUpdateProfile({
        childName: profileName.trim(),
        childAge: Number(profileAge) || 7,
        geminiApiKey: apiKeyInput.trim(),
        personalNotes: notesInput,
      });
    }
    playSuccessChime(isMuted);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleSaveGemini = (e) => {
    e.preventDefault();
    if (apiKeyInput.trim() && apiKeyInput.trim().length < 20) {
      setApiTestResult({ success: false, message: 'Please enter a complete Gemini API key or leave it blank.' });
      return;
    }
    if (onUpdateProfile) {
      onUpdateProfile({
        childName: profileName.trim() || 'Deniz',
        childAge: Number(profileAge) || 7,
        geminiApiKey: apiKeyInput.trim(),
      });
    }
    playSuccessChime(isMuted);
    setGeminiSaved(true);
    setTimeout(() => setGeminiSaved(false), 2500);
  };

  const handleTestGeminiConnection = async () => {
    setTestingApiKey(true);
    setApiTestResult(null);
    const res = await testGeminiApiKey(apiKeyInput);
    setTestingApiKey(false);
    setApiTestResult(res);
    if (res.success) {
      playSuccessChime(isMuted);
    } else {
      playGentleWobble(isMuted);
    }
  };

  const handleSaveGroq = (e) => {
    e.preventDefault();
    const cleaned = groqKeyInput.trim();
    if (cleaned && cleaned.length < 10) {
      setGroqTestResult({ success: false, message: 'Please enter a valid Groq API key (starts with gsk_) or leave blank.' });
      return;
    }
    saveGroqApiKey(cleaned);
    playSuccessChime(isMuted);
    setGroqSaved(true);
    setTimeout(() => setGroqSaved(false), 2500);
  };

  const handleTestGroqConnection = async () => {
    setTestingGroqKey(true);
    setGroqTestResult(null);
    const res = await testGroqApiKey(groqKeyInput);
    setTestingGroqKey(false);
    setGroqTestResult(res);
    if (res.success) {
      playSuccessChime(isMuted);
    } else {
      playGentleWobble(isMuted);
    }
  };

  const collectSpeechTexts = (value, key = '') => {
    if (typeof value === 'string') {
      const ignoredKeys = ['id', 'audioKey', 'sceneImage', 'image', 'emoji', 'color', 'themeColor'];
      if (!ignoredKeys.includes(key) && value.trim().length > 1) return [value];
      return [];
    }
    if (Array.isArray(value)) {
      return value.flatMap((item) => collectSpeechTexts(item, key));
    }
    if (value && typeof value === 'object') {
      return Object.entries(value).flatMap(([childKey, childValue]) =>
        collectSpeechTexts(childValue, childKey)
      );
    }
    return [];
  };

  const handlePrecacheSpeech = async () => {
    setPrecacheStatus({ completed: 0, total: 0, failed: 0, running: true });
    const library = [
      ...collectSpeechTexts(curriculumLevels),
      ...collectSpeechTexts(customWords),
      ...collectSpeechTexts(getStoryWorlds(childName)),
      ...collectSpeechTexts(DAILY_EXPEDITION_DAYS),
      ...collectSpeechTexts(DISCOVERY_STAGES),
      ...collectSpeechTexts(EXTRA_LEVELS),
      ...collectSpeechTexts(SCENES_DATA),
    ];
    const result = await precacheSpeechLibrary(library, {
      onProgress: (progress) => {
        setPrecacheStatus({
          completed: progress.completed,
          total: progress.total,
          failed: progress.failed.length,
          running: true,
        });
      },
    });
    setPrecacheStatus({
      completed: result.completed,
      total: result.total,
      failed: result.failed.length,
      stoppedReason: result.stoppedReason,
      running: false,
    });
  };

  const handleTestAudio = (lang, text) => {
    playTap(isMuted);
    if (!text) return;
    if (lang === 'en') {
      speakEnglish(text);
    } else {
      speakTurkish(text);
    }
  };

  return (
    <div className="w-full max-w-none px-3 sm:px-6 lg:px-10 py-4 sm:py-6 flex-1">
      
      {/* Top Header */}
      <div className="bg-white rounded-3xl border-4 border-slate-800 p-4 sm:p-6 shadow-xl mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 border-2 border-amber-600 text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-slate-800">
                Parent Dashboard 👨‍👩‍👦
              </h2>
              <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-300">
                PIN Unlocked
              </span>
            </div>
            <p className="text-xs text-slate-500 font-bold">
              Personalize for {childName}, manage AI voice listening, and track learning progress.
            </p>
          </div>
        </div>

        <button
          onClick={onCloseDashboard}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold rounded-xl border-2 border-slate-300 text-xs flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit to Game</span>
        </button>
      </div>

      {/* Tabs Bar (Scrollable on small devices) */}
      <div className="flex items-center gap-2 mb-6 border-b-2 border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-amber-500 text-white border-2 border-amber-700 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          📊 Progress & Stats
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'profile'
              ? 'bg-blue-600 text-white border-2 border-blue-800 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Child Profile ({profileName})</span>
        </button>
        <button
          onClick={() => setActiveTab('gemini')}
          className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'gemini'
              ? 'bg-purple-600 text-white border-2 border-purple-800 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bot className="w-4 h-4 text-amber-300" />
          <span>Gemini AI Voice {apiKeyInput ? '🟢' : '⚪'}</span>
        </button>
        <button
          onClick={() => setActiveTab('words')}
          className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'words'
              ? 'bg-amber-500 text-white border-2 border-amber-700 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          📚 Words ({combinedMasteredCount})
        </button>
        <button
          onClick={() => setActiveTab('add')}
          className={`px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'add'
              ? 'bg-amber-500 text-white border-2 border-amber-700 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          ➕ Custom Words ({customWords.length})
        </button>
      </div>

      {/* Tab 1: Overview & Metrics */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Version 2 Single-Track Journey Controls */}
          {(() => {
            const currentV2Day = Math.max(1, Math.min(36, Number(v2Journey?.currentDayNumber) || 1));
            const currentDayEntry =
              V2_DAY_SCHEDULE.find((d) => d.dayNumber === currentV2Day) || V2_DAY_SCHEDULE[0];
            const currentUnitEntry =
              V2_UNITS.find((u) => u.number === currentDayEntry?.unitNumber) || V2_UNITS[0];
            const unlockedWordCount = getCumulativeVocabularySet(currentV2Day).size;
            const lifetimeStars = appState?.stars || 0;
            const v1BackupStatus =
              typeof window !== 'undefined' && window.localStorage.getItem('lego_english_v1_backup')
                ? 'Saved'
                : 'Clean Start';
            const redeemedCouponsList = Array.isArray(v2Journey?.redeemedCoupons)
              ? v2Journey.redeemedCoupons
              : [];

            return (
              <div className="bg-gradient-to-br from-sky-50 via-white to-indigo-50 border-4 border-sky-400 rounded-3xl p-4 sm:p-6 shadow-md space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
                        🚀 Version 2 Single-Track Journey Controls
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-600 text-white font-display font-black text-xs">
                        v2.0
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 font-bold mt-0.5">
                      Unit {currentUnitEntry.number}: {currentUnitEntry.titleEn} · Day {currentV2Day} of 36 ({currentDayEntry.titleEn})
                    </p>
                  </div>

                  {onGrantBonusStars && (
                    <button
                      type="button"
                      onClick={() => {
                        playSuccessChime(isMuted);
                        onGrantBonusStars(10);
                      }}
                      className="px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black text-xs sm:text-sm border-2 border-amber-500 shadow-xs cursor-pointer transition"
                    >
                      +10 ⭐ Bravo Bonus
                    </button>
                  )}
                </div>

                {/* V2 Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="bg-white border-2 border-sky-200 rounded-2xl p-3">
                    <div className="text-slate-500 font-bold">Current Position</div>
                    <div className="font-display font-black text-base text-sky-900 mt-0.5">
                      Day {currentV2Day} / 36
                    </div>
                    <div className="text-[11px] font-bold text-sky-700">
                      {currentUnitEntry.emoji} Unit {currentUnitEntry.number}
                    </div>
                  </div>

                  <div className="bg-white border-2 border-emerald-200 rounded-2xl p-3">
                    <div className="text-slate-500 font-bold">Words Unlocked</div>
                    <div className="font-display font-black text-base text-emerald-800 mt-0.5">
                      {unlockedWordCount} words
                    </div>
                    <div className="text-[11px] font-bold text-emerald-700">
                      Cumulative V2 Set
                    </div>
                  </div>

                  <div className="bg-white border-2 border-amber-200 rounded-2xl p-3">
                    <div className="text-slate-500 font-bold">Stars (Lifetime / Shop)</div>
                    <div className="font-display font-black text-base text-amber-800 mt-0.5">
                      ⭐ {lifetimeStars} / {availableStars}
                    </div>
                    <div className="text-[11px] font-bold text-amber-700">
                      Total Earned vs Spendable
                    </div>
                  </div>

                  <div className="bg-white border-2 border-indigo-200 rounded-2xl p-3">
                    <div className="text-slate-500 font-bold">V1 Backup Status</div>
                    <div className="font-display font-black text-base text-indigo-900 mt-0.5">
                      {v1BackupStatus}
                    </div>
                    <div className="text-[11px] font-bold text-indigo-700">
                      Safe Migration Snapshot
                    </div>
                  </div>
                </div>

                {/* Level / Starting Day Selector */}
                <div className="bg-white border-2 border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                  <label
                    htmlFor="v2-placement-day-select"
                    className="block font-display font-black text-xs sm:text-sm text-slate-800"
                  >
                    🎯 Level / Starting Day Selector
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <select
                      id="v2-placement-day-select"
                      value={selectedPlacementDay}
                      onChange={(e) => setSelectedPlacementDay(Number(e.target.value))}
                      className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-300 bg-slate-50 text-slate-900 font-bold text-xs sm:text-sm focus:outline-none focus:border-sky-500"
                    >
                      {V2_DAY_SCHEDULE.map((day) => (
                        <option key={day.dayNumber} value={day.dayNumber}>
                          Unit {day.unitNumber} · Day {day.dayNumber}: {day.titleEn}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!onSetV2PlacementDay}
                      onClick={() => {
                        playSuccessChime(isMuted);
                        onSetV2PlacementDay?.(selectedPlacementDay);
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-display font-black text-xs sm:text-sm border-2 border-sky-800 cursor-pointer transition whitespace-nowrap"
                    >
                      Apply Level
                    </button>
                  </div>
                </div>

                {/* Redeemed Golden Tickets */}
                <div className="bg-white border-2 border-amber-200 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-black text-xs sm:text-sm text-slate-800">
                      🎟️ Redeemed Golden Tickets ({redeemedCouponsList.length})
                    </h4>
                  </div>
                  {redeemedCouponsList.length === 0 ? (
                    <p className="text-xs text-slate-500 font-bold">
                      No Golden Tickets redeemed yet. {childName} can trade stars for family coupons in the Star Shop!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {redeemedCouponsList.map((coupon, idx) => {
                        const couponId = typeof coupon === 'string' ? coupon : coupon?.id;
                        const couponMeta = V2_FAMILY_COUPONS.find((c) => c.id === couponId);
                        const couponKey =
                          typeof coupon === 'string'
                            ? coupon
                            : coupon?.key || coupon?.redeemedAt || coupon?.id || `coupon-${idx}`;
                        const isFulfilled = Boolean(typeof coupon === 'object' && coupon?.fulfilled);

                        return (
                          <div
                            key={`${couponKey}-${idx}`}
                            className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                              isFulfilled
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-amber-50 border-amber-200 text-slate-900'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-lg">{couponMeta?.emoji || '🎟️'}</span>
                              <div>
                                <div className="font-black">
                                  {couponMeta?.titleEn || couponId || 'Family Coupon'}
                                </div>
                                {typeof coupon === 'object' && coupon?.redeemedAt && (
                                  <div className="text-[11px] text-slate-500 font-bold">
                                    Redeemed {new Date(coupon.redeemedAt).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>

                            {isFulfilled ? (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-200/70 text-emerald-900 font-black text-[11px]">
                                Fulfilled ✓
                              </span>
                            ) : (
                              onFulfillCoupon && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    playSuccessChime(isMuted);
                                    onFulfillCoupon(couponKey);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-black text-[11px] cursor-pointer transition"
                                >
                                  Mark Fulfilled ✓
                                </button>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Classic Extra Activities */}
                {onLaunchClassicTab && (
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-2">
                    <div className="font-display font-black text-xs sm:text-sm text-slate-800">
                      🧰 Classic Extra Activities (Optional V1 Tools)
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        { id: 'books', label: '📚 Mini Books' },
                        { id: 'phonics', label: '🔤 Phonics Lab' },
                        { id: 'discovery', label: '🧭 Discovery' },
                        { id: 'collection', label: '🃏 Word Cards' },
                      ].map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            playTap(isMuted);
                            onLaunchClassicTab(tool.id);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-display font-bold text-xs cursor-pointer transition"
                        >
                          {tool.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
          {(() => {
            const logs = readDailyLogs();
            const entries = Object.entries(logs).sort().reverse();
            if (entries.length === 0) return null;
            const activeEntry =
              entries.find(([d]) => d === selectedLogDate) || entries[0];
            const [activeDate, activeLog] = activeEntry;
            const timelineEvents = Array.isArray(activeLog.events)
              ? [...activeLog.events].reverse()
              : [];

            return (
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="font-display font-black text-base sm:text-lg text-slate-800">
                      📋 Günlük Çalışma Kaydı (Detaylı Log)
                    </h3>
                    <p className="text-xs text-slate-500 font-bold">
                      Seçilen günde çözülen sorular, okunan kitaplar, oynanan oyunlar ve saatli akış
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 font-black bg-slate-100 px-2.5 py-1 rounded-full">
                    {entries.length} gün kayıtlı
                  </span>
                </div>

                {/* Day Selector Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {entries.slice(0, 14).map(([date, log]) => {
                    const isSel = date === activeDate;
                    return (
                      <button
                        key={date}
                        type="button"
                        onClick={() => setSelectedLogDate(date)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap border cursor-pointer transition ${
                          isSel
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        📅 {date} ({log.stars || 0} ⭐)
                      </button>
                    );
                  })}
                </div>

                {/* Selected Day Summary Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-center">
                    <div className="font-black text-amber-800 text-base">⭐ {activeLog.stars || 0}</div>
                    <div className="font-bold text-amber-700">Yıldız</div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-center">
                    <div className="font-black text-blue-800 text-base">🧱 {activeLog.bricks || 0}</div>
                    <div className="font-bold text-blue-700">Tuğla</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-center">
                    <div className="font-black text-emerald-800 text-base">🎯 {activeLog.questionsCount || 0}</div>
                    <div className="font-bold text-emerald-700">Soru</div>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-xl p-2.5 text-center">
                    <div className="font-black text-purple-800 text-base">📖 {(activeLog.booksRead || []).length}</div>
                    <div className="font-bold text-purple-700">Kitap</div>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-center col-span-2 sm:col-span-1">
                    <div className="font-black text-rose-800 text-base">🎮 {(activeLog.games || []).length}</div>
                    <div className="font-bold text-rose-700">Oyun</div>
                  </div>
                </div>

                {/* Books, Games, Missions, Words */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {activeLog.booksRead && activeLog.booksRead.length > 0 && (
                    <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-3 space-y-1.5">
                      <div className="font-black text-purple-900">📖 Okunan Kitaplar</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLog.booksRead.map((b) => (
                          <span key={b} className="px-2 py-0.5 rounded-lg bg-white border border-purple-200 font-bold text-slate-800">
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeLog.games && activeLog.games.length > 0 && (
                    <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-3 space-y-1.5">
                      <div className="font-black text-rose-900">🎮 Oynanan Oyunlar</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLog.games.map((g) => (
                          <span key={g} className="px-2 py-0.5 rounded-lg bg-white border border-rose-200 font-bold text-slate-800">
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeLog.missions && activeLog.missions.length > 0 && (
                    <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-3 space-y-1.5">
                      <div className="font-black text-sky-900">🗺️ Tamamlanan Görevler</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLog.missions.map((m) => (
                          <span key={m} className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 font-bold text-slate-800">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeLog.words && activeLog.words.length > 0 && (
                    <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 space-y-1.5">
                      <div className="font-black text-emerald-900">🔤 Çalışılan Kelimeler ({activeLog.words.length})</div>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                        {activeLog.words.map((w, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-lg bg-white border border-emerald-200 font-bold text-slate-800">
                            {typeof w === 'string' ? w : `${w.emoji || ''} ${w.word}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Chronological Timestamped Timeline */}
                {timelineEvents.length > 0 && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                    <div className="font-black text-xs text-slate-700">🕒 Saatli Aktivite Akışı</div>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {timelineEvents.map((ev, idx) => (
                        <div
                          key={`${ev.time}-${idx}`}
                          className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-bold text-[11px] text-slate-400 flex-shrink-0">
                              {ev.time}
                            </span>
                            <span className="font-bold text-slate-800 truncate">{ev.label}</span>
                          </div>
                          {(ev.stars > 0 || ev.bricks > 0) && (
                            <span className="font-black text-[11px] text-amber-700 flex-shrink-0">
                              {ev.stars > 0 ? `+${ev.stars} ⭐` : ''} {ev.bricks > 0 ? `+${ev.bricks} 🧱` : ''}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
          {(() => {
            const weekly = getWeeklySummary();
            return (
              <div className="bg-white border-2 border-emerald-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                  <h3 className="font-display font-black text-sm sm:text-base text-slate-800">
                    📅 Haftalık Kelime Özeti (Son 7 Gün)
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-xs">
                    {weekly.practicedCount} kelime çalışıldı
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200">
                    <div className="font-black text-emerald-900 mb-1.5">✅ Öğrenilen Kelimeler</div>
                    {weekly.masteredWords.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {weekly.masteredWords.map((w) => (
                          <span key={w.word} className="px-2 py-0.5 bg-white rounded-lg border border-emerald-200 font-bold text-slate-800">
                            {w.emoji} {w.word}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-slate-500 font-bold">Oyunlarda doğru bildikçe burada birikir.</div>
                    )}
                  </div>
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-200">
                    <div className="font-black text-amber-900 mb-1.5">🔁 Tekrar Edilecekler</div>
                    {weekly.trickyWords.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {weekly.trickyWords.map((w) => (
                          <span key={w.word} className="px-2 py-0.5 bg-white rounded-lg border border-amber-200 font-bold text-slate-800">
                            {w.emoji} {w.word}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-slate-500 font-bold">Henüz zorlanılan kelime yok!</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Adventure Island Progress */}
          {(() => {
            const islandSummary = getIslandOverallSummary(
              DAILY_EXPEDITION_DAYS,
              questProgress,
              dailyQuizAnswers,
              (dayId) => getWorksheetQuestions({ mode: 'day', dayId })?.questions || []
            );
            return (
              <div className="bg-white border-2 border-sky-200 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-display font-black text-sm sm:text-base text-slate-800">
                    🏝️ Adventure Island İlerlemesi ({islandSummary.totalStops} Durak)
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-black">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                      {islandSummary.completedStops} / {islandSummary.totalStops} Durak Tamamlandı
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      ⭐ {islandSummary.totalStars} / {islandSummary.maxStars}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {islandSummary.stops.map((stop) => (
                    <div
                      key={stop.dayId}
                      className={`rounded-xl p-2 border text-xs flex flex-col gap-1.5 ${
                        stop.completedSteps === 4
                          ? 'bg-emerald-50 border-emerald-300'
                          : stop.completedSteps > 0
                          ? 'bg-sky-50 border-sky-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="font-bold text-slate-800 truncate">
                        #{stop.stopNumber} {stop.emoji} {stop.isPitStop ? '🏁 ' : ''}{stop.titleEn}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-black">
                        {[
                          { label: 'L', done: stop.learnDone },
                          { label: 'S', done: stop.singDone },
                          { label: 'P', done: stop.playDone },
                          { label: '🎙️', done: stop.speakDone },
                        ].map((badge) => (
                          <span
                            key={badge.label}
                            className={`px-1.5 py-0.5 rounded ${
                              badge.done
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white text-slate-400 border border-slate-200'
                            }`}
                          >
                            {badge.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Quick Profile & AI Status Banner */}
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-2 border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md">
                👦
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-black text-sm sm:text-base text-slate-800">
                    Active Student: {childName} (Age {childAge})
                  </h3>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full border border-blue-300">
                    Trilingual 🇩🇪 🇹🇷 🇬🇧
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-bold mt-0.5">
                  AI Voice Listener: {apiKeyInput ? '✨ Gemini AI Connected' : '🔑 Gemini API key required for AI feedback'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenCertificate && (
                <button
                  onClick={() => onOpenCertificate()}
                  className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-300 border border-amber-500 text-slate-950 font-display font-black text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-amber-900" />
                  <span>Print Diploma 🖨️</span>
                </button>
              )}
              <button
                onClick={() => setActiveTab('profile')}
                className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-blue-300 text-blue-700 font-display font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>Customize Profile</span>
              </button>
              <button
                onClick={() => setActiveTab('gemini')}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-amber-300" />
                <span>Configure AI</span>
              </button>
            </div>
          </div>

          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl border-3 border-amber-300 p-4 shadow-md flex flex-col">
              <div className="flex items-center justify-between text-amber-600 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">Daily Streak</span>
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-display text-slate-800">
                {streak} {streak === 1 ? 'Day' : 'Days'}
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-1">Keep playing daily! 🔥</span>
            </div>

            <div className="bg-white rounded-2xl border-3 border-blue-300 p-4 shadow-md flex flex-col">
              <div className="flex items-center justify-between text-blue-600 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">Words Mastered</span>
                <CheckCircle2 className="w-5 h-5 text-blue-500" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-display text-slate-800">
                {combinedMasteredCount}
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-1">{childName}'s accuracy across games</span>
            </div>

            <div className="bg-white rounded-2xl border-3 border-rose-300 p-4 shadow-md flex flex-col">
              <div className="flex items-center justify-between text-rose-600 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">Needs Practice</span>
                <HelpCircle className="w-5 h-5 text-rose-500" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-display text-slate-800">
                {combinedPracticingCount}
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-1">Hints or retries used</span>
            </div>

            <div className="bg-white rounded-2xl border-3 border-emerald-300 p-4 shadow-md flex flex-col">
              <div className="flex items-center justify-between text-emerald-600 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">Total Answered</span>
                <BookOpen className="w-5 h-5 text-emerald-500" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-display text-slate-800">
                {totalQuestionsAnswered}
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-1">{childName}'s questions</span>
            </div>
          </div>

          {/* Skill Breakdown Summary */}
          <div className="bg-white border-2 border-indigo-200 rounded-2xl p-4 shadow-xs space-y-3">
            <h3 className="font-display font-black text-sm sm:text-base text-slate-800">
              🧠 Skill Progress Breakdown
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-3">
                <div className="font-black text-sky-900 text-base">📖 {booksReadCount} / 24</div>
                <div className="font-bold text-sky-700">Mini Books Read</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="font-black text-amber-900 text-base">🔤 {phonicsDoneCount}</div>
                <div className="font-bold text-amber-700">Phonics Words Built</div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <div className="font-black text-emerald-900 text-base">🔁 {reviewMasteredList.length}</div>
                <div className="font-bold text-emerald-700">Recall Words Mastered</div>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                <div className="font-black text-rose-900 text-base">🎯 {reviewTrickyList.length}</div>
                <div className="font-bold text-rose-700">Active Tricky Queue</div>
              </div>
            </div>
          </div>

          {/* Practice Recommendation Alert */}
          {(practicingWords.length > 0 || reviewTrickyList.length > 0) && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-black font-display text-amber-900">
                  Target Words to Review Together:
                </h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {practicingItemsList.slice(0, 6).map((item) => (
                    <span
                      key={item.id}
                      className="px-2.5 py-1 bg-white border border-amber-300 rounded-lg text-xs font-bold text-amber-950 flex items-center gap-1 shadow-2xs"
                    >
                      <span>{item.word}</span>
                      <span className="text-slate-400">({item.translation})</span>
                    </span>
                  ))}
                  {reviewTrickyList.slice(0, 8).map((item) => (
                    <span
                      key={item.word}
                      className="px-2.5 py-1 bg-white border border-amber-300 rounded-lg text-xs font-bold text-amber-950 flex items-center gap-1 shadow-2xs"
                    >
                      <span>{item.emoji || '⭐'} {item.word}</span>
                      {item.tr && <span className="text-slate-400">({item.tr})</span>}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <FamilySyncPanel sync={familySync} />
          {/* Backup & Restore Progress */}
          {appState && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h5 className="text-xs font-black text-slate-800">💾 Backup &amp; Restore Progress</h5>
                <p className="text-[11px] text-slate-500">
                  Export a backup JSON file before clearing browser cache, or restore on another device.
                </p>
                {backupNotice && (
                  <p className={`text-[11px] font-bold mt-1 ${backupNotice.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {backupNotice.msg}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const json = exportStateSnapshot(appState);
                      const blob = new Blob([json], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `english-island-backup-${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                      setBackupNotice({ ok: true, msg: 'Backup file downloaded!' });
                    } catch {
                      setBackupNotice({ ok: false, msg: 'Could not export backup.' });
                    }
                  }}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
                <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const validated = validateImportedState(String(reader.result || ''));
                        if (validated && onImportBackup) {
                          onImportBackup(validated);
                          setProfileName(validated.childName || 'Deniz');
                          setProfileAge(validated.childAge || 7);
                          setNotesInput(validated.personalNotes || '');
                          setBackupNotice({ ok: true, msg: 'Backup restored successfully!' });
                        } else {
                          setBackupNotice({ ok: false, msg: 'Invalid backup file.' });
                        }
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          {/* Reset progress option */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <h5 className="text-xs font-bold text-slate-700">Reset Learning Data</h5>
              <p className="text-[11px] text-slate-400">
                Clear mastered words and stats to start fresh.
              </p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to reset all game stats and progress?')) {
                  onResetProgress();
                }
              }}
              className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition-colors"
            >
              Reset Data
            </button>
          </div>
        </div>
      )}

      {/* Tab: Child Profile Editor & Personalization */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border-4 border-slate-800 p-4 sm:p-6 shadow-xl space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md">
              👦
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black font-display text-slate-800">
                Child Learning Profile & Customization
              </h3>
              <p className="text-xs text-slate-500 font-bold">
                Configure your child's name and age to personalize stories, minifigure builders, and audio prompts.
              </p>
            </div>
          </div>

          {/* Multi-Child Student Profile Switcher */}
          <div className="p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl max-w-lg mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                Active Student Profiles:
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-200 px-2 py-0.5 rounded-md">
                Multi-Child & Classroom
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(profiles.length > 0 ? profiles : [{ id: activeProfileId, name: profileName, age: profileAge, avatar: '👦' }]).map((p) => {
                const isActive = p.id === activeProfileId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (!isActive && onSwitchProfile) {
                        onSwitchProfile(p.id);
                        setProfileName(p.name);
                        setProfileAge(p.age);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl font-display font-black text-xs flex items-center gap-2 transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-100 border-2 border-blue-500 text-blue-950 shadow-xs'
                        : 'bg-white hover:bg-slate-100 border border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className="text-base">{p.avatar || '👦'}</span>
                    <span>{p.name} (Age {p.age})</span>
                    {isActive && <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[9px] rounded-full">Active</span>}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  const newName = prompt('Enter new student / child name:');
                  if (newName && newName.trim()) {
                    const cleanName = newName.trim();
                    if (onCreateProfile) {
                      onCreateProfile(cleanName, Number(profileAge) || 7);
                    }
                    setProfileName(cleanName);
                  }
                }}
                className="px-3 py-2 border-dashed border-2 border-slate-300 hover:border-blue-400 text-slate-600 rounded-xl font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                title="Add a new child or student profile with separate progress"
              >
                <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
                <span>Add Student</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                Child's First Name:
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="e.g. Deniz"
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-blue-600 focus:outline-none text-base font-black font-display text-slate-900 shadow-inner"
                required
              />
              <span className="text-[11px] text-slate-400 font-bold mt-1 block">
                This updates the welcome screen, story dialogues, minifigure workshop, and certificates!
              </span>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                Child's Age:
              </label>
              <input
                type="number"
                min="3"
                max="14"
                value={profileAge}
                onChange={(e) => setProfileAge(e.target.value)}
                className="w-32 px-4 py-2.5 rounded-xl border-2 border-slate-300 focus:border-blue-600 focus:outline-none text-sm font-bold text-slate-900"
                required
              />
              <span className="text-[11px] text-slate-400 font-bold ml-3">
                Early reader mode (7 years old) with large tactile hitboxes and trilingual help.
              </span>
            </div>

            {/* Live Preview Card */}
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-blue-900 block">
                👀 Live Product Personalization Preview:
              </span>
              <div className="text-xs text-blue-950 space-y-1 font-bold">
                <div>• Header Branding: <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200">{(profileName || 'Deniz').toUpperCase()}'S LEGO ENGLISH</span></div>
                <div>• School Story: <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200">"{profileName || 'Deniz'}'s Day at School"</span></div>
                <div>• Mom Character: <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200">"Good morning, {profileName || 'Deniz'}! Time for school!"</span></div>
                <div>• Minifigure Workshop: <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200">"Dress Up {profileName || 'Deniz'} 👦"</span></div>
                <div>• Echo Studio: <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200">"Speak like {profileName || 'Deniz'}!"</span></div>
              </div>
            </div>

            {/* Device-Local Personalization Notes for Leo AI (Never bundled in repo) */}
            <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                <span>🔒</span>
                <span>Local Personalization Notes for Leo AI (Stored on this device only):</span>
              </label>
              <textarea
                rows={3}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Optional interests for Leo Walkie-Talkie (e.g., loves Lego rockets, swimming, piano, favorite foods)..."
                className="w-full px-3 py-2 rounded-xl border-2 border-amber-200 focus:border-amber-500 focus:outline-none text-xs font-bold text-slate-800 bg-white"
              />
              <span className="text-[11px] text-amber-900/80 font-bold block">
                Saved only in this browser&apos;s localStorage for AI roleplay context.
              </span>
            </div>

            {profileSaved && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-scaleUp">
                <Check className="w-4 h-4 text-emerald-700" />
                <span>Profile updated! {profileName} is now personalized across all games! 🎉</span>
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-display font-black rounded-xl border-2 border-b-4 border-blue-800 active:border-b-2 active:translate-y-0.5 transition-all flex items-center gap-2 shadow-md text-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save & Apply Child Profile</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab: Gemini AI Settings & Pronunciation Coach */}
      {activeTab === 'gemini' && (
        <div className="bg-white rounded-3xl border-4 border-slate-800 p-4 sm:p-6 shadow-xl space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center text-2xl shadow-md">
              <Bot className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black font-display text-slate-800">
                  Google Gemini AI Voice Coach
                </h3>
                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                  apiKeyInput ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}>
                  {apiKeyInput ? 'Key Configured' : 'Offline Fallback Active'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-bold">
                Listen to {childName}'s voice, understand German & Turkish accents, and give gentle feedback when he speaks!
              </p>
            </div>
          </div>

          {/* Groq AI Primary Fallback Card */}
          <form onSubmit={handleSaveGroq} className="space-y-3 max-w-lg mb-6 p-4 rounded-2xl border-2 border-orange-200 bg-orange-50/70">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <h4 className="text-sm sm:text-base font-black font-display text-slate-900">
                  Groq AI for Leo (Primary when set)
                </h4>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                  groqKeyInput.trim() ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-white text-slate-600 border-slate-300'
                }`}>
                  {groqKeyInput.trim() ? 'Active for Leo' : 'Not Set'}
                </span>
              </div>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-orange-700 hover:text-orange-900 flex items-center gap-1 hover:underline"
              >
                <span>Get Free Groq Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="relative">
              <input
                type={showGroqKey ? 'text' : 'password'}
                value={groqKeyInput}
                onChange={(e) => {
                  setGroqKeyInput(e.target.value);
                  setGroqTestResult(null);
                }}
                placeholder="gsk_..."
                className="w-full pl-4 pr-12 py-2.5 rounded-xl border-2 border-orange-300 bg-white focus:border-orange-500 focus:outline-none text-sm font-mono text-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowGroqKey(!showGroqKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5"
                title={showGroqKey ? 'Hide key' : 'Show key'}
              >
                {showGroqKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-xs rounded-xl border-b-2 border-orange-700 cursor-pointer"
              >
                {groqSaved ? 'Saved ✓' : 'Save Groq Key'}
              </button>
              <button
                type="button"
                onClick={handleTestGroqConnection}
                disabled={testingGroqKey || !groqKeyInput.trim()}
                className="px-4 py-2 bg-white hover:bg-orange-100 disabled:opacity-50 text-slate-800 font-display font-bold text-xs rounded-xl border-2 border-orange-300 cursor-pointer"
              >
                {testingGroqKey ? 'Testing...' : 'Test Groq ⚡'}
              </button>
            </div>
            {groqTestResult && (
              <p className={`text-xs font-bold ${groqTestResult.success ? 'text-emerald-700' : 'text-rose-700'}`}>
                {groqTestResult.message}
              </p>
            )}
            <p className="text-[11px] font-semibold text-slate-500">
              Stored in this browser only. When set, Leo uses Groq (Llama 3.3 70B) first instead of Gemini.
            </p>
          </form>

          <form onSubmit={handleSaveGemini} className="space-y-4 max-w-lg">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-purple-600" />
                  <span>Gemini API Key:</span>
                </label>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 hover:underline"
                >
                  <span>Get Free Key at Google AI Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKeyInput}
                  onChange={(e) => {
                    setApiKeyInput(e.target.value);
                    setApiTestResult(null);
                  }}
                  placeholder="AIzaSy..."
                  className="w-full pl-4 pr-12 py-3 rounded-2xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm font-mono text-slate-900 shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5"
                  title={showApiKey ? 'Hide key' : 'Show key'}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <span className="text-[11px] text-slate-400 font-bold mt-1.5 block">
                Stored in this browser only. The key is sent to Google Gemini when you test or use the AI coach.
              </span>
            </div>

            {/* Test Connection Button & Result */}
            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleTestGeminiConnection}
                disabled={testingApiKey || !apiKeyInput.trim()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 font-display font-bold text-xs rounded-xl border-2 border-slate-300 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {testingApiKey ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting to Gemini...</span>
                  </>
                ) : (
                  <>
                    <Bot className="w-3.5 h-3.5 text-purple-600" />
                    <span>Test Connection ⚡</span>
                  </>
                )}
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-display font-black text-xs rounded-xl border-2 border-b-4 border-purple-800 active:border-b-2 active:translate-y-0.5 transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Gemini Key</span>
              </button>
            </div>

            <div className="p-3 bg-blue-50 border-2 border-blue-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-xs font-black text-blue-900">Prepare all lesson voices</p>
                  <p className="text-[11px] text-blue-800">
                    Generate story and vocabulary clips once and save them in this browser's audio database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePrecacheSpeech}
                  disabled={precacheStatus?.running || !apiKeyInput.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-display font-black text-xs rounded-xl border-2 border-blue-800 shadow-sm cursor-pointer"
                >
                  {precacheStatus?.running ? 'Preparing voices...' : 'Prepare all voices'}
                </button>
              </div>
              {precacheStatus && (
                <div className="text-[11px] font-bold text-blue-900">
                  {precacheStatus.running
                    ? `${precacheStatus.completed} / ${precacheStatus.total} prepared`
                    : `${precacheStatus.completed} clips processed${precacheStatus.failed ? `, ${precacheStatus.failed} failed` : ''}${precacheStatus.stoppedReason === 'GEMINI_TTS_QUOTA_EXHAUSTED' ? '. Gemini TTS quota exhausted; try again after quota resets.' : '.'}`}
                </div>
              )}
            </div>

            {apiTestResult && (
              <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                apiTestResult.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}>
                {apiTestResult.success ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                <span>{apiTestResult.message}</span>
              </div>
            )}

            {geminiSaved && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-scaleUp">
                <Check className="w-4 h-4 text-emerald-700" />
                <span>Gemini API settings saved successfully! 🚀</span>
              </div>
            )}

            {/* Explanatory Architecture Box */}
            <div className="p-4 bg-purple-50 border-2 border-purple-200 rounded-2xl space-y-2 mt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                <span>How Voice Listening & Gemini AI Work for {childName}:</span>
              </h4>
              <ul className="text-xs text-purple-950 space-y-1.5 font-bold list-disc list-inside">
                <li>
                  <span className="text-slate-800">1. Hands-Free Voice Input:</span> During stories and quizzes, {childName} can press the microphone and speak English out loud.
                </li>
                <li>
                  <span className="text-slate-800">2. Dual-Layer AI Evaluation:</span> If {childName} says "Gud morning" or speaks with Turkish/German intonation, Gemini recognizes the attempt, awards Lego bricks, and praises him!
                </li>
                <li>
                  <span className="text-slate-800">3. Safe Offline Fallback:</span> If no Gemini key is provided, the app automatically runs our built-in phonetic analyzer, so the game remains playable without AI.
                </li>
              </ul>
            </div>
          </form>
        </div>
      )}

      {/* Tab: Word Lists & Progress Details */}
      {activeTab === 'words' && (
        <div className="bg-white rounded-3xl border-4 border-slate-800 p-4 sm:p-6 shadow-xl space-y-6 animate-fadeIn">
          
          {/* Mastered Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base sm:text-lg font-black font-display text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Mastered Words ({combinedMasteredCount})</span>
              </h3>
              <span className="text-xs font-bold text-slate-400">Across Arena &amp; Active Recall</span>
            </div>

            {masteredItemsList.length > 0 || reviewMasteredList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {masteredItemsList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-black font-display text-emerald-950">
                        {item.word}
                      </div>
                      <div className="text-xs text-emerald-700">
                        {item.translation}
                      </div>
                    </div>
                    <button
                      onClick={() => handleTestAudio('en', item.word)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-100 rounded-lg"
                      title="Pronounce"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {reviewMasteredList.map((item) => (
                  <div
                    key={`rev-m-${item.word}`}
                    className="p-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-black font-display text-emerald-950">
                        {item.emoji || '⭐'} {item.word}
                      </div>
                      {item.tr && <div className="text-xs text-emerald-700">{item.tr}</div>}
                    </div>
                    <button
                      onClick={() => handleTestAudio('en', item.word)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-100 rounded-lg"
                      title="Pronounce"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center">
                Your child hasn&apos;t mastered words yet. Play a few games or quizzes to build mastery!
              </p>
            )}
          </div>

          {/* Needs Practice Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base sm:text-lg font-black font-display text-amber-800 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-600" />
                <span>Words Needing Practice ({combinedPracticingCount})</span>
              </h3>
              <span className="text-xs font-bold text-slate-400">Queued for spaced review</span>
            </div>

            {practicingItemsList.length > 0 || reviewTrickyList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {practicingItemsList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-amber-50 border-2 border-amber-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-black font-display text-amber-950">
                        {item.word}
                      </div>
                      <div className="text-xs text-amber-700">
                        {item.translation}
                      </div>
                    </div>
                    <button
                      onClick={() => handleTestAudio('en', item.word)}
                      className="p-1.5 text-amber-600 hover:bg-amber-100 rounded-lg"
                      title="Pronounce"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {reviewTrickyList.map((item) => (
                  <div
                    key={`rev-t-${item.word}`}
                    className="p-3 bg-amber-50 border-2 border-amber-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-black font-display text-amber-950">
                        {item.emoji || '🔁'} {item.word}
                      </div>
                      {item.tr && <div className="text-xs text-amber-700">{item.tr}</div>}
                    </div>
                    <button
                      onClick={() => handleTestAudio('en', item.word)}
                      className="p-1.5 text-amber-600 hover:bg-amber-100 rounded-lg"
                      title="Pronounce"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center">
                Great job! No words currently need extra practice.
              </p>
            )}
          </div>

        </div>
      )}

      {/* Tab 3: Custom Word Entry Form */}
      {activeTab === 'add' && (
        <div className="bg-white rounded-3xl border-4 border-slate-800 p-4 sm:p-6 shadow-xl space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-lg font-black font-display text-slate-800 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-purple-600" />
              <span>Add Custom Vocabulary Word</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter words your child is learning at school or home. They will be added to the quiz rotation instantly!
            </p>
          </div>

          <form onSubmit={handleAddWordSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* English Word Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  English Word: *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apple, Bicycle, Milk"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleTestAudio('en', newWord)}
                    disabled={!newWord}
                    className="px-3 py-2 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 text-purple-700 rounded-xl border border-purple-300 flex items-center justify-center transition-colors"
                    title="Test English pronunciation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Turkish Translation Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Turkish Translation: *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Elma, Bisiklet, Süt"
                    value={newTranslation}
                    onChange={(e) => setNewTranslation(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleTestAudio('tr', newTranslation)}
                    disabled={!newTranslation}
                    className="px-3 py-2 bg-amber-100 hover:bg-amber-200 disabled:opacity-50 text-amber-700 rounded-xl border border-amber-300 flex items-center justify-center transition-colors"
                    title="Test Turkish pronunciation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Phonetic Pronunciation Guide */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phonetic Guide (For Turkish Reader):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ep-pıl, Bay-si-kıl"
                  value={newPhonetic}
                  onChange={(e) => setNewPhonetic(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category Tag:
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm font-bold bg-white"
                >
                  <option value="Home">Home & Daily Life</option>
                  <option value="Food">Food & Drinks</option>
                  <option value="School">School & Toys</option>
                  <option value="Nature">Nature & Space</option>
                  <option value="Family">Family & People</option>
                </select>
              </div>

            </div>

            {/* Hint Sentence */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Fun Kid Hint Sentence (Optional):
              </label>
              <input
                type="text"
                placeholder="e.g. Sweet red crunchy fruit! 🍎"
                value={newHintSentence}
                onChange={(e) => setNewHintSentence(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-none text-sm"
              />
            </div>

            {formSuccess && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Word added successfully to active learning pool!</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-display font-black rounded-xl border-2 border-b-4 border-purple-800 active:border-b-2 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 shadow-md text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Save & Add to Quizzes</span>
            </button>
          </form>

          {/* Active Custom Words List */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h4 className="text-sm font-black font-display text-slate-800 mb-3">
              Existing Custom Words ({customWords.length})
            </h4>

            {customWords.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {customWords.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-slate-50 border-2 border-slate-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black font-display text-slate-800">
                          {item.word}
                        </span>
                        <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-md font-bold">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.translation} • <span className="italic">"{item.phonetic}"</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          addWordToReview(item.word, item.emoji || '⭐', item.translation || '');
                          playSuccessChime(isMuted);
                          setSentReviewWords((prev) => ({ ...prev, [item.id]: true }));
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-black transition cursor-pointer ${
                          sentReviewWords[item.id]
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                        }`}
                        title="Add to Today's 8 Words Review"
                      >
                        {sentReviewWords[item.id] ? 'In Review ✓' : '🔁 Review'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTestAudio('en', item.word)}
                        className="p-1.5 text-slate-500 hover:text-purple-600 rounded-lg hover:bg-slate-200 transition-colors"
                        title="Pronounce"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomWord(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete word"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center">
                No custom words created yet. Use the form above to add your first word!
              </p>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
