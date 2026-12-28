/**
 * Kid-Friendly Speech Recognition & Interactive Pronunciation Evaluator
 * Supports real-time microphone listening, gentle phonetic forgiving for 7-year-olds
 * with German/Turkish native language backgrounds, and Gemini AI fallback!
 */

import { evaluateChildSpeechWithGemini, getEffectiveGeminiApiKey } from './gemini.js';
import { isMediaRecorderSupported, shouldUseGroq, transcribeAudioGroq } from './groq.js';

function isIosOrIpad() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function hasNativeSpeechRecognition() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Check if browser supports Web Speech Recognition API or Groq Whisper MediaRecorder fallback
 */
export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return hasNativeSpeechRecognition() || (shouldUseGroq() && isMediaRecorderSupported());
}

/**
 * Common English phonetic/accent variations for early learners
 * (e.g., German/Turkish-influenced English pronunciation like "ret" for "red").
 * Pure native-language words belong in NATIVE_BRIDGE_MAP so the app gently
 * bridges the child back to English instead of falsely praising non-English words.
 */
const PHONETIC_MAP = {
  // Greetings & Conversational (phonetic approximations)
  'gud': 'good',
  'mornin': 'morning',
  'nayt': 'night',
  'helo': 'hello',
  'may': 'my',
  'mein': 'my',
  'nem': 'name',
  'neym': 'name',
  'name': 'name',
  'iz': 'is',
  'ist': 'is',
  'denis': 'deniz',
  'deniz': 'deniz',
  'plis': 'please',
  'tenk': 'thank',
  'tenks': 'thanks',
  'yu': 'you',
  'bay': 'bye',

  // Colors (phonetic approximations)
  'ret': 'red',
  'blu': 'blue',
  'yelov': 'yellow',
  'grin': 'green',
  'oranc': 'orange',

  // Animals, Transport & Food (phonetic approximations)
  'dok': 'dog',
  'ket': 'cat',
  'kar': 'car',
  'treyn': 'train',
  'apıl': 'apple',
};

/**
 * German & Turkish native-language translations caught to give a warm bridge
 * back to English ("Good meaning! In English we say ...").
 */
const NATIVE_BRIDGE_MAP = {
  // German
  'guten': { en: 'good', lang: 'de' },
  'morgen': { en: 'morning', lang: 'de' },
  'nacht': { en: 'night', lang: 'de' },
  'hallo': { en: 'hello', lang: 'de' },
  'bitte': { en: 'please', lang: 'de' },
  'danke': { en: 'thank', lang: 'de' },
  'du': { en: 'you', lang: 'de' },
  'tschüss': { en: 'goodbye', lang: 'de' },
  'rot': { en: 'red', lang: 'de' },
  'blau': { en: 'blue', lang: 'de' },
  'gelb': { en: 'yellow', lang: 'de' },
  'grün': { en: 'green', lang: 'de' },
  'hund': { en: 'dog', lang: 'de' },
  'katze': { en: 'cat', lang: 'de' },
  'auto': { en: 'car', lang: 'de' },
  'zug': { en: 'train', lang: 'de' },
  'apfel': { en: 'apple', lang: 'de' },
  // Turkish
  'merhaba': { en: 'hello', lang: 'tr' },
  'lütfen': { en: 'please', lang: 'tr' },
  'teşekkür': { en: 'thank', lang: 'tr' },
  'güle': { en: 'goodbye', lang: 'tr' },
  'kırmızı': { en: 'red', lang: 'tr' },
  'mavi': { en: 'blue', lang: 'tr' },
  'sarı': { en: 'yellow', lang: 'tr' },
  'yeşil': { en: 'green', lang: 'tr' },
  'turuncu': { en: 'orange', lang: 'tr' },
  'köpek': { en: 'dog', lang: 'tr' },
  'kedi': { en: 'cat', lang: 'tr' },
  'araba': { en: 'car', lang: 'tr' },
  'tren': { en: 'train', lang: 'tr' },
  'elma': { en: 'apple', lang: 'tr' },
};

/**
 * Clean & normalize a spoken or expected string
 */
export function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?!'"🧱⭐🎈🎉]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculate Levenshtein similarity ratio between two strings (0.0 to 1.0)
 */
export function calculateSimilarity(s1, s2) {
  const a = normalizeText(s1);
  const b = normalizeText(s2);

  if (a === b) return 1.0;
  if (!a || !b) return 0.0;

  // Direct substring or inclusion match
  if (a.includes(b) || b.includes(a)) {
    const minLen = Math.min(a.length, b.length);
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0.75, minLen / maxLen);
  }

  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  const distance = matrix[b.length][a.length];
  const maxLen = Math.max(a.length, b.length);
  return Math.max(0, 1.0 - distance / maxLen);
}

/**
 * Initialize and start browser SpeechRecognition
 */
export function createSpeechListener({
  lang = 'en-US',
  onResult,
  onInterim,
  onFinal,
  onError,
  onEnd,
  onStart,
}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.('Speech recognition is not supported in this browser. Please try Chrome or Safari.');
    return null;
  }

  // On iPad/iPhone (or browsers without Web Speech API), use MediaRecorder + Groq Whisper
  // across every mic challenge for reliable recording and accurate kid-speech transcription.
  if ((!hasNativeSpeechRecognition() || isIosOrIpad()) && shouldUseGroq() && isMediaRecorderSupported()) {
    let isAborted = false;
    let recorder = null;
    let stream = null;
    let chunks = [];
    let autoStopTimer = null;

    const releaseStream = () => {
      if (autoStopTimer) {
        clearTimeout(autoStopTimer);
        autoStopTimer = null;
      }
      if (stream) {
        try {
          stream.getTracks().forEach((t) => t.stop());
        } catch {
          // ignore
        }
        stream = null;
      }
    };

    const stopRecording = () => {
      if (autoStopTimer) {
        clearTimeout(autoStopTimer);
        autoStopTimer = null;
      }
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          releaseStream();
          if (!isAborted) onEnd?.();
        }
      }
    };

    return {
      start: async () => {
        isAborted = false;
        chunks = [];
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (isAborted) {
            releaseStream();
            return;
          }
          const mimeType = typeof window.MediaRecorder?.isTypeSupported === 'function'
            ? (['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((m) => window.MediaRecorder.isTypeSupported(m)) || '')
            : '';
          recorder = mimeType ? new window.MediaRecorder(stream, { mimeType }) : new window.MediaRecorder(stream);
          recorder.ondataavailable = (ev) => {
            if (ev?.data && ev.data.size > 0) chunks.push(ev.data);
          };
          recorder.onstop = async () => {
            const blobType = recorder?.mimeType || mimeType || 'audio/mp4';
            const blob = new Blob(chunks, { type: blobType });
            chunks = [];
            releaseStream();
            if (isAborted) return;
            if (blob.size < 400) {
              onError?.('No speech detected. Speak clearly into the microphone!', 'no-speech');
              onEnd?.();
              return;
            }
            const transcript = await transcribeAudioGroq(blob);
            if (isAborted) return;
            if (transcript) {
              onFinal?.(transcript);
              onResult?.({ transcript, isFinal: true });
            } else {
              onError?.('Could not hear speech clearly. Please try again!', 'no-speech');
            }
            onEnd?.();
          };
          recorder.start();
          onStart?.();
          autoStopTimer = setTimeout(stopRecording, 4500);
        } catch {
          releaseStream();
          if (!isAborted) {
            onError?.('Microphone permission was not granted. Please allow microphone access.', 'not-allowed');
            onEnd?.();
          }
        }
      },
      stop: stopRecording,
      abort: () => {
        isAborted = true;
        if (recorder && recorder.state !== 'inactive') {
          try {
            recorder.ondataavailable = null;
            recorder.onstop = null;
            recorder.stop();
          } catch {
            // ignore
          }
        }
        chunks = [];
        releaseStream();
      },
    };
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 3;

  let lastRecognizedText = '';
  let hasEmittedFinal = false;
  let isAborted = false;

  recognition.onstart = () => {
    isAborted = false;
    hasEmittedFinal = false;
    lastRecognizedText = '';
    onStart?.();
  };

  recognition.onresult = (event) => {
    if (isAborted) return;

    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    const currentText = (finalTranscript || interimTranscript).trim();
    if (currentText) {
      lastRecognizedText = currentText;
    }

    if (finalTranscript) {
      hasEmittedFinal = true;
      onFinal?.(finalTranscript.trim());
      onResult?.({
        transcript: finalTranscript.trim(),
        isFinal: true,
      });
    } else if (interimTranscript) {
      onInterim?.(interimTranscript.trim());
      onResult?.({
        transcript: interimTranscript.trim(),
        isFinal: false,
      });
    }
  };

  recognition.onerror = (event) => {
    if (isAborted || event?.error === 'aborted') {
      return;
    }
    console.warn('Speech recognition error event:', event.error);
    let msg = 'Could not hear speech clearly. Please try again!';
    if (event.error === 'not-allowed' || event.error === 'permission-denied') {
      msg = 'Microphone permission was not granted. Please allow microphone access.';
    } else if (event.error === 'no-speech') {
      msg = 'No speech detected. Speak clearly into the microphone!';
    }
    onError?.(msg, event.error);
  };

  recognition.onend = () => {
    if (isAborted) {
      return;
    }
    // If recognition stopped without an explicit isFinal, recover last recognized text
    if (!hasEmittedFinal && lastRecognizedText) {
      hasEmittedFinal = true;
      onFinal?.(lastRecognizedText);
      onResult?.({
        transcript: lastRecognizedText,
        isFinal: true,
      });
    }
    onEnd?.();
  };

  return {
    start: () => {
      try {
        isAborted = false;
        recognition.start();
      } catch (err) {
        console.warn('Recognition start caught error:', err);
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch (err) {
        console.warn('Recognition stop caught error:', err);
      }
    },
    abort: () => {
      isAborted = true;
      hasEmittedFinal = true;
      lastRecognizedText = '';
      try {
        recognition.abort();
      } catch {}
    }
  };
}

/**
 * High-Level Pronunciation Evaluation:
 * Combines Kid-Tuned Local Phonetic Matcher with Gemini AI fallback
 */
export async function evaluateKidPronunciation({
  targetPhrase,
  transcript,
  childName = 'Deniz',
  childAge = 7,
  geminiApiKey = '',
}) {
  const normTarget = normalizeText(targetPhrase);
  const normTranscript = normalizeText(transcript);

  if (!normTranscript) {
    return {
      isAccepted: false,
      stars: 1,
      feedbackEn: 'Say something out loud! You can do it!',
      feedbackDe: 'Sag etwas laut! Du schaffst das!',
      feedbackTr: 'Yüksek sesle bir şey söyle! Yapabilirsin!',
      source: 'local',
    };
  }

  // Check 1: Exact or direct substring match
  if (normTarget === normTranscript || normTranscript.includes(normTarget)) {
    return {
      isAccepted: true,
      stars: 3,
      feedbackEn: `Spot on, ${childName}! Perfect English! 🌟`,
      feedbackDe: `Perfekt, ${childName}! Ausgezeichnetes Englisch! 🌟`,
      feedbackTr: `Harika, ${childName}! Mükemmel İngilizce! 🌟`,
      source: 'local',
    };
  }

  // Check 2: Word Token Overlap & Phonetic Mapping
  const targetTokens = normTarget.split(' ');
  const spokenTokens = normTranscript.split(' ');

  let matchedTokensCount = 0;
  for (const token of targetTokens) {
    // Check direct word match or phonetic variation
    const phoneticAlt = PHONETIC_MAP[token] || token;
    const isTokenFound = spokenTokens.some(spoken => {
      const normSpoken = PHONETIC_MAP[spoken] || spoken;
      return normSpoken === phoneticAlt || calculateSimilarity(normSpoken, phoneticAlt) >= 0.75;
    });

    if (isTokenFound) {
      matchedTokensCount += 1;
    }
  }

  const tokenRatio = matchedTokensCount / targetTokens.length;
  const rawSimilarity = calculateSimilarity(normTarget, normTranscript);

  // If local evaluation is confident:
  if (tokenRatio >= 0.7 || rawSimilarity >= 0.7) {
    return {
      isAccepted: true,
      stars: tokenRatio === 1 || rawSimilarity >= 0.85 ? 3 : 2,
      feedbackEn: `Great job, ${childName}! That sounded wonderful! 🎉`,
      feedbackDe: `Toll gemacht, ${childName}! Das klang wunderbar! 🎉`,
      feedbackTr: `Aferin ${childName}! Çok güzel konuştun! 🎉`,
      source: 'local',
    };
  }

  // Check 3: If child's native name matches expected (e.g. "My name is Deniz" / "Deniz")
  if (normTarget.includes(childName.toLowerCase()) && normTranscript.includes(childName.toLowerCase())) {
    return {
      isAccepted: true,
      stars: 2,
      feedbackEn: `Good introduction, ${childName}! 👦`,
      feedbackDe: `Schöne Vorstellung, ${childName}! 👦`,
      feedbackTr: `Güzel tanışma, ${childName}! 👦`,
      source: 'local',
    };
  }

  // Check 3b: Native-language (Turkish/German) bridge — praise meaning, ask for English!
  for (const spoken of spokenTokens) {
    const hit = NATIVE_BRIDGE_MAP[spoken];
    if (hit && targetTokens.some((tok) => tok === hit.en || calculateSimilarity(tok, hit.en) >= 0.8)) {
      return {
        isAccepted: false,
        isNativeLanguage: true,
        detectedLanguage: hit.lang,
        stars: 1,
        feedbackEn: `Good meaning! That is ${hit.lang === 'tr' ? 'Turkish' : 'German'}. In English we say "${targetPhrase}" — try saying it in English!`,
        feedbackDe: `Richtige Bedeutung! Auf Englisch sagen wir "${targetPhrase}" — sag es auf Englisch!`,
        feedbackTr: `Doğru anlam! İngilizcede "${targetPhrase}" diyoruz — hadi İngilizce söyle!`,
        source: 'local',
      };
    }
  }

  // Check 4: AI Integration Fallback (Groq preferred when configured, then Gemini)
  const effectiveKey = getEffectiveGeminiApiKey(geminiApiKey);
  if (shouldUseGroq() || effectiveKey) {
    try {
      const geminiResult = await evaluateChildSpeechWithGemini({
        apiKey: effectiveKey,
        targetPhrase,
        transcript,
        childName,
        childAge,
      });

      if (geminiResult) {
        return geminiResult;
      }
    } catch (err) {
      console.warn('Gemini evaluation fallback error:', err);
    }
  }

  // Check 5: Friendly guidance if attempt was too far off
  return {
    isAccepted: false,
    stars: 1,
    feedbackEn: `Good try, ${childName}! Say: "${targetPhrase}"`,
    feedbackDe: `Guter Versuch, ${childName}! Sag: "${targetPhrase}"`,
    feedbackTr: `İyi deneme, ${childName}! Şöyle söyle: "${targetPhrase}"`,
    source: 'local',
  };
}

/**
 * Match a child's spoken transcript against a list of quiz options.
 * Returns the best-matching option if similarity/token overlap >= 0.45, or null.
 */
export function matchSpokenOption(
  transcript,
  options = [],
  getTextFn = (opt) => opt?.textEn || opt?.text || opt?.word || String(opt || '')
) {
  const normTranscript = normalizeText(transcript);
  if (!normTranscript || !Array.isArray(options) || options.length === 0) {
    return null;
  }

  const spokenTokens = normTranscript
    .split(' ')
    .filter(Boolean)
    .map((t) => PHONETIC_MAP[t] || t);
  const mappedTranscript = spokenTokens.join(' ');

  let bestMatch = null;
  let bestScore = 0;
  let bestRawSim = 0;
  let hasAmbiguousTie = false;

  for (const option of options) {
    const rawOptionText = getTextFn(option);
    const normOption = normalizeText(rawOptionText);
    if (!normOption) continue;

    const optionTokens = normOption
      .split(' ')
      .filter(Boolean)
      .map((t) => PHONETIC_MAP[t] || t);
    const mappedOption = optionTokens.join(' ');

    let inclusionScore = 0;
    if (mappedTranscript === mappedOption) {
      inclusionScore = 1.0;
    } else if (
      mappedTranscript.length >= 3 &&
      mappedOption.length >= 3 &&
      (mappedTranscript.includes(mappedOption) || mappedOption.includes(mappedTranscript))
    ) {
      const minLen = Math.min(mappedTranscript.length, mappedOption.length);
      const maxLen = Math.max(mappedTranscript.length, mappedOption.length);
      inclusionScore = Math.max(0.7, minLen / maxLen);
    }

    let matchedOptTokens = 0;
    for (const optTok of optionTokens) {
      const hit = spokenTokens.some(
        (spTok) => spTok === optTok || calculateSimilarity(spTok, optTok) >= 0.75
      );
      if (hit) matchedOptTokens += 1;
    }
    const tokenOverlap = optionTokens.length > 0 ? matchedOptTokens / optionTokens.length : 0;

    const rawSim = calculateSimilarity(mappedTranscript, mappedOption);
    const score = Math.max(inclusionScore, tokenOverlap, rawSim);

    if (score > bestScore + 0.01) {
      bestScore = score;
      bestRawSim = rawSim;
      bestMatch = option;
      hasAmbiguousTie = false;
    } else if (Math.abs(score - bestScore) <= 0.01 && score >= 0.45) {
      if (rawSim > bestRawSim + 0.02) {
        bestScore = score;
        bestRawSim = rawSim;
        bestMatch = option;
        hasAmbiguousTie = false;
      } else if (Math.abs(rawSim - bestRawSim) <= 0.02) {
        hasAmbiguousTie = true;
      }
    }
  }

  if (bestScore >= 0.45 && !hasAmbiguousTie) {
    return bestMatch;
  }

  return null;
}
