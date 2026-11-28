import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createSpeechListener } from '../src/utils/speechRecognition.js';
import { chatWithLeoGemini, getOfflineLeoResponse } from '../src/utils/gemini.js';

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

    // Fresh session with normal stop() should still emit final once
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

  // HTTP 400 with thinkingConfig retries same model without thinkingConfig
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

  // All models fail -> returns offline fallback with fallbackReason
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

test('WalkieTalkieModal.jsx: enforces single-send voice guard, stale-request guard, audio/mic lifecycle, and 1.0 playback rate', () => {
  const code = fs.readFileSync('src/components/WalkieTalkieModal.jsx', 'utf8');
  assert.ok(code.includes('hasSentVoiceTurnRef'), 'Must guard against double voice sends');
  assert.ok(code.includes('requestSeqRef'), 'Must guard against stale async Gemini replies');
  assert.ok(code.includes('stopSpeech()'), 'Must stop speech before listening or closing');
  assert.ok(code.includes('unlockAudio()'), 'Must unlock audio during user gesture');
  assert.ok(code.includes('disabled={isLoading}'), 'Must disable mic button while Leo is answering');
  assert.ok(code.includes('handleSpeakReply(msg.en, 1.0)'), 'Normal listen button should use 1.0 rate');
});
