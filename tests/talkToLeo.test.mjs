import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createSpeechListener } from '../src/utils/speechRecognition.js';
import { chatWithLeoGemini, getOfflineLeoResponse } from '../src/utils/gemini.js';
import {
  GEMINI_LIVE_MODELS,
  buildLeoLiveSystemPrompt,
  buildLiveSetupMessage,
  fetchGeminiLiveToken,
  downsampleAndEncodePcm16,
  decodePcm16Base64ToFloat32,
  parseSampleRateFromMime,
  parseLiveWsMessageData,
} from '../src/utils/geminiLive.js';

function withMockedGlobals(overrides, fn) {
  const saved = new Map();
  for (const key of Object.keys(overrides)) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      value: overrides[key],
      configurable: true,
      writable: true,
    });
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const [key, desc] of saved.entries()) {
        if (desc) Object.defineProperty(globalThis, key, desc);
        else delete globalThis[key];
      }
    });
}

test('createSpeechListener: abort() suppresses aborted errors and buffered interim emission while stop() still emits once', async () => {
  let instance = null;
  class MockSpeechRecognition {
    constructor() {
      instance = this;
    }
    start() {
      this.onstart?.();
    }
    stop() {
      this.onend?.();
    }
    abort() {
      this.onerror?.({ error: 'aborted' });
      this.onend?.();
    }
  }

  await withMockedGlobals({ window: { SpeechRecognition: MockSpeechRecognition } }, async () => {
    const events = [];
    const listener = createSpeechListener({
      onInterim: (t) => events.push(`interim:${t}`),
      onFinal: (t) => events.push(`final:${t}`),
      onError: (_m, code) => events.push(`error:${code}`),
      onEnd: () => events.push('end'),
    });

    listener.start();
    instance.onresult({
      resultIndex: 0,
      results: [{ 0: { transcript: 'half spoken' }, isFinal: false }],
    });
    listener.abort();

    assert.deepEqual(events, ['interim:half spoken']);

    const events2 = [];
    const listener2 = createSpeechListener({
      onInterim: (t) => events2.push(`interim:${t}`),
      onFinal: (t) => events2.push(`final:${t}`),
      onError: (_m, code) => events2.push(`error:${code}`),
      onEnd: () => events2.push('end'),
    });
    listener2.start();
    instance.onresult({
      resultIndex: 0,
      results: [{ 0: { transcript: 'i like blue' }, isFinal: false }],
    });
    listener2.stop();
    assert.deepEqual(events2, ['interim:i like blue', 'final:i like blue', 'end']);
  });
});

test('gemini.js: uses thinkingLevel minimal on Gemini 3.x, falls back on 429, retries 400 without thinkingConfig, and sets fallbackReason on total failure', async () => {
  const calls = [];
  await withMockedGlobals(
    {
      fetch: async (url, opts) => {
        const body = JSON.parse(opts.body);
        calls.push({ url: String(url), body });
        if (String(url).includes('gemini-3.6-flash')) {
          return { ok: false, status: 429 };
        }
        return {
          ok: true,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: '{"replyEn":"Blue is awesome! What animal do you like?","replyDe":"Blau ist toll!","replyTr":"Mavi harika!","hints":["I like dogs! 🐶","I like cats! 🐱"]}',
                    },
                  ],
                },
              },
            ],
          }),
        };
      },
    },
    async () => {
      const res = await chatWithLeoGemini({
        apiKey: 'AIzaSyValidKeyForTest_1234567890',
        message: 'I like blue!',
        missionId: 'free',
        stepIndex: 0,
      });

      assert.equal(res.source, 'gemini');
      assert.equal(res.fallbackReason, undefined);
      assert.equal(calls.length, 2);
      assert.ok(calls[0].url.includes('gemini-3.6-flash'));
      assert.deepEqual(calls[0].body.generationConfig.thinkingConfig, { thinkingLevel: 'minimal' });
      assert.equal('thinkingBudget' in calls[0].body.generationConfig.thinkingConfig, false);
      assert.ok(calls[1].url.includes('gemini-3.5-flash-lite'));
      assert.deepEqual(calls[1].body.generationConfig.thinkingConfig, { thinkingLevel: 'minimal' });
    }
  );

  const retryCalls = [];
  await withMockedGlobals(
    {
      fetch: async (url, opts) => {
        const body = JSON.parse(opts.body);
        retryCalls.push({ url: String(url), body });
        if (retryCalls.length === 1) {
          return { ok: false, status: 400 };
        }
        return {
          ok: true,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: '{"replyEn":"Great! What is next?","replyDe":"Super!","replyTr":"Harika!","hints":["Go! 🚀","Yes! 👍"]}',
                    },
                  ],
                },
              },
            ],
          }),
        };
      },
    },
    async () => {
      const res = await chatWithLeoGemini({
        apiKey: 'AIzaSyValidKeyForTest_1234567890',
        message: 'Hello!',
      });
      assert.equal(res.source, 'gemini');
      assert.equal(retryCalls.length, 2);
      assert.ok(retryCalls[1].url.includes('gemini-3.6-flash'));
      assert.equal('thinkingConfig' in retryCalls[1].body.generationConfig, false);
    }
  );

  await withMockedGlobals(
    {
      fetch: async () => ({ ok: false, status: 503 }),
    },
    async () => {
      const res = await chatWithLeoGemini({
        apiKey: 'AIzaSyValidKeyForTest_1234567890',
        message: 'Hello!',
      });
      assert.equal(res.source, 'offline');
      assert.equal(res.fallbackReason, 'HTTP_503');
    }
  );
});

test('getOfflineLeoResponse: advances past color starter in free mode and continues naturally after step 3 in roleplay missions', () => {
  const colorAnswerReply = getOfflineLeoResponse('My favorite color is red!', 'Deniz', 'free', 0);
  assert.equal(colorAnswerReply.replyEn.toLowerCase().includes('what is your favorite color'), false);
  assert.ok(colorAnswerReply.replyEn.includes('animal'));

  const blueReply = getOfflineLeoResponse('I like blue!', 'Deniz', 'free', 0);
  assert.equal(blueReply.replyEn.toLowerCase().includes('what is your favorite color'), false);

  const askLeoColor = getOfflineLeoResponse('What is your favorite color?', 'Deniz', 'free', 0);
  assert.ok(askLeoColor.replyEn.toLowerCase().includes('bright red'));

  const pizzaStep2 = getOfflineLeoResponse('Water, please!', 'Deniz', 'pizza', 2);
  const pizzaStep3 = getOfflineLeoResponse('Thank you!', 'Deniz', 'pizza', 3);
  assert.notEqual(pizzaStep3.replyEn, pizzaStep2.replyEn);
});

test('geminiLive.js: builds valid BidiGenerateContentSetup and encodes/decodes PCM16 + WS frames cleanly', async () => {
  assert.equal(GEMINI_LIVE_MODELS[0], 'gemini-3.8-live');
  const prompt = buildLeoLiveSystemPrompt({ childName: 'Deniz', childAge: 7, personalContext: 'Loves Lego rockets' });
  assert.ok(prompt.includes('Deniz'));
  assert.ok(prompt.includes('Loves Lego rockets'));
  assert.ok(prompt.includes('ENGLISH ONLY'), 'Must enforce strict English-only output');
  assert.ok(prompt.includes('NEVER speak Turkish, German'), 'Must forbid switching to Turkish or German');
  assert.ok(prompt.includes('AVOID YES/NO QUESTIONS'), 'Must avoid Yes/No questions');
  assert.ok(prompt.includes('Pick one!'), 'Must re-ask with simple clues when child says Yes to everything');
  assert.ok(prompt.includes('Can you say yellow?'), 'Must warmly repeat the correct English answer on wrong answers');

  const setupMsg = buildLiveSetupMessage({ childName: 'Deniz', voiceName: 'Puck' });
  assert.equal(setupMsg.setup.model, 'models/gemini-3.8-live');
  assert.deepEqual(setupMsg.setup.generationConfig.responseModalities, ['AUDIO']);
  assert.equal(setupMsg.setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, 'Puck');
  assert.ok('inputAudioTranscription' in setupMsg.setup);
  assert.ok('outputAudioTranscription' in setupMsg.setup);

  // 48kHz -> 16kHz downsampling & PCM16 round-trip
  const input = new Float32Array(480);
  for (let i = 0; i < input.length; i += 1) {
    input[i] = Math.sin((i / 480) * Math.PI * 4) * 0.5;
  }
  const encoded = downsampleAndEncodePcm16(input, 48000, 16000);
  assert.equal(encoded.pcm16.length, 160);
  assert.ok(encoded.base64.length > 20);
  assert.ok(encoded.level > 0 && encoded.level <= 1);

  const decoded = decodePcm16Base64ToFloat32(encoded.base64);
  assert.equal(decoded.float32.length, 160);
  assert.ok(decoded.level > 0 && decoded.level <= 1);

  assert.equal(parseSampleRateFromMime('audio/pcm;rate=24000'), 24000);
  assert.equal(parseSampleRateFromMime('audio/pcm;rate=16000'), 16000);
  assert.equal(parseSampleRateFromMime('audio/pcm', 24000), 24000);

  // WS message parsing across string, Uint8Array, and Blob
  assert.deepEqual(await parseLiveWsMessageData('{"setupComplete":{}}'), { setupComplete: {} });
  const bytes = new TextEncoder().encode('{"serverContent":{"turnComplete":true}}');
  assert.deepEqual(await parseLiveWsMessageData(bytes), { serverContent: { turnComplete: true } });
  const blob = new Blob(['{"serverContent":{"interrupted":true}}'], { type: 'application/json' });
  assert.deepEqual(await parseLiveWsMessageData(blob), { serverContent: { interrupted: true } });
  assert.equal(await parseLiveWsMessageData('not-json'), null);
});

test('WalkieTalkieModal.jsx: pure Gemini Live voice UI with no bottom option chips or text input', () => {
  const code = fs.readFileSync('src/components/WalkieTalkieModal.jsx', 'utf8');
  assert.ok(code.includes('createGeminiLiveSession'), 'Must integrate real-time Gemini Live voice session');
  assert.ok(code.includes('hasSentVoiceTurnRef'), 'Must guard against double voice sends in voice-loop fallback');
  assert.ok(code.includes('requestSeqRef'), 'Must guard against stale async replies');
  assert.ok(code.includes('stopSpeech()'), 'Must stop speech before listening or closing');
  assert.ok(code.includes('unlockAudio()'), 'Must unlock audio during user gesture');
  assert.equal(code.includes('latestLeoHints'), false, 'Must not render bottom option hint chips');
  assert.equal(code.includes('Or type to Leo'), false, 'Must not render text input box');
  assert.equal(code.includes('<input'), false, 'Must be voice-only without text input');
});

test('geminiLive.js: preserves long learningContext (>1000 chars) separately from personalContext and enforces playful question continuity', () => {
  const longVocab = Array.from({ length: 120 }, (_, i) => `word${i}`).join(', ');
  const learningContext = [
    'Student progress: Deniz is on Day 20 of 36 ("My Family").',
    'Topics Deniz already completed: Hello & Feelings, Rainbow Colors.',
    `Unlocked cumulative vocabulary (Days 1-20): ${longVocab}.`,
    'Words Deniz needs extra practice on: butterfly, elephant.',
    'TAIL_MARKER_PRESERVED',
  ].join('\n');
  assert.ok(learningContext.length > 1000, 'Test fixture learningContext must exceed 1000 chars');

  const prompt = buildLeoLiveSystemPrompt({
    childName: 'Deniz',
    childAge: 7,
    learningContext,
    personalContext: 'Loves Lego rockets',
  });
  assert.ok(prompt.includes('What Deniz has learned so far:'));
  assert.ok(prompt.includes('TAIL_MARKER_PRESERVED'), 'Must NOT truncate learningContext at 400 chars');
  assert.ok(prompt.includes('butterfly, elephant'));
  assert.ok(prompt.includes('Parent notes about Deniz: Loves Lego rockets'));
  assert.ok(prompt.includes('PLAYFUL, CHILDISH LION-CUB FRIEND ENERGY'));
  assert.ok(prompt.includes('ALWAYS END WITH ONE EASY, FUN QUESTION'));
  assert.ok(prompt.includes('KEEP CONTINUITY'));

  const setupMsg = buildLiveSetupMessage({
    childName: 'Deniz',
    learningContext,
    personalContext: 'Loves Lego rockets',
    voiceName: 'Puck',
  });
  const sysText = setupMsg.setup.systemInstruction.parts[0].text;
  assert.ok(sysText.includes('TAIL_MARKER_PRESERVED'));
  assert.ok(sysText.includes('Loves Lego rockets'));
});

test('geminiLive.js: includes fallback live models and fetchGeminiLiveToken parses valid token or returns null', async () => {
  assert.equal(GEMINI_LIVE_MODELS[0], 'gemini-3.8-live');
  assert.ok(GEMINI_LIVE_MODELS.includes('gemini-live-1'));
  assert.ok(GEMINI_LIVE_MODELS.includes('gemini-4-live'));

  await withMockedGlobals(
    {
      fetch: async () => ({
        ok: true,
        json: async () => ({ token: 'auth_tokens/mock_ephemeral_123', apiVersion: 'v1beta' }),
      }),
    },
    async () => {
      const res = await fetchGeminiLiveToken();
      assert.deepEqual(res, { token: 'auth_tokens/mock_ephemeral_123', apiVersion: 'v1beta' });
    }
  );

  await withMockedGlobals(
    {
      fetch: async () => ({ ok: false, status: 503, json: async () => ({ error: 'not configured' }) }),
    },
    async () => {
      const res = await fetchGeminiLiveToken();
      assert.equal(res, null);
    }
  );
});
