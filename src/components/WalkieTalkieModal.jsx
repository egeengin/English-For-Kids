import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Mic, MicOff, PhoneOff, X, AlertCircle, Sparkles } from 'lucide-react';
import { chatWithLeoGemini, getEffectiveGeminiApiKey } from '../utils/gemini';
import {
  isMediaRecorderSupported,
  playLeoSpeechGroq,
  sanitizeTextForTts,
  shouldUseGroq,
  stopLeoGroqAudio,
  transcribeAudioGroq,
} from '../utils/groq';
import { appendLeoChatMemory, buildDynamicLeoGreeting, readLeoChatMemory } from '../utils/leoProgressContext';
import {
  createGeminiLiveSession,
  fetchGeminiLiveToken,
  isGeminiLiveSupported,
  isGeminiProxyEnabled,
} from '../utils/geminiLive';
import { createSpeechListener, isSpeechRecognitionSupported } from '../utils/speechRecognition';
import { speakEnglish, stopSpeech, unlockAudio } from '../utils/speech';
import { playTap, playSuccess } from '../utils/soundEffects';
import LeoBuddy from './LeoBuddy';

export default function WalkieTalkieModal({
  isOpen,
  onClose,
  onRewardEarned,
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
  personalContext = '',
  learningContext = null,
  leoCostume = 'cap',
  isMuted = false,
}) {
  const [callState, setCallState] = useState('idle'); // idle | connecting | listening | thinking | speaking | muted
  const [engineMode, setEngineMode] = useState('idle'); // idle | live | voice-loop
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [speaker, setSpeaker] = useState('leo');
  const [childCaption, setChildCaption] = useState('');
  const [leoCaption, setLeoCaption] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [turnCount, setTurnCount] = useState(0);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const liveSessionRef = useRef(null);
  const speechListenerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaChunksRef = useRef([]);
  const recordStopTimerRef = useRef(null);
  const isRecordingWhisperRef = useRef(false);
  const callActiveRef = useRef(false);
  const isMicMutedRef = useRef(false);
  const requestSeqRef = useRef(0);
  const hasSentVoiceTurnRef = useRef(false);
  const isSendingRef = useRef(false);
  const noSpeechRetryRef = useRef(0);
  const retryTimerRef = useRef(null);
  const turnCountRef = useRef(0);
  const rewardClaimedRef = useRef(false);
  const historyRef = useRef([]);
  const voiceLoopStepRef = useRef(0);
  const latestSpeechTextRef = useRef('');
  const hasChildSpokenThisTurnRef = useRef(false);
  const leoTurnBufferRef = useRef('');
  const isLeoBufferActiveRef = useRef(false);
  const propsRef = useRef({
    childName,
    childAge,
    geminiApiKey,
    personalContext,
    learningContext,
    isMuted,
    onRewardEarned,
  });
  const endCallRef = useRef(null);
  const beginVoiceLoopListenRef = useRef(null);

  useEffect(() => {
    propsRef.current = {
      childName,
      childAge,
      geminiApiKey,
      personalContext,
      learningContext,
      isMuted,
      onRewardEarned,
    };
  });

  const stopWhisperRecording = (discard = true) => {
    if (recordStopTimerRef.current) {
      clearTimeout(recordStopTimerRef.current);
      recordStopTimerRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    isRecordingWhisperRef.current = false;
    if (recorder && recorder.state !== 'inactive') {
      try {
        if (discard) recorder.ondataavailable = null;
        if (discard) recorder.onstop = null;
        recorder.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }
      mediaStreamRef.current = null;
    }
    if (discard) mediaChunksRef.current = [];
  };

  const stopAllVoiceEngines = () => {
    callActiveRef.current = false;
    requestSeqRef.current += 1;
    isSendingRef.current = false;
    hasSentVoiceTurnRef.current = false;
    hasChildSpokenThisTurnRef.current = false;
    isLeoBufferActiveRef.current = false;
    leoTurnBufferRef.current = '';
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    if (liveSessionRef.current) {
      liveSessionRef.current.stop();
      liveSessionRef.current = null;
    }
    stopWhisperRecording(true);
    if (speechListenerRef.current) {
      speechListenerRef.current.abort();
      speechListenerRef.current = null;
    }
    stopSpeech();
    stopLeoGroqAudio();
  };

  const resetUiToIdle = () => {
    stopAllVoiceEngines();
    isMicMutedRef.current = false;
    setCallState('idle');
    setEngineMode('idle');
    setIsMicMuted(false);
    setAudioLevel(0);
    setErrorMsg('');
  };

  const speakLeoConsistent = async (rawText, onDone, playbackRate = 0.9) => {
    const cleanText = sanitizeTextForTts(rawText);
    if (!cleanText) {
      if (onDone) onDone();
      return;
    }
    stopSpeech();
    stopLeoGroqAudio();
    if (shouldUseGroq()) {
      const played = await playLeoSpeechGroq(cleanText, {
        voice: 'troy',
        playbackRate,
        onEnd: onDone,
      });
      if (played) return;
    }
    speakEnglish(cleanText, onDone);
  };

  const handleCloseModal = () => {
    resetUiToIdle();
    onClose();
  };

  useEffect(() => {
    endCallRef.current = handleCloseModal;
  });

  // External cleanup on close or unmount (no setState inside effect)
  useEffect(() => {
    if (!isOpen) {
      stopAllVoiceEngines();
    }
    return () => {
      stopAllVoiceEngines();
    };
  }, [isOpen]);

  // Escape key closes modal on desktop
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        endCallRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const awardTurnAndMaybeCelebrate = () => {
    turnCountRef.current += 1;
    const nextTurns = turnCountRef.current;
    setTurnCount(nextTurns);

    if (nextTurns >= 3 && !rewardClaimedRef.current) {
      rewardClaimedRef.current = true;
      setRewardClaimed(true);
      playSuccess(propsRef.current.isMuted);
      try {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
      } catch {
        // ignore
      }
      propsRef.current.onRewardEarned?.({
        stars: 5,
        bricks: 1,
        gameName: 'Talk to Leo',
      });
    }
  };

  const sendVoiceLoopTurnOnce = async (rawText, sessionToken) => {
    const trimmed = String(rawText || '').trim();
    if (
      !trimmed ||
      hasSentVoiceTurnRef.current ||
      isSendingRef.current ||
      !callActiveRef.current ||
      sessionToken !== requestSeqRef.current
    ) {
      return;
    }

    hasSentVoiceTurnRef.current = true;
    isSendingRef.current = true;
    noSpeechRetryRef.current = 0;
    latestSpeechTextRef.current = '';
    setChildCaption(trimmed);
    setCallState('thinking');
    setErrorMsg('');

    const reqId = ++requestSeqRef.current;
    const nextHistory = [...historyRef.current, { sender: 'child', en: trimmed }].slice(-12);
    historyRef.current = nextHistory;
    appendLeoChatMemory('child', trimmed);
    const stepIdx = voiceLoopStepRef.current;
    voiceLoopStepRef.current += 1;

    try {
      const response = await chatWithLeoGemini({
        apiKey: propsRef.current.geminiApiKey,
        message: trimmed,
        childName: propsRef.current.childName,
        childAge: propsRef.current.childAge,
        missionId: 'free',
        stepIndex: stepIdx,
        history: nextHistory,
        personalContext: propsRef.current.personalContext,
        learningContext: propsRef.current.learningContext,
      });

      if (!callActiveRef.current || reqId !== requestSeqRef.current) return;

      isSendingRef.current = false;
      historyRef.current = [...historyRef.current, { sender: 'leo', en: response.replyEn }].slice(-12);
      appendLeoChatMemory('leo', response.replyEn);
      setLeoCaption(response.replyEn);
      setSpeaker('leo');
      setCallState('speaking');
      awardTurnAndMaybeCelebrate();

      const resumeListeningAfterReply = () => {
        if (!callActiveRef.current || reqId !== requestSeqRef.current) return;
        if (shouldUseGroq() && isMediaRecorderSupported()) {
          // On iPad/mobile Safari, explicit tap-to-talk with MediaRecorder + Groq Whisper avoids
          // AVAudioSession conflicts and works reliably on both Safari and Chrome.
          isMicMutedRef.current = true;
          setIsMicMuted(true);
          setCallState('muted');
          setAudioLevel(0);
          setErrorMsg('');
          return;
        }
        if (isMicMutedRef.current) {
          setCallState('muted');
        } else {
          // Give older iPads/iOS Safari a moment to release the speaker audio session before restarting mic
          if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
          retryTimerRef.current = setTimeout(() => {
            beginVoiceLoopListenRef.current?.(reqId);
          }, 650);
        }
      };

      if (speechListenerRef.current) {
        try {
          speechListenerRef.current.abort();
        } catch {
          // ignore
        }
        speechListenerRef.current = null;
      }

      if (!propsRef.current.isMuted) {
        speakLeoConsistent(response.replyEn, resumeListeningAfterReply);
      } else {
        retryTimerRef.current = setTimeout(resumeListeningAfterReply, 500);
      }
    } catch {
      if (reqId === requestSeqRef.current) {
        isSendingRef.current = false;
        if (callActiveRef.current) {
          beginVoiceLoopListenRef.current?.(reqId);
        }
      }
    }
  };

  const startWhisperListen = async (sessionToken) => {
    if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
    stopWhisperRecording(true);
    stopSpeech();
    stopLeoGroqAudio();
    hasSentVoiceTurnRef.current = false;
    latestSpeechTextRef.current = '';
    setChildCaption('');
    setErrorMsg('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!callActiveRef.current || sessionToken !== requestSeqRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;
      mediaChunksRef.current = [];
      const mimeType = typeof window.MediaRecorder?.isTypeSupported === 'function'
        ? (['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => window.MediaRecorder.isTypeSupported(m)) || '')
        : '';
      const recorder = mimeType ? new window.MediaRecorder(stream, { mimeType }) : new window.MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      isRecordingWhisperRef.current = true;
      isMicMutedRef.current = false;
      setIsMicMuted(false);
      setSpeaker('child');
      setCallState('listening');
      setAudioLevel(0.65);

      recorder.ondataavailable = (ev) => {
        if (ev?.data && ev.data.size > 0) mediaChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const chunks = [...mediaChunksRef.current];
        mediaChunksRef.current = [];
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        isRecordingWhisperRef.current = false;
        setAudioLevel(0);
        if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
        if (blob.size < 400) {
          isMicMutedRef.current = true;
          setIsMicMuted(true);
          setCallState('muted');
          setErrorMsg('No voice heard — tap the mic and speak!');
          return;
        }
        setCallState('thinking');
        setSpeaker('leo');
        const transcript = await transcribeAudioGroq(blob);
        if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
        if (!transcript) {
          isMicMutedRef.current = true;
          setIsMicMuted(true);
          setCallState('muted');
          setErrorMsg('Could not catch that — tap the mic to try again!');
          return;
        }
        sendVoiceLoopTurnOnce(transcript, sessionToken);
      };

      recorder.start();
      recordStopTimerRef.current = setTimeout(() => {
        if (isRecordingWhisperRef.current && mediaRecorderRef.current === recorder) {
          stopWhisperRecording(false);
        }
      }, 10000);
    } catch {
      isRecordingWhisperRef.current = false;
      isMicMutedRef.current = true;
      setIsMicMuted(true);
      setCallState('muted');
      setErrorMsg('Microphone permission is blocked. Please allow mic access in Settings!');
    }
  };

  const beginVoiceLoopListen = (sessionToken) => {
    if (!callActiveRef.current || isMicMutedRef.current || sessionToken !== requestSeqRef.current) {
      return;
    }
    if (shouldUseGroq() && isMediaRecorderSupported()) {
      startWhisperListen(sessionToken);
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('Microphone speech recognition is not supported in this browser. Try Chrome or Safari!');
      callActiveRef.current = false;
      setCallState('idle');
      setEngineMode('idle');
      return;
    }

    stopSpeech();
    stopLeoGroqAudio();
    stopWhisperRecording(true);
    if (speechListenerRef.current) {
      speechListenerRef.current.abort();
      speechListenerRef.current = null;
    }

    hasSentVoiceTurnRef.current = false;
    latestSpeechTextRef.current = '';
    setCallState('listening');
    setSpeaker('child');
    setAudioLevel(0.18);

    speechListenerRef.current = createSpeechListener({
      lang: 'en-US',
      onStart: () => {
        if (callActiveRef.current && sessionToken === requestSeqRef.current) {
          setCallState('listening');
        }
      },
      onInterim: (interim) => {
        latestSpeechTextRef.current = interim;
        setChildCaption(interim);
        setAudioLevel(0.45);
      },
      onFinal: (finalText) => {
        setAudioLevel(0);
        sendVoiceLoopTurnOnce(finalText, sessionToken);
      },
      onError: (_err, errorType) => {
        if (errorType === 'aborted' || !callActiveRef.current || sessionToken !== requestSeqRef.current) {
          return;
        }
        setAudioLevel(0);
        if (errorType === 'not-allowed' || errorType === 'permission-denied') {
          setErrorMsg('Microphone permission is blocked. Please allow mic access in your browser!');
          callActiveRef.current = false;
          setCallState('idle');
          setEngineMode('idle');
          return;
        }
        if (errorType === 'no-speech') {
          if (noSpeechRetryRef.current < 3) {
            noSpeechRetryRef.current += 1;
            retryTimerRef.current = setTimeout(() => {
              beginVoiceLoopListenRef.current?.(sessionToken);
            }, 350);
          } else {
            isMicMutedRef.current = true;
            setIsMicMuted(true);
            setCallState('muted');
            setErrorMsg('No voice heard for a moment — tap the mic to keep talking!');
          }
          return;
        }
        if (errorType === 'audio-capture' || errorType === 'network' || errorType === 'aborted' || errorType === 'not-allowed') {
          if (errorType !== 'not-allowed' && noSpeechRetryRef.current < 2) {
            noSpeechRetryRef.current += 1;
            if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
            retryTimerRef.current = setTimeout(() => {
              beginVoiceLoopListenRef.current?.(sessionToken);
            }, 800);
            return;
          }
          isMicMutedRef.current = true;
          setIsMicMuted(true);
          setCallState('muted');
          setErrorMsg('Tap the mic button to talk to Leo!');
          return;
        }
        isMicMutedRef.current = true;
        setIsMicMuted(true);
        setCallState('muted');
        setErrorMsg('Tap the mic button to talk to Leo!');
      },
      onEnd: () => {
        if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
        setAudioLevel(0);
        if (latestSpeechTextRef.current.trim()) {
          sendVoiceLoopTurnOnce(latestSpeechTextRef.current, sessionToken);
        }
      },
    });

    if (speechListenerRef.current) {
      speechListenerRef.current.start();
    }
  };

  useEffect(() => {
    beginVoiceLoopListenRef.current = beginVoiceLoopListen;
  });

  const startVoiceLoopSession = (sessionToken) => {
    if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
    setEngineMode('voice-loop');
    const greeting = buildDynamicLeoGreeting({
      childName: propsRef.current.childName,
      learningContext: propsRef.current.learningContext,
    });
    historyRef.current = [{ sender: 'leo', en: greeting }];
    voiceLoopStepRef.current = 0;
    setLeoCaption(greeting);
    setChildCaption('');
    setSpeaker('leo');
    setCallState('speaking');

    const afterGreeting = () => {
      if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
      if (isMicMutedRef.current) {
        setCallState('muted');
      } else {
        beginVoiceLoopListen(sessionToken);
      }
    };

    if (!propsRef.current.isMuted) {
      speakLeoConsistent(greeting, afterGreeting);
    } else {
      retryTimerRef.current = setTimeout(afterGreeting, 450);
    }
  };

  const handleStartCall = async () => {
    unlockAudio();
    stopAllVoiceEngines();

    callActiveRef.current = true;
    isMicMutedRef.current = false;
    noSpeechRetryRef.current = 0;
    setIsMicMuted(false);
    setErrorMsg('');
    setChildCaption('');
    setAudioLevel(0);

    const sessionToken = ++requestSeqRef.current;
    const effectiveKey = getEffectiveGeminiApiKey(propsRef.current.geminiApiKey);
    const canTryGeminiLive =
      isGeminiLiveSupported() && (Boolean(effectiveKey) || isGeminiProxyEnabled());

    if (canTryGeminiLive) {
      setEngineMode('live');
      setCallState('connecting');
      setLeoCaption('');

      let ephemeralToken = '';
      let tokenApiVersion = 'v1alpha';
      if (!effectiveKey) {
        const tokenRes = await fetchGeminiLiveToken();
        if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
        if (!tokenRes?.token) {
          console.warn('Gemini Live token unavailable, falling back to voice loop.');
          startVoiceLoopSession(sessionToken);
          return;
        }
        ephemeralToken = tokenRes.token;
        tokenApiVersion = tokenRes.apiVersion || 'v1alpha';
      }

      const baseLearningContext = propsRef.current.learningContext?.promptContext || '';
      const latestChat = readLeoChatMemory();
      const chatMemoryLine =
        latestChat.length > 0 && !baseLearningContext.includes('Recent chats you and ')
          ? `\nRecent chats you and ${propsRef.current.childName} had: ${latestChat
              .slice(-8)
              .map((m) => `${m.sender === 'leo' ? 'Leo' : propsRef.current.childName}: ${m.text}`)
              .join(' | ')}.`
          : '';
      const liveLearningContext = `${baseLearningContext}${chatMemoryLine}`.trim();

      const liveSession = createGeminiLiveSession({
        apiKey: effectiveKey,
        ephemeralToken,
        tokenApiVersion,
        childName: propsRef.current.childName,
        childAge: propsRef.current.childAge,
        learningContext: liveLearningContext,
        personalContext: propsRef.current.personalContext || '',
        voiceName: 'Puck',
        onStateChange: (nextState) => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          if (nextState === 'closed') {
            setCallState('idle');
            setEngineMode('idle');
            setAudioLevel(0);
            callActiveRef.current = false;
            return;
          }
          setCallState(nextState);
        },
        onInputTranscript: (text, isFinal) => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          hasChildSpokenThisTurnRef.current = true;
          isLeoBufferActiveRef.current = false;
          setSpeaker('child');
          setChildCaption(text);
          if (isFinal) {
            if (text?.trim()) appendLeoChatMemory('child', text.trim());
            leoTurnBufferRef.current = '';
          }
        },
        onOutputTranscript: (text) => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          if (!isLeoBufferActiveRef.current) {
            isLeoBufferActiveRef.current = true;
            leoTurnBufferRef.current = text;
          } else {
            leoTurnBufferRef.current += text;
          }
          setSpeaker('leo');
          setLeoCaption(leoTurnBufferRef.current.trim());
        },
        onAudioLevel: (lvl, who) => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          setSpeaker(who);
          setAudioLevel(lvl);
        },
        onTurnComplete: () => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          if (leoTurnBufferRef.current?.trim()) {
            appendLeoChatMemory('leo', leoTurnBufferRef.current.trim());
          }
          isLeoBufferActiveRef.current = false;
          if (hasChildSpokenThisTurnRef.current) {
            hasChildSpokenThisTurnRef.current = false;
            awardTurnAndMaybeCelebrate();
          }
        },
        onError: (msg) => {
          if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
          setErrorMsg(msg);
        },
      });

      liveSessionRef.current = liveSession;
      try {
        await liveSession.start();
        return;
      } catch (err) {
        if (!callActiveRef.current || sessionToken !== requestSeqRef.current) return;
        liveSessionRef.current = null;
        if (err?.message === 'MIC_PERMISSION_DENIED') {
          callActiveRef.current = false;
          setCallState('idle');
          setEngineMode('idle');
          setErrorMsg('Microphone permission is blocked. Please allow mic access in your browser!');
          return;
        }
        console.warn('Gemini Live failed, falling back to voice loop:', err);
        // Seamless fallback to hands-free voice loop when Live WS is unavailable
        startVoiceLoopSession(sessionToken);
        return;
      }
    }

    startVoiceLoopSession(sessionToken);
  };

  const handleToggleMicMute = () => {
    playTap(isMuted);
    unlockAudio();
    if (!callActiveRef.current) return;

    const nextMuted = !isMicMutedRef.current;
    isMicMutedRef.current = nextMuted;
    setIsMicMuted(nextMuted);
    setErrorMsg('');

    if (engineMode === 'live' && liveSessionRef.current) {
      liveSessionRef.current.setMuted(nextMuted);
      return;
    }

    if (engineMode === 'voice-loop') {
      if (shouldUseGroq() && isMediaRecorderSupported()) {
        if (isRecordingWhisperRef.current) {
          stopWhisperRecording(false);
        } else if (callState === 'muted' || callState === 'listening' || callState === 'speaking') {
          isMicMutedRef.current = false;
          setIsMicMuted(false);
          startWhisperListen(requestSeqRef.current);
        }
        return;
      }
      if (nextMuted) {
        if (retryTimerRef.current) {
          clearTimeout(retryTimerRef.current);
          retryTimerRef.current = null;
        }
        if (speechListenerRef.current) {
          speechListenerRef.current.abort();
          speechListenerRef.current = null;
        }
        setAudioLevel(0);
        if (callState === 'listening') {
          setCallState('muted');
        }
      } else {
        noSpeechRetryRef.current = 0;
        if (callState === 'muted' || callState === 'listening') {
          beginVoiceLoopListen(requestSeqRef.current);
        }
      }
    }
  };

  const handleOrbTap = () => {
    if (callState === 'idle') {
      handleStartCall();
      return;
    }
    if (callState === 'speaking') {
      if (engineMode === 'live' && liveSessionRef.current) {
        liveSessionRef.current.interrupt();
      } else if (engineMode === 'voice-loop') {
        stopSpeech();
    stopLeoGroqAudio();
        if (!isMicMutedRef.current) {
          beginVoiceLoopListen(requestSeqRef.current);
        } else {
          setCallState('muted');
        }
      }
      return;
    }
    if (callState === 'muted') {
      handleToggleMicMute();
    }
  };

  if (!isOpen) return null;

  const hasGeminiKey = Boolean(getEffectiveGeminiApiKey(geminiApiKey));
  const hasGeminiLiveAvailable = hasGeminiKey || isGeminiProxyEnabled();
  const orbScale = 1 + Math.min(0.28, audioLevel * 0.28);

  const useWhisperMic = shouldUseGroq() && isMediaRecorderSupported() && engineMode !== 'live';
  const statusText =
    callState === 'connecting'
      ? 'Connecting to Leo...'
      : callState === 'listening'
      ? useWhisperMic
        ? `Listening to ${childName}… tap mic to send!`
        : `Listening to ${childName}...`
      : callState === 'thinking'
      ? 'Leo is thinking...'
      : callState === 'speaking'
      ? 'Leo is speaking...'
      : callState === 'muted'
      ? useWhisperMic
        ? 'Tap the mic to speak!'
        : 'Mic paused — tap mic to resume'
      : `Tap the mic to talk with Leo!`;

  const leoMood =
    callState === 'listening'
      ? 'listening'
      : callState === 'thinking' || callState === 'connecting'
      ? 'thinking'
      : callState === 'speaking'
      ? 'excited'
      : 'idle';

  const hasGroq = shouldUseGroq();
  const modeBadgeLabel =
    engineMode === 'live'
      ? '✨ Gemini Live'
      : engineMode === 'voice-loop'
      ? hasGroq
        ? '⚡ Groq Fallback'
        : hasGeminiKey
        ? '🎙️ Voice Chat'
        : '⚡ Offline Voice'
      : hasGeminiLiveAvailable
      ? '✨ Gemini Live Ready'
      : hasGroq
      ? '⚡ Groq AI Ready'
      : '⚡ Offline Voice';

  const modeBadgeClass =
    engineMode === 'live' || (engineMode === 'idle' && (hasGeminiLiveAvailable || hasGroq))
      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
      : engineMode === 'voice-loop' && (hasGeminiKey || hasGroq)
      ? 'bg-sky-500/20 text-sky-200 border-sky-400/40'
      : 'bg-amber-500/20 text-amber-200 border-amber-400/40';

  const ringGlowClass =
    callState === 'listening'
      ? 'bg-emerald-400/25 border-emerald-400/60 shadow-[0_0_70px_rgba(52,211,153,0.45)]'
      : callState === 'speaking'
      ? 'bg-amber-400/25 border-amber-300/70 shadow-[0_0_80px_rgba(251,191,36,0.5)]'
      : callState === 'connecting' || callState === 'thinking'
      ? 'bg-indigo-400/25 border-indigo-300/50 shadow-[0_0_60px_rgba(129,140,248,0.4)]'
      : callState === 'muted'
      ? 'bg-slate-600/20 border-slate-500/40'
      : 'bg-amber-400/15 border-amber-300/40 shadow-[0_0_50px_rgba(251,191,36,0.25)]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
      {/* Gemini Live Style Voice Container */}
      <div className="relative w-full h-[100dvh] sm:h-[88dvh] sm:max-w-2xl bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 rounded-none sm:rounded-3xl p-5 sm:p-7 shadow-2xl border-0 sm:border-2 border-indigo-500/30 flex flex-col justify-between overflow-hidden text-white">
        {/* Ambient Background Glow */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl transition-all duration-500 ${
            callState === 'speaking'
              ? 'bg-amber-500/20'
              : callState === 'listening'
              ? 'bg-emerald-500/20'
              : 'bg-indigo-500/15'
          }`}
        />

        {/* Minimal Top Bar */}
        <div className="relative z-10 w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${modeBadgeClass}`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{modeBadgeLabel}</span>
            </span>
            {learningContext?.currentDayNumber && (
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 text-xs font-bold">
                📚 Day {learningContext.currentDayNumber}: {learningContext.currentTopic}
              </span>
            )}
            {rewardClaimed ? (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-black">
                🏆 +5 ⭐
              </span>
            ) : turnCount > 0 ? (
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-bold">
                {Math.min(turnCount, 3)}/3 🎯
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCloseModal}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer transition border border-white/15"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center Voice Orb & Live Captions */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3 gap-6">
          <div className="relative flex items-center justify-center">
            {/* Outer audio-reactive pulse ring */}
            <div
              style={{ transform: `scale(${orbScale})` }}
              className={`absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border-2 transition-transform duration-150 ${ringGlowClass}`}
            />
            <div
              style={{ transform: `scale(${1 + Math.min(0.16, audioLevel * 0.16)})` }}
              className={`w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${ringGlowClass}`}
            >
              <LeoBuddy
                mood={leoMood}
                size="lg"
                costume={leoCostume}
                onClick={handleOrbTap}
                isMuted={isMuted}
              />
            </div>
          </div>

          <div className="space-y-3 max-w-md min-h-[5.5rem] flex flex-col items-center justify-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-black tracking-wide text-amber-200">
              <span
                className={`w-2 h-2 rounded-full ${
                  callState === 'listening'
                    ? 'bg-emerald-400 animate-ping'
                    : callState === 'speaking'
                    ? 'bg-amber-400 animate-pulse'
                    : callState === 'connecting' || callState === 'thinking'
                    ? 'bg-indigo-400 animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
              <span>{statusText}</span>
            </div>

            {speaker === 'child' && childCaption ? (
              <p className="text-base sm:text-xl font-bold text-sky-200 italic leading-snug">
                “{childCaption}”
              </p>
            ) : leoCaption ? (
              <div className="flex flex-col items-center gap-2">
                <p className="text-base sm:text-xl font-display font-black text-white leading-snug">
                  {leoCaption}
                </p>
                {engineMode !== 'live' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        unlockAudio();
                        speakLeoConsistent(leoCaption, undefined, 1.0);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1 text-xs font-extrabold text-amber-200 cursor-pointer transition"
                    >
                      <span>🔊 Hear Leo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTap(isMuted);
                        unlockAudio();
                        speakLeoConsistent(leoCaption, undefined, 0.8);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 px-2.5 py-1 text-xs font-bold text-slate-200 cursor-pointer transition"
                    >
                      <span>🐢 Slow</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm sm:text-base font-bold text-slate-300">
                Speak naturally with Leo — no buttons to pick!
              </p>
            )}

            {errorMsg && (
              <div className="flex items-center gap-1.5 bg-amber-950/70 px-3 py-2 rounded-xl border border-amber-500/40 text-xs text-amber-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Gemini-Live Style Call Controls */}
        <div className="relative z-10 w-full flex flex-col items-center gap-2 pb-2">
          {callState === 'idle' ? (
            <button
              type="button"
              onClick={handleStartCall}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 shadow-[0_0_35px_rgba(52,211,153,0.5)] flex items-center justify-center cursor-pointer transition transform hover:scale-105 active:scale-95 border-4 border-emerald-200/70"
              aria-label="Start voice chat with Leo"
            >
              <Mic className="w-9 h-9" />
            </button>
          ) : (
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={handleToggleMicMute}
                className={`w-16 h-16 rounded-full flex items-center justify-center cursor-pointer transition transform hover:scale-105 active:scale-95 border-2 shadow-lg ${
                  isMicMuted
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                }`}
                aria-label={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                title={isMicMuted ? 'Unmute mic' : 'Mute mic'}
              >
                {isMicMuted ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              </button>

              <button
                type="button"
                onClick={resetUiToIdle}
                className="w-16 h-16 rounded-full bg-rose-500 hover:bg-rose-400 text-white border-2 border-rose-300/70 shadow-[0_0_25px_rgba(244,63,94,0.45)] flex items-center justify-center cursor-pointer transition transform hover:scale-105 active:scale-95"
                aria-label="End voice chat"
                title="End call"
              >
                <PhoneOff className="w-7 h-7" />
              </button>
            </div>
          )}

          <span className="text-xs font-bold text-slate-400">
            {callState === 'idle'
              ? 'Tap to Talk'
              : callState === 'speaking'
              ? 'Tap Leo to interrupt'
              : isMicMuted
              ? 'Mic muted'
              : 'Hands-free voice active'}
          </span>
        </div>
      </div>
    </div>
  );
}
