/**
 * Real-Time Gemini 3.8 Live Bidirectional WebSocket Audio Engine
 * Connects directly to Google Gemini Live API (v1beta BidiGenerateContent) for
 * low-latency, hands-free voice conversation with Leo.
 */

export const GEMINI_LIVE_MODELS = [
  'gemini-3.8-live',
  'gemini-3.1-flash-live-preview',
  'gemini-live-1',
  'gemini-4-live',
];
export const GEMINI_LIVE_WS_BASE =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';
export const DEFAULT_GEMINI_PROXY_URL =
  'https://dgclwgvjpmxbkfcqmqnc.supabase.co/functions/v1/gemini-proxy';

export function getGeminiProxyUrl() {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_PROXY_URL) {
    return String(import.meta.env.VITE_GEMINI_PROXY_URL).trim();
  }
  return DEFAULT_GEMINI_PROXY_URL;
}

export function isGeminiProxyEnabled() {
  if (typeof window === 'undefined' || !window.location?.protocol?.startsWith('http')) {
    return false;
  }
  return Boolean(getGeminiProxyUrl());
}

/**
 * Fetch a short-lived ephemeral token from the Supabase gemini-proxy Edge Function
 * so browsers/iPads can open Gemini Live without storing a long-lived API key.
 */
export async function fetchGeminiLiveToken({ timeoutMs = 8000 } = {}) {
  const proxyUrl = getGeminiProxyUrl();
  if (!proxyUrl || typeof fetch !== 'function') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'live-token' }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (typeof data?.token === 'string' && data.token.startsWith('auth_tokens/')) {
      return {
        token: data.token,
        apiVersion: data.apiVersion === 'v1beta' ? 'v1beta' : 'v1alpha',
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Check if browser supports WebSocket + Web Audio API + Microphone capture for Gemini Live.
 */
export function isGeminiLiveSupported() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return Boolean(
    typeof WebSocket !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      (window.AudioContext || window.webkitAudioContext)
  );
}

/**
 * Build warm, concise, kid-safe system instructions for Gemini Live voice sessions.
 */
export function buildLeoLiveSystemPrompt({
  childName = 'Deniz',
  childAge = 7,
  learningContext = '',
  personalContext = '',
} = {}) {
  const rawLearning =
    typeof learningContext === 'string'
      ? learningContext
      : typeof learningContext?.promptContext === 'string'
        ? learningContext.promptContext
        : '';
  const cleanLearning = rawLearning.trim()
    ? `\nWhat ${childName} has learned so far:\n${rawLearning.trim().slice(0, 4000)}`
    : '';
  const cleanContext =
    typeof personalContext === 'string' && personalContext.trim()
      ? `\nParent notes about ${childName}: ${personalContext.trim().slice(0, 400)}`
      : '';

  return `You are Leo, a silly, playful, giggly Lego builder lion cub talking live by voice with ${childName}, a ${childAge}-year-old beginner English learner.
${childName}'s home languages are German and Turkish, and this is ${childName}'s English practice time.${cleanLearning}${cleanContext}

Voice conversation rules (FOLLOW STRICTLY):
1. ENGLISH ONLY — NEVER SWITCH LANGUAGES: Speak 100% in simple English every single turn. NEVER speak Turkish, German, or any other language — not even one word — even if ${childName} speaks another language or has an accent. If ${childName} says a word in another language, warmly say the English word clearly and ask them to repeat it (for example: "Yes! In English we say apple! Apple! Can you say apple?").
2. PLAYFUL, CHILDISH LION-CUB FRIEND ENERGY: Sound like a happy, goofy 7-year-old Lego lion-cub buddy — NOT a teacher or quiz! Use warm kid exclamations ("Roar!", "Ooh!", "Whoa!", "Haha!", "Yay!") and silly pretend play (building rockets, castles, race cars, feeding hungry Lego dragons). Keep every reply super short: maximum 1 or 2 tiny energetic sentences (4 to 9 easy words each). NEVER say "Day X", "lesson", "quiz", or "test". Use ~85% words and patterns from what ${childName} has learned so far above, plus at most 1 easy new word with a clear fun clue. Never use hard untaught words, idioms, emojis, markdown, or radio jargon like "Over" or "Roger".
3. ALWAYS END WITH ONE EASY, FUN QUESTION & KEEP CONTINUITY — AVOID YES/NO QUESTIONS: EVERY single turn MUST end with 1 short, playful question so the conversation never stalls! Stay connected to what ${childName} just said for 2 to 3 turns before playfully shifting to a new topic. Naturally weave in words, completed topics, recent books/games, and 1 tricky review word from what ${childName} has learned so far. Mix up your questions: preferences ("What is your favorite toy?"), silly pretend play ("Where does our rocket fly?"), mini-riddles ("What animal jumps in the pond?"), counting ("How many bricks do we need?"), or same-category choices ("Dog or cat?", "Red or blue?" — NEVER mismatched pairs like "clean or face?"). Avoid dead-end Yes/No questions that let ${childName} just say "Yes" to everything.
4. IF ${childName} SAYS "YES"/"OK" TO EVERYTHING OR DOES NOT UNDERSTAND: NEVER blindly accept "Yes", "Yeah", "No", or "OK" when you asked a naming or choice question, and NEVER rush to a new topic! Assume ${childName} did not understand yet. Give a fun, ultra-simple clue (a sound, color, or everyday example) and ask the SAME question again even more simply!
   - Example 1 (you asked "Dog or cat?", child says "Yes"): "Pick one! Woof woof is a dog. Meow is a cat. Dog or cat?"
   - Example 2 (you asked "What color is a banana?", child says "Yes" or is confused): "Think of a banana! Yellow or blue?"
   - If ${childName} still seems stuck after 2 tries, warmly give the answer and ask them to repeat it ("A banana is yellow! Say: yellow!"), cheer when they try, then move to a new easy question.
5. WRONG ANSWERS & MISTAKES (REPEAT THE CORRECT ANSWER): Never scold or say "No, wrong!". Always praise the try, clearly repeat the RIGHT English answer slowly, and invite ${childName} to say it!
   - Wrong answer example: "Good try! A banana is yellow. Yellow! Can you say yellow?"
   - Grammar mistake example: "Good try! We say: I like red! Say: I like red!"
   - When ${childName} answers right or repeats it, cheer happily ("Yay! Great job!") and ask the next fun, progress-matched question.
6. SPEAK SLOWLY & CLEARLY: Always talk at a relaxed, unhurried pace — slightly slower than normal conversation — so ${childName} can easily hear every single word! Pronounce every word clearly, keep a tiny pause between sentences, and never rush your question.`;
}

/**
 * Build the initial BidiGenerateContentSetup JSON message.
 */
export function buildLiveSetupMessage({
  model = GEMINI_LIVE_MODELS[0],
  childName = 'Deniz',
  childAge = 7,
  learningContext = '',
  personalContext = '',
  voiceName = 'Puck',
} = {}) {
  return {
    setup: {
      model: `models/${model}`,
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
      systemInstruction: {
        parts: [{ text: buildLeoLiveSystemPrompt({ childName, childAge, learningContext, personalContext }) }],
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  };
}

function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64Data) {
  if (typeof Buffer !== 'undefined' && typeof atob !== 'function') {
    const buf = Buffer.from(base64Data, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const binaryStr = atob(base64Data);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Downsample Float32 microphone samples to 16kHz little-endian PCM16 and base64-encode.
 */
export function downsampleAndEncodePcm16(
  float32Samples,
  inputSampleRate = 48000,
  targetSampleRate = 16000
) {
  const samples = float32Samples || new Float32Array(0);
  if (samples.length === 0) {
    return { pcm16: new Int16Array(0), base64: '', level: 0 };
  }

  const safeInRate = Number(inputSampleRate) > 0 ? Number(inputSampleRate) : targetSampleRate;
  const safeOutRate = Number(targetSampleRate) > 0 ? Number(targetSampleRate) : 16000;

  let resampled;
  if (safeInRate === safeOutRate) {
    resampled = samples;
  } else {
    const ratio = safeInRate / safeOutRate;
    const outLen = Math.max(1, Math.round(samples.length / ratio));
    resampled = new Float32Array(outLen);
    for (let i = 0; i < outLen; i += 1) {
      const start = Math.floor(i * ratio);
      const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
      if (end <= start) {
        resampled[i] = samples[Math.min(start, samples.length - 1)] || 0;
      } else {
        let sum = 0;
        for (let j = start; j < end; j += 1) {
          sum += samples[j];
        }
        resampled[i] = sum / (end - start);
      }
    }
  }

  const pcm16 = new Int16Array(resampled.length);
  let sumSq = 0;
  for (let i = 0; i < resampled.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, resampled[i]));
    sumSq += clamped * clamped;
    pcm16[i] = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }

  const rms = Math.sqrt(sumSq / resampled.length);
  const level = Math.min(1, rms * 4);
  const byteView = new Uint8Array(pcm16.buffer, pcm16.byteOffset, pcm16.byteLength);
  return {
    pcm16,
    base64: bytesToBase64(byteView),
    level,
  };
}

/**
 * Convert base64 little-endian PCM16 output audio into Float32Array samples and RMS level.
 */
export function decodePcm16Base64ToFloat32(base64Data) {
  if (!base64Data) {
    return { float32: new Float32Array(0), level: 0 };
  }
  const bytes = base64ToBytes(base64Data);
  const sampleCount = Math.floor(bytes.length / 2);
  if (sampleCount <= 0) {
    return { float32: new Float32Array(0), level: 0 };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const float32 = new Float32Array(sampleCount);
  let sumSq = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    const val = view.getInt16(i * 2, true) / 32768;
    float32[i] = val;
    sumSq += val * val;
  }

  const rms = Math.sqrt(sumSq / sampleCount);
  const level = Math.min(1, rms * 3.2);
  return { float32, level };
}

/**
 * Extract sample rate from mimeType like "audio/pcm;rate=24000".
 */
export function parseSampleRateFromMime(mimeType = '', fallback = 24000) {
  const match = String(mimeType || '').toLowerCase().match(/rate=(\d+)/);
  if (!match) return fallback;
  const rate = parseInt(match[1], 10);
  return Number.isFinite(rate) && rate > 0 ? rate : fallback;
}

/**
 * Parse WebSocket message payloads (string, Blob, ArrayBuffer, or typed array) into JSON.
 */
export async function parseLiveWsMessageData(data) {
  if (data == null) return null;
  let text = '';
  if (typeof data === 'string') {
    text = data;
  } else if (typeof Blob !== 'undefined' && data instanceof Blob) {
    text = await data.text();
  } else if (typeof data.text === 'function') {
    text = await data.text();
  } else if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
    const view =
      data instanceof ArrayBuffer
        ? new Uint8Array(data)
        : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    text = new TextDecoder().decode(view);
  } else {
    return null;
  }

  if (!text || !text.trim()) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const PCM_CAPTURE_WORKLET_CODE = `
class LeoMicCaptureProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0] && input[0].length > 0) {
      this.port.postMessage(new Float32Array(input[0]));
    }
    return true;
  }
}
registerProcessor('leo-mic-capture-processor', LeoMicCaptureProcessor);
`;

/**
 * Create a live bidirectional voice session with Gemini 3.8 Live.
 */
export function createGeminiLiveSession({
  apiKey = '',
  ephemeralToken = '',
  tokenApiVersion = 'v1alpha',
  childName = 'Deniz',
  childAge = 7,
  learningContext = '',
  personalContext = '',
  voiceName = 'Puck',
  onStateChange,
  onInputTranscript,
  onOutputTranscript,
  onAudioLevel,
  onTurnComplete,
  onError,
  onClose,
} = {}) {
  let ws = null;
  let mediaStream = null;
  let inputCtx = null;
  let outputCtx = null;
  let sourceNode = null;
  let workletNode = null;
  let scriptNode = null;
  let workletUrl = null;
  let isMuted = false;
  let isStopped = false;
  let setupDone = false;
  let nextPlayTime = 0;
  const activeSources = new Set();

  const emitState = (state) => {
    if (!isStopped) {
      onStateChange?.(state);
    }
  };

  const clearPlaybackQueue = () => {
    for (const src of activeSources) {
      try {
        src.onended = null;
        src.stop();
      } catch {
        // ignore already stopped
      }
    }
    activeSources.clear();
    nextPlayTime = 0;
  };

  const cleanupAudioNodes = () => {
    clearPlaybackQueue();
    if (workletNode) {
      try {
        workletNode.port.onmessage = null;
        workletNode.disconnect();
      } catch {
        // ignore
      }
      workletNode = null;
    }
    if (scriptNode) {
      try {
        scriptNode.onaudioprocess = null;
        scriptNode.disconnect();
      } catch {
        // ignore
      }
      scriptNode = null;
    }
    if (sourceNode) {
      try {
        sourceNode.disconnect();
      } catch {
        // ignore
      }
      sourceNode = null;
    }
    if (workletUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try {
        URL.revokeObjectURL(workletUrl);
      } catch {
        // ignore
      }
      workletUrl = null;
    }
    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      mediaStream = null;
    }
    if (inputCtx) {
      try {
        inputCtx.close();
      } catch {
        // ignore
      }
      inputCtx = null;
    }
    if (outputCtx) {
      try {
        outputCtx.close();
      } catch {
        // ignore
      }
      outputCtx = null;
    }
  };

  const stop = () => {
    if (isStopped) return;
    isStopped = true;
    if (ws) {
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
        // ignore
      }
      ws = null;
    }
    cleanupAudioNodes();
    onStateChange?.('closed');
    onClose?.();
  };

  const sendPcmChunk = (float32Samples) => {
    if (isStopped || isMuted || !setupDone || !ws || ws.readyState !== WebSocket.OPEN) {
      return;
    }
    const { base64, level } = downsampleAndEncodePcm16(
      float32Samples,
      inputCtx?.sampleRate || 48000,
      16000
    );
    if (!base64) return;
    if (activeSources.size === 0) {
      onAudioLevel?.(level, 'child');
    }
    ws.send(
      JSON.stringify({
        realtimeInput: {
          audio: {
            data: base64,
            mimeType: 'audio/pcm;rate=16000',
          },
        },
      })
    );
  };

  const startMicCapture = async () => {
    if (!inputCtx || !mediaStream || isStopped) return;
    if (inputCtx.state === 'suspended') {
      await inputCtx.resume().catch(() => {});
    }
    sourceNode = inputCtx.createMediaStreamSource(mediaStream);

    if (
      typeof AudioWorkletNode !== 'undefined' &&
      inputCtx.audioWorklet &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        workletUrl = URL.createObjectURL(
          new Blob([PCM_CAPTURE_WORKLET_CODE], { type: 'application/javascript' })
        );
        await inputCtx.audioWorklet.addModule(workletUrl);
        if (isStopped) return;
        workletNode = new AudioWorkletNode(inputCtx, 'leo-mic-capture-processor');
        workletNode.port.onmessage = (event) => {
          if (event.data) sendPcmChunk(event.data);
        };
        sourceNode.connect(workletNode);
        return;
      } catch {
        // Fall back to ScriptProcessorNode if AudioWorklet fails (e.g. CSP)
      }
    }

    if (typeof inputCtx.createScriptProcessor === 'function') {
      scriptNode = inputCtx.createScriptProcessor(4096, 1, 1);
      scriptNode.onaudioprocess = (event) => {
        const channel = event.inputBuffer.getChannelData(0);
        sendPcmChunk(channel);
      };
      sourceNode.connect(scriptNode);
      scriptNode.connect(inputCtx.destination);
    }
  };

  const scheduleAudioChunk = (base64Data, mimeType) => {
    if (!outputCtx || isStopped) return;
    if (outputCtx.state === 'suspended') {
      outputCtx.resume().catch(() => {});
    }

    const { float32, level } = decodePcm16Base64ToFloat32(base64Data);
    if (float32.length === 0) return;

    const sampleRate = parseSampleRateFromMime(mimeType, 24000);
    const buffer = outputCtx.createBuffer(1, float32.length, sampleRate);
    buffer.getChannelData(0).set(float32);

    const src = outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(outputCtx.destination);

    const now = outputCtx.currentTime;
    if (nextPlayTime < now) {
      nextPlayTime = now + 0.02;
    }
    const startAt = nextPlayTime;
    nextPlayTime = startAt + buffer.duration;

    activeSources.add(src);
    emitState('speaking');
    onAudioLevel?.(level, 'leo');

    src.onended = () => {
      activeSources.delete(src);
      if (!isStopped && activeSources.size === 0) {
        onAudioLevel?.(0, 'leo');
        emitState(isMuted ? 'muted' : 'listening');
      }
    };

    src.start(startAt);
  };

  const connectWithModel = (modelIndex) => {
    return new Promise((resolve, reject) => {
      if (isStopped) {
        reject(new Error('SESSION_STOPPED'));
        return;
      }
      const model = GEMINI_LIVE_MODELS[modelIndex];
      if (!model) {
        reject(new Error('LIVE_CONNECT_FAILED'));
        return;
      }

      let settled = false;
      setupDone = false;
      const wsUrl = apiKey
        ? `${GEMINI_LIVE_WS_BASE}?key=${encodeURIComponent(apiKey)}`
        : `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${tokenApiVersion === 'v1beta' ? 'v1beta' : 'v1alpha'}.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(ephemeralToken)}`;
      const socket = new WebSocket(wsUrl);
      ws = socket;

      const connectTimeout = setTimeout(() => {
        if (!settled && !setupDone) {
          settled = true;
          try {
            socket.close();
          } catch {
            // ignore
          }
          reject(new Error('LIVE_SETUP_TIMEOUT'));
        }
      }, 8000);

      socket.onopen = () => {
        if (isStopped) {
          clearTimeout(connectTimeout);
          socket.close();
          return;
        }
        socket.send(
          JSON.stringify(
            buildLiveSetupMessage({
              model,
              childName,
              childAge,
              learningContext,
              personalContext,
              voiceName,
            })
          )
        );
      };

      socket.onmessage = async (event) => {
        if (isStopped) return;
        const msg = await parseLiveWsMessageData(event.data);
        if (!msg || isStopped) return;

        if (msg.setupComplete && !setupDone) {
          setupDone = true;
          clearTimeout(connectTimeout);
          if (!settled) {
            settled = true;
            try {
              await startMicCapture();
              emitState(isMuted ? 'muted' : 'listening');
              // Ask Leo to greet the child playfully like a Lego lion cub friend, weaving in learned words
              socket.send(
                JSON.stringify({
                  realtimeInput: {
                    text: `Greet ${childName} in English ONLY like a giggly, playful Lego lion cub friend (for example starting with "Roar!" or "Hi ${childName}!"). Speak slowly and clearly with a tiny pause before your question. Use 1 or 2 tiny, playful sentences, mention one familiar word or topic from what ${childName} has learned so far (NEVER say "Day X"), and end with 1 easy, fun non-yes/no question!`,
                  },
                })
              );
              resolve();
            } catch (err) {
              reject(err);
            }
          }
          return;
        }

        const content = msg.serverContent;
        if (!content) return;

        if (content.interrupted) {
          clearPlaybackQueue();
          onAudioLevel?.(0, 'leo');
          emitState(isMuted ? 'muted' : 'listening');
        }

        if (content.modelTurn?.parts) {
          for (const part of content.modelTurn.parts) {
            if (part?.inlineData?.data) {
              scheduleAudioChunk(part.inlineData.data, part.inlineData.mimeType);
            }
          }
        }

        if (content.interimInputTranscription?.text) {
          onInputTranscript?.(content.interimInputTranscription.text, false);
        }
        if (content.inputTranscription?.text) {
          onInputTranscript?.(content.inputTranscription.text, true);
        }
        if (content.outputTranscription?.text) {
          onOutputTranscript?.(content.outputTranscription.text);
        }
        if (content.turnComplete) {
          onTurnComplete?.();
        }
      };

      socket.onerror = () => {
        clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          reject(new Error(`LIVE_WS_ERROR_${model}`));
        } else if (!isStopped) {
          onError?.('Live voice connection dropped.');
          stop();
        }
      };

      socket.onclose = (closeEvt) => {
        clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          reject(new Error(`LIVE_WS_CLOSED_${closeEvt?.code || 1006}`));
        } else if (!isStopped) {
          stop();
        }
      };
    });
  };

  const start = async () => {
    if (isStopped) return false;
    if ((!apiKey && !ephemeralToken) || !isGeminiLiveSupported()) {
      throw new Error('LIVE_UNSUPPORTED');
    }

    emitState('connecting');
    const AudioCtx = window.AudioContext || window.webkitAudioContext;

    // Create and unlock AudioContext synchronously inside the user tap gesture (critical for iPad Safari)
    try {
      inputCtx = new AudioCtx();
      outputCtx = new AudioCtx({ sampleRate: 24000 });
      outputCtx.resume().catch(() => {});
    } catch {
      cleanupAudioNodes();
      throw new Error('AUDIO_CTX_UNAVAILABLE');
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
    } catch (err) {
      cleanupAudioNodes();
      const errName = err?.name || '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        throw new Error('MIC_PERMISSION_DENIED');
      }
      throw new Error('MIC_UNAVAILABLE');
    }

    if (isStopped) {
      cleanupAudioNodes();
      return false;
    }

    await outputCtx.resume().catch(() => {});

    let lastErr = null;
    for (let i = 0; i < GEMINI_LIVE_MODELS.length; i += 1) {
      if (isStopped) return false;
      try {
        await connectWithModel(i);
        return true;
      } catch (err) {
        lastErr = err;
        if (ws) {
          try {
            ws.onopen = null;
            ws.onmessage = null;
            ws.onerror = null;
            ws.onclose = null;
            ws.close();
          } catch {
            // ignore
          }
          ws = null;
        }
      }
    }

    cleanupAudioNodes();
    throw lastErr || new Error('LIVE_CONNECT_FAILED');
  };

  const setMuted = (muted) => {
    const next = Boolean(muted);
    if (next === isMuted || isStopped) return;
    isMuted = next;
    if (isMuted && setupDone && ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
      } catch {
        // ignore
      }
    }
    if (activeSources.size === 0) {
      emitState(isMuted ? 'muted' : 'listening');
    }
  };

  return {
    start,
    stop,
    setMuted,
    interrupt: () => {
      clearPlaybackQueue();
      onAudioLevel?.(0, 'leo');
      if (!isStopped) emitState(isMuted ? 'muted' : 'listening');
    },
    getMuted: () => isMuted,
  };
}
