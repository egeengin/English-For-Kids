import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { evaluateKidPronunciation, matchSpokenOption } from '../src/utils/speechRecognition.js';
import { chatWithLeoGemini } from '../src/utils/gemini.js';
import {
  recordMissedWord,
  recordMasteredWord,
  getReviewWords,
  getDueReviewCount,
  addWordToReview,
  clearReviewTracker,
} from '../src/utils/reviewTracker.js';
import { speakEnglish } from '../src/utils/speech.js';
import { preloadSpeechManifest, resetManifestCacheForTesting } from '../src/utils/azureSpeechManifest.js';
import { exportStateSnapshot, validateImportedState, INITIAL_STATE } from '../src/utils/storage.js';

test('DailySingLearn: showHelper is properly destructured and used without ReferenceError', () => {
  const code = fs.readFileSync('src/components/DailySingLearn.jsx', 'utf8');
  assert.equal(code.includes('showHelper: _showHelper'), false, 'Must not alias showHelper away');
  assert.ok(code.includes('showHelper = false'), 'Must destructure showHelper prop');
  assert.ok(code.includes('showHelper && line.tr'), 'Uses showHelper on chantLines');
});

test('speech.js: Slow Mode rate is applied to local audio playbackRate', async () => {
  const savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const savedAudio = Object.getOwnPropertyDescriptor(globalThis, 'Audio');
  const savedFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
  const savedNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  const createdPlayers = [];
  class MockAudio {
    constructor() {
      this.playbackRate = 1.0;
      this.volume = 1.0;
      this.paused = true;
      this.duration = 1.2;
      this.src = '';
      createdPlayers.push(this);
    }
    setAttribute() {}
    play() {
      this.onplaying?.();
      this.onended?.();
      return Promise.resolve();
    }
    pause() {}
  }

  try {
    Object.defineProperty(globalThis, 'Audio', { value: MockAudio, configurable: true, writable: true });
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true, writable: true });
    Object.defineProperty(globalThis, 'window', {
      value: {
        location: { protocol: 'https:' },
        addEventListener() {},
        removeEventListener() {},
      },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'fetch', {
      value: async (url) => {
        if (String(url).includes('manifest.json')) {
          return { ok: true, json: async () => ({ 'en:hello': 'audio/gemini/en/hello' }) };
        }
        return { ok: false, status: 404 };
      },
      configurable: true,
      writable: true,
    });

    resetManifestCacheForTesting();
    await preloadSpeechManifest();

    let startedMeta = null;
    speakEnglish('Hello', undefined, {
      rate: 0.78,
      onStart: (meta) => {
        startedMeta = meta;
      },
    });
    await new Promise((r) => setTimeout(r, 30));

    assert.ok(createdPlayers.some((p) => Math.abs(p.playbackRate - 0.78) < 0.01), 'playbackRate must reflect custom slow rate');
    assert.ok(startedMeta && startedMeta.duration === 1.2, 'onStart must receive clip duration metadata');
  } finally {
    if (savedWindow) Object.defineProperty(globalThis, 'window', savedWindow);
    else delete globalThis.window;
    if (savedAudio) Object.defineProperty(globalThis, 'Audio', savedAudio);
    else delete globalThis.Audio;
    if (savedFetch) Object.defineProperty(globalThis, 'fetch', savedFetch);
    else delete globalThis.fetch;
    if (savedNav) Object.defineProperty(globalThis, 'navigator', savedNav);
    else delete globalThis.navigator;
  }
});

test('speechRecognition: Native TR/DE words trigger warm English bridge while English phonetics pass', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  try {
    for (const [nativeInput, targetWord, expectedLang] of [
      ['köpek', 'Dog', 'tr'],
      ['hund', 'Dog', 'de'],
      ['kırmızı', 'Red', 'tr'],
      ['rot', 'Red', 'de'],
    ]) {
      const res = await evaluateKidPronunciation({
        targetPhrase: targetWord,
        transcript: nativeInput,
      });
      assert.equal(res.isAccepted, false, `${nativeInput} must not pass as English`);
      assert.equal(res.isNativeLanguage, true, `${nativeInput} must flag isNativeLanguage`);
      assert.equal(res.detectedLanguage, expectedLang);
    }

    const phoneticOk = await evaluateKidPronunciation({
      targetPhrase: 'My name is Deniz',
      transcript: 'mein nem ist denis',
    });
    assert.equal(phoneticOk.isAccepted, true);

    assert.equal(matchSpokenOption('ret', [{ textEn: 'Red' }, { textEn: 'Blue' }])?.textEn, 'Red');
    assert.equal(matchSpokenOption('kırmızı', [{ textEn: 'Red' }, { textEn: 'Blue' }]), null);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('gemini.js: chatWithLeoGemini forwards multi-turn history and recasting guidance', async () => {
  const origFetch = globalThis.fetch;
  let capturedBody = null;
  globalThis.fetch = async (_url, opts) => {
    capturedBody = JSON.parse(opts.body);
    return {
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: '{"replyEn":"Cool, you went to the park! What did you play?","replyDe":"Cool!","replyTr":"Harika!","hints":["I played soccer! ⚽","I saw a dog! 🐶"]}',
            }],
          },
        }],
      }),
    };
  };
  try {
    const res = await chatWithLeoGemini({
      apiKey: 'AIzaSyFakeTestKeyWithLengthMoreThan20',
      message: 'I goed to park',
      childName: 'Deniz',
      missionId: 'free',
      stepIndex: 1,
      history: [
        { sender: 'leo', en: 'What is your favorite color?' },
        { sender: 'child', en: 'I like blue!' },
      ],
      personalContext: 'Loves building Lego rockets',
    });
    assert.equal(res.source, 'gemini');
    const promptSent = capturedBody.contents[0].parts[0].text;
    assert.ok(promptSent.includes('I like blue!'), 'Must include recent conversation history');
    assert.ok(promptSent.includes('Natural Recasting'), 'Must include natural recasting guidance');
    assert.ok(promptSent.includes('Loves building Lego rockets'), 'Must include local personalContext');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('reviewTracker: customWords merge, addWordToReview, getDueReviewCount, and clearReviewTracker', () => {
  const store = {};
  const mem = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  const savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { value: { localStorage: mem }, configurable: true, writable: true });

  try {
    clearReviewTracker();
    assert.equal(getDueReviewCount(), 0);

    recordMasteredWord('Cat', '🐱', 'Kedi');
    const wordsWithCustom = getReviewWords(5, [{ id: 'c1', word: 'Submarine', translation: 'Denizaltı' }]);
    assert.ok(wordsWithCustom.some((w) => w.word === 'Submarine' && w.isCustom));

    addWordToReview('Submarine', '🚤', 'Denizaltı');
    assert.equal(getDueReviewCount(), 1);
    assert.equal(getReviewWords(5)[0].word, 'Submarine');

    recordMissedWord('Owl', '🦉', 'Baykuş');
    assert.equal(getDueReviewCount(), 2);

    clearReviewTracker();
    assert.equal(getDueReviewCount(), 0);
  } finally {
    if (savedWindow) Object.defineProperty(globalThis, 'window', savedWindow);
    else delete globalThis.window;
  }
});

test('ArcadeHub exposes core games and sw.js self-cleans caches', () => {
  const arcade = fs.readFileSync('src/components/ArcadeHub.jsx', 'utf8');
  for (const id of ['phonics', 'sound_pairs', 'quick_speak', 'silly_sentences', 'questions']) {
    assert.ok(arcade.includes(`'${id}'`), `ArcadeHub must expose ${id}`);
  }

  const sw = fs.readFileSync('public/sw.js', 'utf8');
  assert.ok(sw.includes('caches.delete'), 'Service worker must delete old caches');
  assert.ok(sw.includes('unregister'), 'Service worker must unregister itself');
});

test('Storage export/import snapshot round-trips cleanly and strips geminiApiKey', () => {
  const json = exportStateSnapshot({ ...INITIAL_STATE, stars: 88, geminiApiKey: 'secret-key-1234567890' });
  assert.equal(json.includes('secret-key-1234567890'), false, 'Exported backup must not leak API key');
  const restored = validateImportedState(json);
  assert.equal(restored.stars, 88);
  assert.equal(validateImportedState('{"unrelated":true}'), null);
});
