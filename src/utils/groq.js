/**
 * Groq AI helper for Talk to Leo (OpenAI-compatible Chat Completions API).
 * Used as a fast, free-tier primary provider whenever a Groq API key is configured.
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_PROXY_URL = 'https://dgclwgvjpmxbkfcqmqnc.supabase.co/functions/v1/groq-proxy';
const GROQ_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b'];
const GROQ_KEY_STORAGE = 'lego_english_adventure_groq_key_v1';

export function getGroqProxyUrl() {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_PROXY_URL) {
    return String(import.meta.env.VITE_GROQ_PROXY_URL).trim();
  }
  return DEFAULT_GROQ_PROXY_URL;
}

export function isGroqProxyEnabled() {
  if (typeof window === 'undefined' || !window.location?.protocol?.startsWith('http')) {
    return false;
  }
  return Boolean(getGroqProxyUrl());
}

export function shouldUseGroq(overrideKey = '') {
  return Boolean(getEffectiveGroqApiKey(overrideKey)) || isGroqProxyEnabled();
}

export function getEffectiveGroqApiKey(overrideKey = '') {
  if (typeof overrideKey === 'string' && overrideKey.trim().length >= 10) {
    return overrideKey.trim();
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(GROQ_KEY_STORAGE);
      if (saved && saved.trim().length >= 10) return saved.trim();
    } catch {
      // ignore storage errors
    }
  }
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY) {
    const envKey = String(import.meta.env.VITE_GROQ_API_KEY).trim();
    if (envKey.length >= 10) return envKey;
  }
  return '';
}

export function saveGroqApiKey(apiKey = '') {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  const cleanKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!cleanKey) {
    window.localStorage.removeItem(GROQ_KEY_STORAGE);
    return true;
  }
  if (cleanKey.length < 10) return false;
  window.localStorage.setItem(GROQ_KEY_STORAGE, cleanKey);
  return true;
}

export function clearGroqApiKey() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.removeItem(GROQ_KEY_STORAGE);
}

function extractGroqJson(data) {
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText || typeof rawText !== 'string') return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

async function postGroqWithFallback(apiKey, messages, { temperature = 0.5, json = true, timeoutMs = 10000 } = {}) {
  const useDirect = Boolean(apiKey);
  const endpoint = useDirect ? GROQ_API_URL : getGroqProxyUrl();
  const headers = { 'Content-Type': 'application/json' };
  if (useDirect) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  let lastError = null;
  for (const model of GROQ_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const body = {
        model,
        messages,
        temperature,
        max_tokens: 1024,
        reasoning_effort: 'low',
      };
      if (json) {
        body.response_format = { type: 'json_object' };
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (response.ok) return { response, model };
      if (response.status === 401 || response.status === 403 || response.status === 503) {
        return { response, model };
      }
      lastError = new Error(`GROQ_HTTP_${response.status}`);
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('GROQ_REQUEST_FAILED');
}

export async function testGroqApiKey(apiKey) {
  const cleanKey = getEffectiveGroqApiKey(apiKey);
  if (!cleanKey && !isGroqProxyEnabled()) {
    return { success: false, message: 'Please enter a valid Groq API key (starts with gsk_).' };
  }
  try {
    const { response, model } = await postGroqWithFallback(
      cleanKey,
      [{ role: 'user', content: 'Say "OK" only.' }],
      { temperature: 0, json: false, timeoutMs: 10000 }
    );
    if (!response.ok) {
      return {
        success: false,
        message: cleanKey
          ? `Groq rejected the key (HTTP ${response.status}).`
          : `Groq proxy returned HTTP ${response.status}. Check GROQ_API_KEY in Supabase Edge Function secrets.`,
      };
    }
    return {
      success: true,
      message: cleanKey ? `Groq connected! (${model})` : `Groq secret proxy connected! (${model})`,
    };
  } catch (err) {
    return { success: false, message: `Could not reach Groq (${err?.message || 'network error'}).` };
  }
}

export async function chatWithLeoGroq({ apiKey, systemPrompt, timeoutMs = 10000 }) {
  const effectiveKey = getEffectiveGroqApiKey(apiKey);
  if (!effectiveKey && !isGroqProxyEnabled()) return null;

  const { response, model } = await postGroqWithFallback(
    effectiveKey,
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Reply strictly with the JSON object.' },
    ],
    { temperature: 0.5, json: true, timeoutMs }
  );

  if (!response.ok) {
    return { errorStatus: response.status, model };
  }

  const data = await response.json();
  const parsed = extractGroqJson(data);
  if (!parsed) return null;
  return { parsed, model };
}

const groqTtsCache = new Map();
let activeGroqAudio = null;

export function sanitizeTextForTts(text) {
  return String(text || '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[!]{2,}/g, '!')
    .replace(/\s*!\s*/g, '. ')
    .replace(/[“”"]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function stopLeoGroqAudio() {
  if (activeGroqAudio) {
    try {
      activeGroqAudio.pause();
      activeGroqAudio.currentTime = 0;
      activeGroqAudio.removeAttribute('src');
      activeGroqAudio.load?.();
    } catch {
      // ignore
    }
    activeGroqAudio = null;
  }
}

export function isMediaRecorderSupported() {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia &&
      typeof window.MediaRecorder !== 'undefined'
  );
}

export async function transcribeAudioGroq(audioBlob, { timeoutMs = 12000 } = {}) {
  if (!audioBlob || audioBlob.size < 400 || !shouldUseGroq()) return '';
  const directKey = getEffectiveGroqApiKey();
  const useDirect = Boolean(directKey);
  const type = String(audioBlob.type || 'audio/webm');
  const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : 'webm';
  const form = new FormData();
  form.append('file', audioBlob, `recording.${ext}`);
  if (useDirect) {
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'en');
    form.append('response_format', 'json');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      useDirect ? 'https://api.groq.com/openai/v1/audio/transcriptions' : getGroqProxyUrl(),
      {
        method: 'POST',
        headers: useDirect ? { Authorization: `Bearer ${directKey}` } : undefined,
        body: form,
        signal: controller.signal,
      }
    );
    if (!response.ok) return '';
    const data = await response.json();
    return String(data?.text || '').trim();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

export async function playLeoSpeechGroq(
  text,
  { voice = 'hannah', playbackRate = 1.0, onEnd } = {}
) {
  if (typeof window === 'undefined' || !shouldUseGroq()) return false;
  const cleaned = sanitizeTextForTts(text);
  if (!cleaned) return false;

  const cacheKey = `${voice}:${cleaned.toLowerCase()}`;
  let blobUrl = groqTtsCache.get(cacheKey);

  if (!blobUrl) {
    const directKey = getEffectiveGroqApiKey();
    const useDirect = Boolean(directKey);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(
        useDirect ? 'https://api.groq.com/openai/v1/audio/speech' : getGroqProxyUrl(),
        {
          method: 'POST',
          headers: useDirect
            ? { 'Content-Type': 'application/json', Authorization: `Bearer ${directKey}` }
            : { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            useDirect
              ? {
                  model: 'canopylabs/orpheus-v1-english',
                  voice,
                  input: cleaned.slice(0, 190),
                  response_format: 'wav',
                }
              : {
                  action: 'tts',
                  voice,
                  input: cleaned.slice(0, 190),
                }
          ),
          signal: controller.signal,
        }
      );
      if (!response.ok) return false;
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('audio')) return false;
      const blob = await response.blob();
      if (!blob || blob.size < 200) return false;
      blobUrl = URL.createObjectURL(blob);
      if (groqTtsCache.size > 40) {
        const oldestKey = groqTtsCache.keys().next().value;
        const oldestUrl = groqTtsCache.get(oldestKey);
        if (oldestUrl) URL.revokeObjectURL(oldestUrl);
        groqTtsCache.delete(oldestKey);
      }
      groqTtsCache.set(cacheKey, blobUrl);
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  return new Promise((resolve) => {
    stopLeoGroqAudio();
    try {
      const audio = new Audio(blobUrl);
      activeGroqAudio = audio;
      audio.playbackRate = playbackRate;
      const finish = (ok) => {
        if (activeGroqAudio === audio) activeGroqAudio = null;
        if (ok && onEnd) onEnd();
        resolve(ok);
      };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => finish(false));
      }
    } catch {
      resolve(false);
    }
  });
}
