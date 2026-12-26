import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Check,
  Mic,
  AlertCircle,
  Radio,
  MessageCircle,
} from 'lucide-react';
import { getStoryWorlds } from '../data/storyData';
import { VOCAB_BANK_500 } from '../data/vocabularyBank500';
import { speakEnglish, speakDialoguePhrase, prefetchSpeech, stopSpeech, stripOptionTrailingPunctuation } from '../utils/speech';
import { playSnap, playVictoryFanfare, playStarSparkle, playTap, playGentleWobble, playDiDit } from '../utils/soundEffects';
import { createSpeechListener, evaluateKidPronunciation, isSpeechRecognitionSupported } from '../utils/speechRecognition';
import { startAudioClipRecorder } from '../utils/audioRecorder';
import { recordMissedWord, recordMasteredWord } from '../utils/reviewTracker';
import { loadCompletedSet, markCompletedId } from '../utils/seenTracker';

const SOLVED_CHAPTERS_KEY = 'lego_story_solved_chapters_v1';
const WORLD_CHAPTERS_MAP_KEY = 'lego_story_world_chapters_v1';

function readWorldChaptersMap() {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(WORLD_CHAPTERS_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveWorldChapterIndex(worldId, idx) {
  if (typeof window === 'undefined' || !window.localStorage || !worldId) return;
  try {
    const map = readWorldChaptersMap();
    map[worldId] = idx;
    window.localStorage.setItem(WORLD_CHAPTERS_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

// Lightweight dictionary for word-by-word inspector in karaoke read-along
const WORD_TRANSLATIONS = {
  good: { de: 'gut', tr: 'iyi' },
  morning: { de: 'Morgen', tr: 'günaydın' },
  time: { de: 'Zeit', tr: 'zaman / vakit' },
  for: { de: 'für', tr: 'için' },
  school: { de: 'Schule', tr: 'okul' },
  hello: { de: 'Hallo', tr: 'merhaba' },
  name: { de: 'Name', tr: 'isim' },
  what: { de: 'was', tr: 'ne' },
  is: { de: 'ist', tr: 'nedir / dir' },
  your: { de: 'dein', tr: 'senin' },
  my: { de: 'mein', tr: 'benim' },
  fine: { de: 'gut / prima', tr: 'iyi' },
  thank: { de: 'danke', tr: 'teşekkür' },
  you: { de: 'du / dir', tr: 'sen / sana' },
  how: { de: 'wie', tr: 'nasıl' },
  are: { de: 'bist', tr: 'sın' },
  today: { de: 'heute', tr: 'bugün' },
  welcome: { de: 'willkommen', tr: 'hoş geldin' },
  to: { de: 'zu / in', tr: 'e / a' },
  bus: { de: 'Bus', tr: 'otobüs' },
  teacher: { de: 'Lehrer', tr: 'öğretmen' },
  friend: { de: 'Freund', tr: 'arkadaş' },
  class: { de: 'Klasse', tr: 'sınıf' },
  ready: { de: 'bereit', tr: 'hazır' },
  lets: { de: 'lass uns', tr: 'hadi' },
  go: { de: 'gehen', tr: 'gidelim' },
  play: { de: 'spielen', tr: 'oynayalım' },
  ball: { de: 'Ball', tr: 'top' },
  breakfast: { de: 'Frühstück', tr: 'kahvaltı' },
  eat: { de: 'essen', tr: 'yemek' },
  would: { de: 'möchtest', tr: 'ister misin' },
  like: { de: 'mögen', tr: 'sevmek' },
  deniz: { de: 'Deniz', tr: 'Deniz' },
};

const WORD_GLOSSARY = (() => {
  const map = {};
  for (const [k, v] of Object.entries(WORD_TRANSLATIONS)) {
    map[k] = { emoji: '💬', de: v.de, tr: v.tr };
  }
  for (const item of VOCAB_BANK_500) {
    const key = String(item.word || '').toLowerCase();
    if (!key) continue;
    map[key] = {
      emoji: item.emoji || map[key]?.emoji || '⭐',
      de: item.de || map[key]?.de || key,
      tr: item.tr || map[key]?.tr || key,
    };
  }
  return map;
})();

export default function StoryAdventure({
  onRewardEarned,
  onNavigateToWorkshop,
  isMuted = false,
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
}) {
  const [selectedWorldId, setSelectedWorldId] = useState(() => {
    if (typeof window === 'undefined' || !window.localStorage) return 'school_day';
    try {
      return window.localStorage.getItem('lego_story_world_v1') || 'school_day';
    } catch {
      return 'school_day';
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem('lego_story_world_v1', selectedWorldId);
    } catch {
      // ignore
    }
  }, [selectedWorldId]);

  const [currentChapterIndex, setCurrentChapterIndex] = useState(() => {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    try {
      const saved = Number(window.localStorage.getItem('lego_story_chapter_v1'));
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem('lego_story_chapter_v1', String(currentChapterIndex));
    } catch {
      // ignore
    }
    saveWorldChapterIndex(selectedWorldId, currentChapterIndex);
  }, [currentChapterIndex, selectedWorldId]);
  const [solvedChapterKeys, setSolvedChapterKeys] = useState(() => loadCompletedSet(SOLVED_CHAPTERS_KEY));
  const [interactionMode, setInteractionMode] = useState('choices'); // 'choices' | 'sentence' | 'voice'
  const interactionAreaRef = useRef(null);

  const handleSwitchInteractionMode = (mode) => {
    playTap(isMuted);
    setInteractionMode(mode);
    setTimeout(() => {
      interactionAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);
  const [builtSentenceWords, setBuiltSentenceWords] = useState([]);
  const [wrongBrickWord, setWrongBrickWord] = useState(null);
  const [sentenceMissCount, setSentenceMissCount] = useState(0);
  const [isChapterSolved, setIsChapterSolved] = useState(false);
  const [isStoryComplete, setIsStoryComplete] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // 2-Way Conversational Turn-Taking & Interactive Props State
  const [activeReply, setActiveReply] = useState(null);
  const [activeProp, setActiveProp] = useState(null);
  const [findTarget, setFindTarget] = useState(null);
  const [findFoundId, setFindFoundId] = useState(null);

  // Voice Interaction State
  const [isListening, setIsListening] = useState(false);
  const [interimSpeech, setInterimSpeech] = useState('');
  const [voiceEvaluation, setVoiceEvaluation] = useState(null);
  const [isEvaluatingSpeech, setIsEvaluatingSpeech] = useState(false);
  const [voiceError, setVoiceError] = useState(null);
  const [voiceBonusClaimed, setVoiceBonusClaimed] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState(null);
  const speechRecognitionRef = useRef(null);
  const audioRecorderRef = useRef(null);

  // Synchronized Karaoke Read-Along & Word Inspector State
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(null);
  const [inspectedWord, setInspectedWord] = useState(null);
  const karaokeTimerRef = useRef(null);
  const karaokeTimeoutsRef = useRef([]);
  const wrongBrickTimerRef = useRef(null);

  const worlds = useMemo(() => getStoryWorlds(childName), [childName]);
  const story = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  const chapter = story.chapters[currentChapterIndex] || story.chapters[0];
  const totalChapters = story.chapters.length;
  const currentChapterKey = `${story.id}:${chapter.id}`;
  const effectiveChapterSolved = isChapterSolved || solvedChapterKeys.has(currentChapterKey);

  const markCurrentChapterSolved = () => {
    setIsChapterSolved(true);
    setSolvedChapterKeys((prev) => markCompletedId(SOLVED_CHAPTERS_KEY, prev, currentChapterKey));
  };

  const targetChoice = chapter.choices.find(c => c.isCorrect) || chapter.choices[0];
  const targetPhraseClean = (targetChoice?.text || '')
    .replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  const clearKaraokeTimers = () => {
    if (karaokeTimerRef.current) {
      clearInterval(karaokeTimerRef.current);
      karaokeTimerRef.current = null;
    }
    for (const id of karaokeTimeoutsRef.current) {
      clearTimeout(id);
    }
    karaokeTimeoutsRef.current = [];
  };

  // Play dialogue line with synchronized karaoke word highlight matching actual speech duration
  const playKaraokeDialogue = (chapterObj) => {
    if (!chapterObj) return;
    clearKaraokeTimers();
    setHighlightedWordIndex(null);
    setInspectedWord(null);

    const words = (chapterObj.characterLine || '').split(' ').filter(Boolean);
    let hasStarted = false;
    let currentWord = 0;

    const startKaraoke = (meta = {}) => {
      if (hasStarted || words.length === 0) return;
      hasStarted = true;
      setHighlightedWordIndex(0);
      const durationMs = meta?.duration && meta.duration > 0.2 ? meta.duration * 1000 * 0.92 : 0;
      if (durationMs > 0 && words.length > 1) {
        const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        let elapsed = 0;
        for (let i = 1; i < words.length; i += 1) {
          elapsed += (weights[i - 1] / totalWeight) * durationMs;
          const tId = setTimeout(() => setHighlightedWordIndex(i), Math.round(elapsed));
          karaokeTimeoutsRef.current.push(tId);
        }
      } else {
        const intervalMs = Math.max(260, Math.min(520, 60000 / 145));
        karaokeTimerRef.current = setInterval(() => {
          currentWord++;
          if (currentWord < words.length) {
            setHighlightedWordIndex(currentWord);
          }
        }, intervalMs);
      }
    };

    const finishKaraoke = () => {
      clearKaraokeTimers();
      setHighlightedWordIndex(null);
    };

    speakDialoguePhrase(chapterObj.audioKey, chapterObj.characterLine, 'en', finishKaraoke, {
      onStart: startKaraoke,
    });
  };

  // Clean up speech recognition & karaoke timers on unmount
  useEffect(() => {
    return () => {
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.abort();
      }
      clearKaraokeTimers();
      if (wrongBrickTimerRef.current) clearTimeout(wrongBrickTimerRef.current);
    };
  }, []);

  // Pre-warm audio cache for chapter dialogue, choices, replies, hotspots, and scene props
  useEffect(() => {
    if (isMuted || !chapter) return;
    prefetchSpeech([
      chapter.characterLine,
      ...(chapter.choices || []).flatMap((c) => [c.text, c.characterReply?.text]),
      ...(chapter.sceneBackdrop?.hotspots || []).flatMap((h) => [
        h.speakText || h.name,
        `Find the ${h.name}!`,
        `Great job! ${h.name}!`,
      ]),
      ...(chapter.sceneBackdrop?.props || []).map((p) => p.name),
    ]);
  }, [chapter, isMuted]);

  const resetChapterState = () => {
    setSelectedChoiceId(null);
    setBuiltSentenceWords([]);
    setWrongBrickWord(null);
    setSentenceMissCount(0);
    setIsChapterSolved(false);
    setFeedbackMessage('');
    setInspectedWord(null);
    setActiveReply(null);
    setActiveProp(null);
    setFindTarget(null);
    setFindFoundId(null);
    setVoiceEvaluation(null);
    setInterimSpeech('');
    setVoiceError(null);
    setVoiceBonusClaimed(false);
    setRecordedAudioUrl(null);
  };

  // Speak character line with karaoke when chapter loads
  useEffect(() => {
    if (!isMuted && chapter) {
      const timer = setTimeout(() => {
        playKaraokeDialogue(chapter);
      }, 350);
      return () => clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChapterIndex, selectedWorldId, isMuted]);

  // Handle clicking an interactive scene prop
  const handlePropClick = (prop) => {
    playSnap(isMuted);
    setActiveProp(prop);
    if (!isMuted) {
      speakDialoguePhrase(prop.audioKey, prop.name, 'en');
    }
  };

  // Start or advance the simple "Find It!" picture game
  const pickNextFindTarget = (excludeId = null) => {
    const spots = chapter?.sceneBackdrop?.hotspots || [];
    if (spots.length === 0) return;
    const pool = spots.length > 1 && excludeId ? spots.filter((s) => s.id !== excludeId) : spots;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setFindTarget(next);
    setFindFoundId(null);
    setActiveProp(null);
    if (!isMuted && next) {
      speakEnglish(`Find the ${next.name}!`);
    }
  };

  // Handle clicking a choice in 2-choice mode
  const handleChoiceClick = (choice) => {
    playSnap(isMuted);
    setSelectedChoiceId(choice.id);

    if (!isMuted) {
      speakDialoguePhrase(choice.audioKey, choice.text, 'en');
    }

    if (choice.isCorrect) {
      markCurrentChapterSolved();
      setFeedbackMessage(choice.feedback);
      recordMasteredWord(targetPhraseClean, chapter.sceneBackdrop?.props?.[0]?.emoji || '📖');
      playStarSparkle(isMuted);

      // Trigger Mom / Character reply back
      if (choice.characterReply) {
        setActiveReply(choice.characterReply);
        if (!isMuted) {
          setTimeout(() => {
            speakDialoguePhrase(choice.characterReply.audioKey, choice.characterReply.text, 'en');
          }, 1100);
        }
      }

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });

      if (onRewardEarned) {
        onRewardEarned({ stars: 1, bricks: 1 });
      }

      // Check if last chapter
      if (currentChapterIndex === totalChapters - 1) {
        setIsStoryComplete(true);
        playVictoryFanfare(isMuted);
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.5 },
        });
        if (onRewardEarned) {
          onRewardEarned({ stars: 5, bricks: 3 });
        }
      }
    } else {
      stopSpeech();
      playDiDit(isMuted);
      recordMissedWord(targetPhraseClean, chapter.sceneBackdrop?.props?.[0]?.emoji || '📖');
      setFeedbackMessage('Good try! Try another option!');
    }
  };

  // Handle clicking a word in Sentence Builder mode (keeps correct bricks intact!)
  const handleAddWordToSentence = (word) => {
    if (isChapterSolved) return;
    playSnap(isMuted);

    const targetWords = chapter.sentenceBuilder.target;
    const expectedWord = targetWords[builtSentenceWords.length];

    if (word !== expectedWord) {
      playGentleWobble(isMuted);
      setWrongBrickWord(word);
      setSentenceMissCount((c) => c + 1);
      setFeedbackMessage(`Almost! Try another brick next! (Need word #${builtSentenceWords.length + 1})`);
      if (wrongBrickTimerRef.current) clearTimeout(wrongBrickTimerRef.current);
      wrongBrickTimerRef.current = setTimeout(() => setWrongBrickWord(null), 650);
      return;
    }

    setWrongBrickWord(null);
    setSentenceMissCount(0);
    if (!isMuted) {
      speakEnglish(word.replace(/[^a-zA-Z'’-]/g, ''));
    }

    const updated = [...builtSentenceWords, word];
    setBuiltSentenceWords(updated);

    // Check if complete
    if (updated.length === targetWords.length) {
      markCurrentChapterSolved();
      setFeedbackMessage('Fantastic sentence building! You snapped the bricks together!');
      recordMasteredWord(targetPhraseClean, chapter.sceneBackdrop?.props?.[0]?.emoji || '📖');
      playStarSparkle(isMuted);

      const correctChoice = chapter.choices.find(c => c.isCorrect);
      if (correctChoice?.characterReply) {
        setActiveReply(correctChoice.characterReply);
        if (!isMuted) {
          setTimeout(() => {
            speakDialoguePhrase(correctChoice.characterReply.audioKey, correctChoice.characterReply.text, 'en');
          }, 1100);
        }
      }

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.7 },
      });

      if (onRewardEarned) {
        onRewardEarned({ stars: 1, bricks: 1 });
      }

      if (currentChapterIndex === totalChapters - 1) {
        setIsStoryComplete(true);
        playVictoryFanfare(isMuted);
      }
    }
  };

  // Reset current sentence attempt
  const handleResetSentence = () => {
    playTap(isMuted);
    setBuiltSentenceWords([]);
    setWrongBrickWord(null);
    setSentenceMissCount(0);
    setFeedbackMessage('');
  };

  // Interactive Voice recognition and AI pronunciation evaluation
  const stopVoiceRecording = async () => {
    if (audioRecorderRef.current) {
      const url = await audioRecorderRef.current.stopAndGetUrl();
      audioRecorderRef.current = null;
      if (url) setRecordedAudioUrl(url);
    }
  };

  const handleStartVoiceListening = async () => {
    if (isListening) {
      if (speechRecognitionRef.current) speechRecognitionRef.current.stop();
      setIsListening(false);
      await stopVoiceRecording();
      return;
    }

    playTap(isMuted);
    setVoiceError(null);
    setVoiceEvaluation(null);
    setInterimSpeech('');
    setRecordedAudioUrl(null);

    if (!isSpeechRecognitionSupported()) {
      setVoiceError('Speech recognition is not supported in this browser. Please try Chrome or Safari.');
      return;
    }

    audioRecorderRef.current = await startAudioClipRecorder();

    const listener = createSpeechListener({
      lang: 'en-US',
      onStart: () => {
        setIsListening(true);
      },
      onResult: async ({ transcript, isFinal }) => {
        setInterimSpeech(transcript);
        if (isFinal && transcript) {
          setIsListening(false);
          await stopVoiceRecording();
          setIsEvaluatingSpeech(true);

          const evalResult = await evaluateKidPronunciation({
            targetPhrase: targetPhraseClean,
            transcript,
            childName,
            childAge,
            geminiApiKey,
          });

          setIsEvaluatingSpeech(false);
          setVoiceEvaluation(evalResult);

          if (evalResult.isAccepted) {
            const wasAlreadySolved = effectiveChapterSolved;
            markCurrentChapterSolved();
            setFeedbackMessage(evalResult.feedbackEn);
            recordMasteredWord(targetPhraseClean, chapter.sceneBackdrop?.props?.[0]?.emoji || '📖');
            playSnap(isMuted);
            playVictoryFanfare(isMuted);

            const correctChoice = chapter.choices.find(c => c.isCorrect);
            if (correctChoice?.characterReply) {
              setActiveReply(correctChoice.characterReply);
              if (!isMuted) {
                setTimeout(() => {
                  speakDialoguePhrase(correctChoice.characterReply.audioKey, correctChoice.characterReply.text, 'en');
                }, 1200);
              }
            }

            confetti({
              particleCount: 70,
              spread: 70,
              origin: { y: 0.6 },
            });
            if (!voiceBonusClaimed && onRewardEarned) {
              setVoiceBonusClaimed(true);
              onRewardEarned({
                stars: wasAlreadySolved ? 2 : (evalResult.stars || 3),
                bricks: 1,
              });
            }

            if (currentChapterIndex === totalChapters - 1) {
              setIsStoryComplete(true);
            }
          } else {
            recordMissedWord(targetPhraseClean, chapter.sceneBackdrop?.props?.[0]?.emoji || '📖');
            setFeedbackMessage(evalResult.feedbackEn);
            playGentleWobble(isMuted);
          }
        }
      },
      onError: (msg) => {
        setIsListening(false);
        setVoiceError(msg);
        stopVoiceRecording();
      },
      onEnd: () => {
        setIsListening(false);
        stopVoiceRecording();
      },
    });

    if (listener) {
      speechRecognitionRef.current = listener;
      listener.start();
    }
  };

  // Advance to next chapter
  const handleNextChapter = () => {
    playTap(isMuted);
    if (currentChapterIndex < totalChapters - 1) {
      resetChapterState();
      setCurrentChapterIndex(currentChapterIndex + 1);
    } else {
      setIsStoryComplete(true);
    }
  };

  // Restart story from beginning
  const handleRestartStory = () => {
    playTap(isMuted);
    resetChapterState();
    setCurrentChapterIndex(0);
    setIsStoryComplete(false);
  };

  return (
    <div className="w-full max-w-none px-3 sm:px-6 lg:px-10 py-2 sm:py-3 flex-1 flex flex-col items-center">
      {/* Compact Single-Row Controls: World Picker + Chapter Pills + Find It */}
      <div className="w-full flex items-center justify-between gap-2 bg-slate-900 text-white px-3 py-2 rounded-2xl shadow-md border-2 border-slate-800 mb-2.5 flex-wrap">
        <select
          aria-label="Choose Story World"
          value={story.id}
          onChange={(e) => {
            const nextWorldId = e.target.value;
            playTap(isMuted);
            resetChapterState();
            setSelectedWorldId(nextWorldId);
            const savedMap = readWorldChaptersMap();
            const restoredIdx = Number.isFinite(Number(savedMap[nextWorldId])) ? Number(savedMap[nextWorldId]) : 0;
            setCurrentChapterIndex(restoredIdx);
            setIsStoryComplete(false);
          }}
          className="bg-slate-800 text-white font-display font-black text-sm px-3 py-1.5 rounded-xl border border-slate-600 cursor-pointer"
        >
          {worlds.map((w) => {
            const doneCount = w.chapters.filter((c) => solvedChapterKeys.has(`${w.id}:${c.id}`)).length;
            const worldDone = doneCount === w.chapters.length;
            return (
              <option key={w.id} value={w.id}>
                {w.emoji} {w.title} ({doneCount}/{w.chapters.length}{worldDone ? ' ✓' : ''})
              </option>
            );
          })}
        </select>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {story.chapters.map((chap, idx) => {
            const isCurrent = idx === currentChapterIndex;
            const isSolved = solvedChapterKeys.has(`${story.id}:${chap.id}`) || (isCurrent && isChapterSolved);
            const isPast = idx < currentChapterIndex || isSolved;
            const chapEmoji = chap.sceneBackdrop?.props?.[0]?.emoji || '⭐';
            return (
              <button
                key={chap.id}
                onClick={() => {
                  playTap(isMuted);
                  resetChapterState();
                  setCurrentChapterIndex(idx);
                }}
                title={chap.title}
                className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-yellow-400 text-slate-950 shadow-sm'
                    : isPast
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span>{chapEmoji}</span>
                <span>{chap.chapterNumber}</span>
              </button>
            );
          })}
        </div>

        {(chapter.sceneBackdrop?.hotspots || []).length > 1 && (
          <button
            type="button"
            onClick={() => {
              playTap(isMuted);
              if (findTarget) {
                setFindTarget(null);
                setFindFoundId(null);
              } else {
                pickNextFindTarget(null);
              }
            }}
            className={`shrink-0 font-display font-black text-xs sm:text-sm px-3.5 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer transition-all ${
              findTarget
                ? 'bg-emerald-400 text-slate-950 border-white'
                : 'bg-yellow-300 hover:bg-yellow-200 text-slate-950 border-white'
            }`}
          >
            <span>🎯</span>
            <span>{findTarget ? 'Explore' : 'Find It!'}</span>
          </button>
        )}
      </div>

      {/* Main Conversation Stage Card */}
      <div className="w-full bg-white rounded-3xl shadow-xl border-4 border-slate-200 overflow-hidden mb-4">
        
        {/* Illustrated Scene Backdrop & Interactive Props Canvas */}
        <div className={`w-full bg-gradient-to-r ${chapter.sceneBackdrop?.bgGradient || 'from-blue-500 via-indigo-500 to-purple-500'} p-2.5 sm:p-3 text-white relative overflow-hidden transition-all duration-300`}>
          {/* Subtle stud texture */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_2px,transparent_2px)] [background-size:16px_16px]" />

          {/* Simple "Find It!" Prompt Banner when active */}
          {findTarget && (
            <div className="relative z-10 mb-3 bg-slate-900/95 text-white px-4 py-2.5 rounded-2xl border-2 border-yellow-300 flex items-center justify-between gap-3 flex-wrap shadow-md">
              <div className="flex items-center gap-2.5 font-display font-black text-base sm:text-lg">
                <span className="text-2xl">{findTarget.emoji}</span>
                <span>Find:</span>
                <span className="text-yellow-300">{findTarget.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => !isMuted && speakEnglish(`Find the ${findTarget.name}!`)}
                  className="px-3 py-1.5 rounded-xl bg-yellow-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFindTarget(null);
                    setFindFoundId(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Interactive Scene Picture (if available) or Props Grid */}
          {chapter.sceneBackdrop?.sceneImage ? (
            <div className="relative z-10 w-full max-h-[64vh] aspect-video mx-auto rounded-2xl overflow-hidden shadow-lg border-4 border-white/90 bg-slate-900">
              <img
                src={`${import.meta.env.BASE_URL}${chapter.sceneBackdrop.sceneImage}`}
                alt={chapter.title}
                className="w-full h-full object-cover select-none"
                draggable={false}
              />
              {(chapter.sceneBackdrop.hotspots || []).map((spot) => {
                const isSelected = activeProp?.id === spot.id;
                const isFound = findFoundId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    onPointerEnter={() => {
                      if (findTarget) return;
                      setActiveProp(spot);
                      if (!isMuted) {
                        speakEnglish(spot.speakText || spot.name);
                      }
                    }}
                    onClick={() => {
                      if (findTarget) {
                        if (spot.id === findTarget.id) {
                          playStarSparkle(isMuted);
                          setFindFoundId(spot.id);
                          setActiveProp(spot);
                          recordMasteredWord(findTarget.name, findTarget.emoji);
                          if (onRewardEarned) onRewardEarned(2);
                          if (!isMuted) {
                            speakEnglish(`Great job! ${spot.name}!`);
                          }
                          setTimeout(() => {
                            pickNextFindTarget(spot.id);
                          }, 1150);
                        } else {
                          playGentleWobble(isMuted);
                          setActiveProp(spot);
                          recordMissedWord(findTarget.name, findTarget.emoji);
                          if (!isMuted) {
                            speakEnglish(`That is ${spot.name}. Find the ${findTarget.name}!`);
                          }
                        }
                        return;
                      }
                      playSnap(isMuted);
                      setActiveProp(spot);
                      if (!isMuted) {
                        speakEnglish(spot.speakText || spot.name);
                      }
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 cursor-pointer flex items-center gap-1.5 rounded-full shadow-lg border-2 ${
                      isFound
                        ? 'z-30 scale-125 bg-emerald-400 text-slate-950 border-white px-3.5 py-1.5 ring-4 ring-emerald-300/80'
                        : isSelected && !findTarget
                        ? 'z-30 scale-125 bg-yellow-300 text-slate-950 border-white px-3.5 py-1.5 ring-4 ring-yellow-400/60'
                        : 'z-10 bg-white/90 hover:bg-yellow-200 text-slate-900 border-white px-2.5 py-1 hover:scale-115'
                    }`}
                  >
                    <span className={(isSelected && !findTarget) || isFound ? 'text-2xl leading-none' : 'text-lg sm:text-xl leading-none'}>
                      {spot.emoji}
                    </span>
                    {((isSelected && !findTarget) || isFound) && (
                      <>
                        <span className="font-display font-black text-sm sm:text-base whitespace-nowrap">
                          {spot.name}
                        </span>
                        <Volume2 className="w-4 h-4 text-amber-800 flex-shrink-0" />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="relative z-10">
              <div className="flex items-center justify-between text-sm sm:text-base font-bold mb-3">
                <span className="inline-flex items-center gap-2 bg-slate-900/85 text-white px-3.5 py-1.5 rounded-xl shadow-xs">
                  <span>🔍</span>
                  <span>Tap objects to listen:</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {(chapter.sceneBackdrop?.props || []).map((prop) => {
                  const isSelected = activeProp?.id === prop.id;
                  return (
                    <button
                      key={prop.id}
                      onClick={() => handlePropClick(prop)}
                      className={`
                        p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer shadow-md
                        ${isSelected
                          ? 'bg-yellow-50 text-slate-950 border-yellow-400 scale-105 ring-2 ring-yellow-300'
                          : 'bg-white/95 hover:bg-white text-slate-900 border-white active:scale-95'}
                      `}
                    >
                      <span className="text-4xl sm:text-5xl leading-none flex-shrink-0">{prop.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-black text-base sm:text-xl text-slate-900 leading-tight">
                          {prop.name}
                        </div>
                      </div>
                      <Volume2 className={`w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 ${isSelected ? 'text-amber-600' : 'text-blue-600'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dialogue Bubble Section */}
        <div className="p-4 sm:p-6 bg-slate-50 border-b-2 border-slate-200">
          
          {/* Character Speech Bubble */}
          <div className="relative bg-white rounded-2xl p-4 sm:p-5 shadow-md border-2 border-slate-200 mb-3">
            {/* Bubble Tail */}
            <div className="absolute -top-3 left-8 w-5 h-5 bg-white border-t-2 border-l-2 border-slate-200 rotate-45" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 leading-snug flex flex-wrap items-center">
                  <span className="text-amber-500 mr-1">“</span>
                  {(chapter.characterLine || '').split(' ').map((word, idx) => {
                    const isCurrent = highlightedWordIndex === idx;
                    return (
                      <span
                        key={idx}
                        onClick={() => {
                          const clean = word.toLowerCase().replace(/[^a-z]/g, '');
                          if (!isMuted && clean) speakEnglish(clean);
                          const trans = WORD_GLOSSARY[clean] || { emoji: '💬', de: clean, tr: clean };
                          setInspectedWord({
                            word: word.replace(/[^a-zA-Z'’-]/g, ''),
                            emoji: trans.emoji,
                            de: trans.de,
                            tr: trans.tr,
                          });
                        }}
                        className={`inline-block mx-0.5 px-1.5 py-0.5 rounded-xl transition-all duration-150 cursor-pointer ${
                          isCurrent
                            ? 'bg-yellow-300 text-slate-950 scale-110 shadow-md font-black ring-2 ring-yellow-400'
                            : 'hover:bg-amber-100 hover:text-amber-900'
                        }`}
                        title="Click to hear word & see translation!"
                      >
                        {word}
                      </span>
                    );
                  })}
                  <span className="text-amber-500 ml-1">”</span>
                </div>

                {/* Word Inspector Card (if clicked) */}
                {inspectedWord && (
                  <div className="mt-2.5 p-2.5 bg-yellow-50 border-2 border-yellow-300 rounded-xl flex items-center justify-between gap-2 text-sm animate-scaleUp">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl leading-none">{inspectedWord.emoji}</span>
                      <Volume2 className="w-4 h-4 text-amber-600" />
                      <span className="font-black text-slate-900 text-base">"{inspectedWord.word}"</span>
                      {inspectedWord.tr && inspectedWord.tr.toLowerCase() !== inspectedWord.word.toLowerCase() && (
                        <span className="text-xs font-bold text-slate-600 bg-white px-2 py-0.5 rounded-lg border border-yellow-200">
                          🇹🇷 {inspectedWord.tr} • 🇩🇪 {inspectedWord.de}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedWord(null)}
                      className="text-slate-400 hover:text-slate-700 font-bold px-1.5 py-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {/* English Replay Speaker with Karaoke sync */}
              <button
                onClick={() => playKaraokeDialogue(chapter)}
                className="w-12 h-12 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-slate-950 flex items-center justify-center shadow-md flex-shrink-0 transition-transform active:scale-95 cursor-pointer"
                title="Hear English line with word highlight"
                aria-label="Replay English pronunciation"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Child Character Prompt */}
          <div className="flex items-center gap-2 text-sm sm:text-base font-black text-slate-700 px-1">
            <span className="text-lg">👦</span>
            <span>{chapter.questionPrompt}</span>
          </div>

        </div>

        {/* Interaction Response Area */}
        <div ref={interactionAreaRef} className="p-4 sm:p-6 bg-white space-y-4">
          {/* Local Mode Tabs right where the answer area renders */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => handleSwitchInteractionMode('choices')}
                className={`px-3 py-1 rounded-lg text-xs font-display font-black transition cursor-pointer ${
                  interactionMode === 'choices'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {chapter.choices.length} Choices
              </button>
              <button
                type="button"
                onClick={() => handleSwitchInteractionMode('sentence')}
                className={`px-3 py-1 rounded-lg text-xs font-display font-black transition cursor-pointer ${
                  interactionMode === 'sentence'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🧱 Sentence Bricks
              </button>
              <button
                type="button"
                onClick={() => handleSwitchInteractionMode('voice')}
                className={`px-3 py-1 rounded-lg text-xs font-display font-black transition cursor-pointer ${
                  interactionMode === 'voice'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-purple-700 hover:text-purple-950'
                }`}
              >
                🎙️ Voice Talk
              </button>
            </div>
          </div>

          {/* MODE 1: 2 Big Colorful Choices (50/50 Early-Reader Friendly) */}
          {interactionMode === 'choices' && (
            <div className={`grid grid-cols-1 ${chapter.choices.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
              {chapter.choices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;
                const showSuccess = isSelected && choice.isCorrect;
                const showError = isSelected && !choice.isCorrect;

                return (
                  <button
                    key={choice.id}
                    onPointerEnter={(e) => {
                      if (!isMuted) {
                        speakDialoguePhrase(choice.audioKey, choice.text, 'en');
                      }
                      void e;
                    }}
                    onClick={() => handleChoiceClick(choice)}
                    className={`
                      relative p-6 sm:p-8 rounded-3xl border-4 text-left transition-all duration-200 cursor-pointer
                      flex items-center justify-between gap-3 min-h-[110px] sm:min-h-[140px]
                      ${showSuccess
                        ? 'bg-emerald-50 border-emerald-500 shadow-lg scale-[1.02]'
                        : showError
                        ? 'bg-amber-50 border-amber-400 shadow-md'
                        : 'bg-white border-slate-300 hover:border-blue-400 hover:bg-blue-50/50 shadow-sm'}
                    `}
                  >
                    <span className="font-display font-black text-xl sm:text-2xl lg:text-3xl text-slate-900 leading-tight">
                      {stripOptionTrailingPunctuation(choice.text)}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                      <Volume2 className="w-5 h-5" />
                    </div>

                    {/* Selection Indicator */}
                    {showSuccess && (
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-1 shadow-md animate-bounce">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* MODE 2: Tactile Lego Brick Sentence Builder */}
          {interactionMode === 'sentence' && (
            <div className="flex flex-col items-center gap-4">
              
              {/* Sentence Assembly Strip */}
              <div className="w-full min-h-[64px] bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 p-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 mr-2">{childName} says:</span>
                {builtSentenceWords.length === 0 && (
                  <span className="text-xs font-bold text-slate-400 italic">
                    Tap the Lego word bricks below in order!
                  </span>
                )}
                {builtSentenceWords.map((word, idx) => {
                  const isLast = idx === builtSentenceWords.length - 1 && !isChapterSolved;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (!isLast) return;
                        playTap(isMuted);
                        setBuiltSentenceWords((prev) => prev.slice(0, -1));
                      }}
                      className={`bg-blue-600 text-white font-display font-black text-sm px-3.5 py-1.5 rounded-xl shadow-md border-2 border-b-4 border-blue-800 flex items-center gap-1 animate-scaleUp ${
                        isLast ? 'cursor-pointer hover:bg-blue-700' : 'cursor-default'
                      }`}
                      title={isLast ? 'Tap to remove last brick' : undefined}
                    >
                      <span>🧱</span>
                      <span>{stripOptionTrailingPunctuation(word)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Available Brick Options */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {chapter.sentenceBuilder.options.map((word, idx) => {
                  const expectedNext = chapter.sentenceBuilder.target[builtSentenceWords.length];
                  const isHintedNext = sentenceMissCount >= 2 && word === expectedNext;
                  const isWrong = wrongBrickWord === word;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAddWordToSentence(word)}
                      className={`px-4 py-2.5 rounded-xl font-display font-black text-base shadow-md border-2 border-b-4 active:translate-y-1 transition-all flex items-center gap-1.5 cursor-pointer ${
                        isWrong
                          ? 'bg-rose-200 border-rose-500 text-rose-900 animate-wobble'
                          : isHintedNext
                          ? 'bg-emerald-300 hover:bg-emerald-400 text-slate-950 border-emerald-600 ring-4 ring-emerald-200 animate-pulse'
                          : 'bg-amber-400 hover:bg-amber-500 text-slate-950 border-amber-600'
                      }`}
                    >
                      <span>🧱</span>
                      <span>{stripOptionTrailingPunctuation(word)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Reset sentence button */}
              {builtSentenceWords.length > 0 && !isChapterSolved && (
                <button
                  onClick={handleResetSentence}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Start over</span>
                </button>
              )}

            </div>
          )}

          {/* MODE 3: Interactive Voice Conversation & Gemini AI Pronunciation */}
          {interactionMode === 'voice' && (
            <div className="flex flex-col items-center justify-center p-4 sm:p-6 bg-purple-50/60 rounded-3xl border-3 border-dashed border-purple-300 space-y-4 text-center animate-fadeIn">
              
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <span className="text-xs font-black uppercase tracking-wider text-purple-900">
                  Target Phrase for {childName}:
                </span>
                <span className="font-display font-black text-base sm:text-lg text-slate-900 bg-white px-3.5 py-1.5 rounded-xl shadow-xs border border-purple-200">
                  "{targetPhraseClean}"
                </span>
                <button
                  onClick={() => speakEnglish(targetPhraseClean)}
                  className="p-2 bg-white text-purple-700 hover:bg-purple-100 rounded-xl shadow-2xs border border-purple-200 cursor-pointer"
                  title="Listen to native pronunciation"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Big Interactive Lego Microphone Brick Button */}
              <button
                onClick={handleStartVoiceListening}
                disabled={isEvaluatingSpeech}
                className={`
                  w-full max-w-2xl py-5 px-6 rounded-3xl font-display font-black text-lg sm:text-xl
                  transition-all duration-200 flex items-center justify-center gap-3 shadow-xl cursor-pointer select-none
                  border-4 border-b-8 active:border-b-2 active:translate-y-1.5
                  ${isListening
                    ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-800 animate-pulse ring-4 ring-rose-300'
                    : isEvaluatingSpeech
                    ? 'bg-amber-400 text-slate-900 border-amber-600'
                    : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-900'}
                `}
              >
                {isListening ? (
                  <>
                    <Radio className="w-7 h-7 text-white animate-spin" />
                    <span>LISTENING TO {childName.toUpperCase()}... 🌊</span>
                  </>
                ) : isEvaluatingSpeech ? (
                  <>
                    <Sparkles className="w-7 h-7 text-slate-900 animate-spin" />
                    <span>EVALUATING WITH AI... ✨</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-7 h-7 text-yellow-300" />
                    <span>TAP & SPEAK TO {chapter.character.name.toUpperCase()}! 🎙️</span>
                  </>
                )}
              </button>

              {/* Live Transcript / Speech Indicator + Playback */}
              {(interimSpeech || recordedAudioUrl) && (
                <div className="bg-white border-2 border-purple-300 rounded-2xl p-3.5 text-xs font-bold text-slate-800 shadow-sm max-w-2xl w-full animate-scaleUp">
                  {interimSpeech && (
                    <>
                      <div className="text-purple-700 font-black mb-1 flex items-center justify-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        <span>What we heard from {childName}:</span>
                      </div>
                      <span className="text-base font-black font-display italic text-slate-900 block">
                        &quot;{interimSpeech}&quot;
                      </span>
                    </>
                  )}
                  {recordedAudioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        new Audio(recordedAudioUrl).play().catch(() => {});
                      }}
                      className="mt-2.5 px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-display font-black text-xs sm:text-sm inline-flex items-center gap-1.5 border border-purple-300 cursor-pointer transition"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>🔊 Play My Voice</span>
                    </button>
                  )}
                </div>
              )}

              {/* Evaluation Result Feedback Card */}
              {voiceEvaluation && (
                <div className={`p-4 rounded-2xl border-2 text-xs font-bold max-w-2xl w-full text-center space-y-1.5 animate-scaleUp shadow-md ${
                  voiceEvaluation.isAccepted
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-amber-50 border-amber-400 text-amber-950'
                }`}>
                  <div className="text-xl">
                    {voiceEvaluation.stars === 3 ? '⭐⭐⭐' : voiceEvaluation.stars === 2 ? '⭐⭐' : '⭐'}
                  </div>
                  <p className="text-base font-black font-display">
                    {voiceEvaluation.feedbackEn}
                  </p>
                </div>
              )}

              {voiceError && (
                <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2 max-w-2xl">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{voiceError}</span>
                </div>
              )}
            </div>
          )}

          {/* Conversational 2-Way Turn-Taking Reply from Mom / Character */}
          {isChapterSolved && activeReply && (
            <div className="mt-4 p-4 sm:p-5 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 rounded-3xl border-3 border-amber-400 shadow-md animate-scaleUp">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center text-2xl shadow-sm border-2 border-amber-500 flex-shrink-0">
                    {activeReply.avatar || chapter.character.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-black text-amber-900 uppercase tracking-wide">
                      <MessageCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>{activeReply.speaker || chapter.character.name} replies back:</span>
                    </div>
                    <p className="font-display font-black text-base sm:text-lg text-slate-900 leading-snug">
                      "{activeReply.text}"
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!isMuted) speakDialoguePhrase(activeReply.audioKey, activeReply.text, 'en');
                  }}
                  className="w-10 h-10 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 flex items-center justify-center flex-shrink-0 shadow-xs cursor-pointer active:scale-95 transition-all"
                  title="Hear reply again"
                  aria-label="Replay Mom reply"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Feedback Message Bar */}
          {feedbackMessage && (
            <div className={`mt-4 p-3 rounded-2xl text-xs font-black flex items-center justify-between shadow-xs ${
              isChapterSolved ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-base">{isChapterSolved ? '🎉' : '💡'}</span>
                <span>{feedbackMessage}</span>
              </div>
            </div>
          )}

          {/* 1-Tap Voice Bonus Prompt right after solving in Choices / Sentence mode */}
          {isChapterSolved && interactionMode !== 'voice' && (
            <div className="mt-4 p-4 bg-purple-50 border-2 border-purple-300 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left">
                <button
                  type="button"
                  onClick={() => !isMuted && speakEnglish(targetPhraseClean)}
                  className="p-2.5 rounded-xl bg-white border border-purple-200 text-purple-700 hover:bg-purple-100 cursor-pointer flex-shrink-0"
                  title="Listen"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <div>
                  <div className="text-xs font-black text-purple-900">
                    {voiceBonusClaimed ? '🎉 Voice Bonus Earned! (+2 ⭐)' : '🎙️ Say It Aloud! (+2 ⭐ Bonus)'}
                  </div>
                  <div className="font-display font-black text-sm sm:text-base text-slate-900">
                    “{targetPhraseClean}”
                  </div>
                  {interimSpeech && (
                    <div className="text-xs font-bold text-purple-700 mt-0.5">
                      Heard: “{interimSpeech}”
                    </div>
                  )}
                  {voiceError && (
                    <div className="text-xs font-bold text-rose-700 mt-0.5">{voiceError}</div>
                  )}
                </div>
              </div>

              {!voiceBonusClaimed && isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={handleStartVoiceListening}
                  disabled={isEvaluatingSpeech}
                  className={`px-4 py-2.5 rounded-xl font-display font-black text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer flex-shrink-0 ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>
                    {isListening
                      ? 'Listening...'
                      : isEvaluatingSpeech
                      ? 'Checking...'
                      : '🎙️ Say It (+2 ⭐)'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Prominent Next Chapter Action Button */}
          {isChapterSolved && (
            <button
              onClick={handleNextChapter}
              className="w-full mt-4 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-display font-black text-base sm:text-lg shadow-xl border-2 border-b-6 border-emerald-700 active:border-b-2 active:translate-y-1 transition-all flex items-center justify-center gap-3 cursor-pointer select-none"
            >
              <span>
                {currentChapterIndex < totalChapters - 1
                  ? `Next: Chapter ${currentChapterIndex + 2} — ${story.chapters[currentChapterIndex + 1]?.title} ➔`
                  : 'Finish School Day Story! 🎓'}
              </span>
              <ArrowRight className="w-6 h-6 animate-pulse" />
            </button>
          )}

        </div>

      </div>

      {/* Story Complete Celebration Screen */}
      {isStoryComplete && (
        <div className="w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 text-slate-950 rounded-3xl shadow-xl p-6 mb-4 border-4 border-yellow-500 animate-bounce">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-white text-4xl flex items-center justify-center shadow-md">
                🎓
              </div>
              <div>
                <h3 className="font-display font-black text-2xl text-slate-950">
                  Congratulations! {childName} Finished School Today!
                </h3>
                <p className="text-xs font-bold text-slate-800">
                  You learned all daily greetings and conversations! +5 Stars ⭐ and +3 Lego Bricks 🧱!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRestartStory}
                className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-display font-black text-xs shadow-md hover:bg-slate-800 transition-all cursor-pointer"
              >
                Play Story Again
              </button>
              <button
                onClick={onNavigateToWorkshop}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-display font-black text-xs shadow-md hover:bg-amber-300 transition-all cursor-pointer"
              >
                <span>🏆 Hero Cards</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
