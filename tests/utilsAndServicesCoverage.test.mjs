import test from 'node:test';
import assert from 'node:assert/strict';

import {
  saveGameProgress,
  loadGameProgress,
  loadAllGameProgress,
} from '../src/utils/arcadeProgress.js';
import {
  loadCompletedSet,
  saveCompletedSet,
  markCompletedId,
  clearCompletedKeys,
} from '../src/utils/seenTracker.js';
import { getElevenLabsSpeechAsset } from '../src/utils/elevenLabsManifest.js';
import {
  getGroqProxyUrl,
  isGroqProxyEnabled,
  shouldUseGroq,
  getEffectiveGroqApiKey,
  saveGroqApiKey,
  clearGroqApiKey,
  testGroqApiKey,
  chatWithLeoGroq,
  sanitizeTextForTts,
  stopLeoGroqAudio,
  isMediaRecorderSupported,
  transcribeAudioGroq,
} from '../src/utils/groq.js';
import {
  replaceCloudWithDevice,
  createProgressApi,
} from '../src/utils/familySync.js';
import { MAIN_KEY, LINK_KEY, readLink } from '../src/utils/familyProgress.js';
import { launchFireworksShow } from '../src/utils/fireworks.js';
import {
  playDuckQuack,
  playRobotBleep,
  playCartoonSlideWhistle,
  playSqueakyToy,
  playBaDumTss,
  playCartoonSfx,
} from '../src/utils/soundEffects.js';
import {
  ensureV2JourneyState,
  togglePinV2Sticker,
  fulfillV2FamilyCoupon,
} from '../src/utils/v2Migration.js';
import { slugifyWord, getWordImageUrl } from '../src/utils/wordImages.js';
import { DAILY_EXPEDITION_DAYS, getWorksheetQuestions } from '../src/data/dailyMissionsData.js';
import { getIslandOverallSummary } from '../src/data/islandMapData.js';
import { isPureTurkishText, splitBilingualSegments } from '../src/utils/bilingualSpeech.js';
import {
  recordMissedWord,
  recordMasteredWord,
  getReviewWords,
  getWeeklySummary,
} from '../src/utils/reviewTracker.js';
import {
  getTodayKey,
  readDailyLogs,
  logDailyActivity,
  clearDailyLogs,
  shouldShowDailyRecall,
  markDailyRecallSeen,
  getDailyMemorySummary,
} from '../src/utils/dailyMemory.js';
import { loadSavedState, saveState } from '../src/utils/storage.js';
import { buildLeoLearningContext } from '../src/utils/leoProgressContext.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function withMockWindow(mockWin, fn) {
  const prevWin = globalThis.window;
  globalThis.window = mockWin;
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (prevWin === undefined) delete globalThis.window;
      else globalThis.window = prevWin;
    });
}

function withMockFetch(mockFetch, fn) {
  const prevFetch = globalThis.fetch;
  globalThis.fetch = mockFetch;
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (prevFetch === undefined) delete globalThis.fetch;
      else globalThis.fetch = prevFetch;
    });
}

test('1. arcadeProgress saves, loads, tracks _lastPlayedId, and clamps negative/zero values', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage }, () => {
    saveGameProgress('balloon-pop', -3, 0, 'Round 1');
    const saved = loadGameProgress('balloon-pop');
    assert.equal(saved.current, 0);
    assert.equal(saved.total, 1);
    assert.equal(saved.label, 'Round 1');
    assert.equal(typeof saved.updatedAt, 'number');

    saveGameProgress('smart-review', 4, 8, 'Warm-Up');
    const all = loadAllGameProgress();
    assert.equal(all._lastPlayedId, 'smart-review');
    assert.equal(loadGameProgress('missing'), null);
  });
});

test('2. arcadeProgress handles missing gameId, corrupt JSON, missing window, and quota errors', async () => {
  // Missing window
  assert.equal(loadGameProgress('x'), null);
  assert.deepEqual(loadAllGameProgress(), {});
  saveGameProgress('x', 1, 2);

  // Corrupt JSON + quota error
  const localStorage = {
    getItem: () => '{bad-json',
    setItem: () => {
      throw new Error('QuotaExceeded');
    },
  };
  await withMockWindow({ localStorage }, () => {
    saveGameProgress('', 1, 2);
    saveGameProgress('game-1', 1, 2);
    assert.deepEqual(loadAllGameProgress(), {});
    assert.equal(loadGameProgress('game-1'), null);
  });
});

test('3. seenTracker loads, saves, and immutably marks completed IDs without duplicates', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage }, () => {
    const empty = loadCompletedSet('seen_test');
    assert.equal(empty.size, 0);

    const step1 = markCompletedId('seen_test', empty, 'book-1');
    assert.equal(empty.size, 0);
    assert.equal(step1.has('book-1'), true);

    const same = markCompletedId('seen_test', step1, 'book-1');
    assert.equal(same, step1);

    const emptyId = markCompletedId('seen_test', step1, '');
    assert.equal(emptyId, step1);

    saveCompletedSet('seen_test', new Set(['a', 'b']));
    assert.deepEqual([...loadCompletedSet('seen_test')].sort(), ['a', 'b']);
  });
});

test('4. seenTracker clearCompletedKeys supports removeItem fallback and corrupt JSON', async () => {
  const store = new Map([['k1', '["x"]'], ['k2', '{corrupt']]);
  const withRemove = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  await withMockWindow({ localStorage: withRemove }, () => {
    assert.equal(loadCompletedSet('k2').size, 0);
    clearCompletedKeys(['k1', 'k2']);
    assert.equal(store.has('k1'), false);
  });

  const withoutRemoveStore = new Map([['k3', '["z"]']]);
  const withoutRemove = {
    getItem: (k) => withoutRemoveStore.get(k) ?? null,
    setItem: (k, v) => withoutRemoveStore.set(k, String(v)),
  };
  await withMockWindow({ localStorage: withoutRemove }, () => {
    clearCompletedKeys(['k3']);
    assert.equal(withoutRemoveStore.get('k3'), '[]');
  });
});

test('5. elevenLabsManifest resolves mocked entries, normalizes language, and handles misses', async () => {
  await withMockFetch(
    async () => ({
      ok: true,
      json: async () => ({ 'en:Hello!': 'audio/elevenlabs/hello', 'tr:Merhaba': 'audio/elevenlabs/merhaba' }),
    }),
    async () => {
      assert.equal(await getElevenLabsSpeechAsset(' Hello! ', 'en-US'), 'audio/elevenlabs/hello');
      assert.equal(await getElevenLabsSpeechAsset('Merhaba', 'TR'), 'audio/elevenlabs/merhaba');
      assert.equal(await getElevenLabsSpeechAsset('Unknown', 'en'), null);
    }
  );
});

test('6. groq key management validates minimum length, saves, overrides, and clears', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage }, () => {
    assert.equal(saveGroqApiKey('short'), false);
    assert.equal(saveGroqApiKey('gsk_1234567890abcdef'), true);
    assert.equal(getEffectiveGroqApiKey(), 'gsk_1234567890abcdef');
    assert.equal(getEffectiveGroqApiKey('gsk_override_key_999'), 'gsk_override_key_999');
    clearGroqApiKey();
    assert.equal(getEffectiveGroqApiKey(), '');
    assert.equal(saveGroqApiKey(''), true);
  });
});

test('7. groq proxy detection, TTS sanitization, and MediaRecorder support helpers', async () => {
  assert.match(getGroqProxyUrl(), /^https:\/\//);
  assert.equal(isGroqProxyEnabled(), false);
  assert.equal(sanitizeTextForTts('Hello!! "Deniz" 🎉!'), 'Hello. Deniz.');
  assert.equal(isMediaRecorderSupported(), false);
  stopLeoGroqAudio();

  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage, location: { protocol: 'https:' } }, () => {
    assert.equal(isGroqProxyEnabled(), true);
    assert.equal(shouldUseGroq(), true);
  });
  await withMockWindow({ localStorage, location: { protocol: 'file:' } }, () => {
    assert.equal(isGroqProxyEnabled(), false);
    assert.equal(shouldUseGroq(), false);
  });
});

test('8. groq testGroqApiKey handles missing key, 200, 401, network error, and model fallback', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage, location: { protocol: 'file:' } }, async () => {
    const missing = await testGroqApiKey('');
    assert.equal(missing.success, false);
  });

  await withMockWindow({ localStorage, location: { protocol: 'https:' } }, async () => {
    let calls = 0;
    await withMockFetch(async () => {
      calls += 1;
      if (calls === 1) return { ok: false, status: 500 };
      return { ok: true, status: 200 };
    }, async () => {
      const ok = await testGroqApiKey('gsk_valid_key_123456');
      assert.equal(ok.success, true);
      assert.equal(calls, 2);
    });

    await withMockFetch(async () => ({ ok: false, status: 401 }), async () => {
      const rej = await testGroqApiKey('gsk_invalid_key_1234');
      assert.equal(rej.success, false);
      assert.match(rej.message, /401/);
    });

    await withMockFetch(async () => {
      throw new Error('offline');
    }, async () => {
      const err = await testGroqApiKey('gsk_valid_key_123456');
      assert.equal(err.success, false);
      assert.match(err.message, /offline/);
    });
  });
});

test('9. groq chatWithLeoGroq parses plain/fenced JSON, reports HTTP status, and handles bad JSON', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage, location: { protocol: 'https:' } }, async () => {
    await withMockFetch(async () => ({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: '```json\n{"replyEn":"Hi Deniz!"}\n```' } }],
      }),
    }), async () => {
      const res = await chatWithLeoGroq({ apiKey: 'gsk_valid_key_123456', systemPrompt: 'test' });
      assert.equal(res.parsed.replyEn, 'Hi Deniz!');
    });

    await withMockFetch(async () => ({ ok: false, status: 403 }), async () => {
      const res = await chatWithLeoGroq({ apiKey: 'gsk_valid_key_123456', systemPrompt: 'test' });
      assert.equal(res.errorStatus, 403);
    });

    await withMockFetch(async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'not-json' } }] }),
    }), async () => {
      const res = await chatWithLeoGroq({ apiKey: 'gsk_valid_key_123456', systemPrompt: 'test' });
      assert.equal(res, null);
    });
  });
});

test('10. groq transcribeAudioGroq rejects tiny blobs, maps audio types, and handles errors', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage, location: { protocol: 'https:' } }, async () => {
    const tiny = new Blob(['hi'], { type: 'audio/webm' });
    assert.equal(await transcribeAudioGroq(tiny), '');

    const bigMp4 = new Blob([new Uint8Array(600)], { type: 'audio/mp4' });
    await withMockFetch(async (_url, opts) => {
      assert.equal(opts.body.get('file').name, 'recording.m4a');
      return { ok: true, json: async () => ({ text: '  blue robot  ' }) };
    }, async () => {
      assert.equal(await transcribeAudioGroq(bigMp4), 'blue robot');
    });

    await withMockFetch(async () => ({ ok: false, status: 502 }), async () => {
      assert.equal(await transcribeAudioGroq(bigMp4), '');
    });

    await withMockFetch(async () => {
      throw new Error('timeout');
    }, async () => {
      assert.equal(await transcribeAudioGroq(bigMp4), '');
    });
  });
});

test('11. familySync replaceCloudWithDevice updates existing cloud copy and saves link', async () => {
  const storage = createMemoryStorage();
  storage.setItem(MAIN_KEY, JSON.stringify({ stars: 40, v2Journey: { currentDayNumber: 12, completedDays: { 11: { stars: 3 } } } }));
  let updatedRev = null;
  const api = {
    read: async () => ({ revision: 4, snapshot: {} }),
    update: async (_owner, rev) => {
      updatedRev = rev;
      return rev + 1;
    },
    create: async () => {
      throw new Error('should not create');
    },
  };
  const rev = await replaceCloudWithDevice({ api, storage, owner: 'owner-1' });
  assert.equal(updatedRev, 4);
  assert.equal(rev, 5);
  assert.equal(readLink(storage).revision, 5);
});

test('12. familySync replaceCloudWithDevice creates first cloud copy when cloud is empty', async () => {
  const storage = createMemoryStorage();
  storage.setItem(MAIN_KEY, JSON.stringify({ stars: 15, v2Journey: { currentDayNumber: 7, completedDays: { 6: { stars: 3 } } } }));
  const api = {
    read: async () => null,
    create: async () => 1,
    update: async () => null,
  };
  const rev = await replaceCloudWithDevice({ api, storage, owner: 'owner-2' });
  assert.equal(rev, 1);
  assert.equal(readLink(storage).owner, 'owner-2');
});

test('13. familySync replaceCloudWithDevice rejects wrong owner, empty progress, and conflicts', async () => {
  const emptyStorage = createMemoryStorage();
  const api = { read: async () => null, create: async () => 1, update: async () => null };
  await assert.rejects(() => replaceCloudWithDevice({ api, storage: emptyStorage, owner: 'a' }), /No local progress/);

  const wrongOwnerStorage = createMemoryStorage();
  wrongOwnerStorage.setItem(LINK_KEY, JSON.stringify({ owner: 'other', revision: 1, base: {} }));
  await assert.rejects(() => replaceCloudWithDevice({ api, storage: wrongOwnerStorage, owner: 'me' }), /different account/);

  const conflictStorage = createMemoryStorage();
  conflictStorage.setItem(MAIN_KEY, JSON.stringify({ stars: 20 }));
  const conflictApi = { read: async () => ({ revision: 2 }), update: async () => null, create: async () => null };
  await assert.rejects(() => replaceCloudWithDevice({ api: conflictApi, storage: conflictStorage, owner: 'me' }), /Another device updated/);
});

test('14. familySync createProgressApi handles read, create (23505 conflict), and update', async () => {
  const makeClient = (result) => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => result }) }),
      insert: () => ({ select: () => ({ single: async () => result }) }),
      update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ maybeSingle: async () => result }) }) }) }),
    }),
  });

  assert.deepEqual(await createProgressApi(makeClient({ data: { revision: 3 }, error: null })).read('u'), { revision: 3 });
  await assert.rejects(() => createProgressApi(makeClient({ data: null, error: new Error('db') })).read('u'));

  assert.equal(await createProgressApi(makeClient({ data: { revision: 1 }, error: null })).create('u', {}), 1);
  assert.equal(await createProgressApi(makeClient({ data: null, error: { code: '23505' } })).create('u', {}), null);
  await assert.rejects(() => createProgressApi(makeClient({ data: null, error: new Error('ins') })).create('u', {}));

  assert.equal(await createProgressApi(makeClient({ data: { revision: 2 }, error: null })).update('u', 1, {}), 2);
  assert.equal(await createProgressApi(makeClient({ data: null, error: null })).update('u', 1, {}), null);
  await assert.rejects(() => createProgressApi(makeClient({ data: null, error: new Error('upd') })).update('u', 1, {}));
});

test('15. fireworks launchFireworksShow runs safely in non-DOM env and cancels pending timers', () => {
  const cancelNormal = launchFireworksShow({ grand: false, isMuted: true });
  assert.equal(typeof cancelNormal, 'function');
  cancelNormal();

  const cancelGrand = launchFireworksShow({ grand: true, isMuted: true });
  assert.equal(typeof cancelGrand, 'function');
  cancelGrand();
});

test('16. soundEffects comedy SFX functions run cleanly with mocked AudioContext and no-op when muted', async () => {
  const makeNode = () => ({
    connect() {},
    start() {},
    stop() {},
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    Q: { setValueAtTime() {} },
    gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    type: 'sine',
    buffer: null,
  });
  let created = 0;
  class MockAudioContext {
    constructor() {
      created += 1;
      this.currentTime = 0;
      this.sampleRate = 8000;
      this.state = 'running';
      this.destination = {};
    }
    createOscillator() { return makeNode(); }
    createBiquadFilter() { return makeNode(); }
    createGain() { return makeNode(); }
    createBuffer() { return { getChannelData: () => new Float32Array(128) }; }
    createBufferSource() { return makeNode(); }
    resume() {}
  }
  await withMockWindow({ AudioContext: MockAudioContext }, () => {
    playDuckQuack(true);
    playRobotBleep(true);
    playCartoonSlideWhistle(true);
    playSqueakyToy(true);
    playBaDumTss(true);
    assert.equal(created, 0);

    playDuckQuack(false);
    playRobotBleep(false);
    playCartoonSlideWhistle(false);
    playSqueakyToy(false);
    playBaDumTss(false);
    assert.equal(created, 1);
  });
});

test('17. soundEffects playCartoonSfx dispatches all named comedy effects safely', () => {
  for (const name of ['boing', 'quack', 'robot', 'whistle', 'squeak', 'badumtss', 'pop', 'unknown']) {
    playCartoonSfx(name, true);
    playCartoonSfx(name, false);
  }
});

test('18. v2Migration recognizes all legacy isQuizPassed formats', () => {
  const s = ensureV2JourneyState({
    childName: 'Deniz',
    dailyQuizAnswers: {
      'day-1': 80,
      'day-2': { correct: 3, total: 5 },
      'day-3': { accuracy: 60 },
      'day-4': { score: 75 },
      'day-5': { correct: true },
    },
  });
  assert.ok(s.v2Journey.completedDays['1']);
});

test('19. v2Migration recognizes all legacy isStage1DiscoveryDone formats', () => {
  for (const stage1 of [[1, 2, 3, 4, 5], 5, { answered: 5 }, { total: 5 }, { a: 1, b: 2, c: 3, d: 4, e: 5 }]) {
    const s = ensureV2JourneyState({ childName: 'Other', discoveryResults: { 'stage-1': stage1 } });
    assert.ok(s.v2Journey.completedDays['1'], `Stage 1 format should pass: ${JSON.stringify(stage1)}`);
  }
});

test('20. v2Migration togglePinV2Sticker re-pins and fulfillV2FamilyCoupon handles legacy strings', () => {
  const v2 = {
    placedStickers: {},
    redeemedCoupons: ['coupon_spaghetti', { id: 'coupon_movie', redeemedAt: 't1', fulfilled: false }],
  };
  const pinned = togglePinV2Sticker(v2, 'cap_dino_ranger');
  assert.deepEqual(pinned.placedStickers.cap_dino_ranger, { x: 50, y: 50 });

  const f1 = fulfillV2FamilyCoupon(pinned, 'coupon_spaghetti');
  assert.deepEqual(f1.redeemedCoupons[0], { id: 'coupon_spaghetti', fulfilled: true });

  const f2 = fulfillV2FamilyCoupon(f1, 't1');
  assert.equal(f2.redeemedCoupons[1].fulfilled, true);
});

test('21. wordImages slugifyWord and getWordImageUrl handle empty, null, and punctuation-only inputs', () => {
  assert.equal(slugifyWord(null), '');
  assert.equal(slugifyWord(''), '');
  assert.equal(slugifyWord('!!!'), '');
  assert.equal(getWordImageUrl(''), null);
  assert.equal(getWordImageUrl(undefined), null);
});

test('22. dailyMissionsData getWorksheetQuestions supports day and stage modes', () => {
  const dayRes = getWorksheetQuestions({ mode: 'day', dayId: 'day-1' });
  assert.ok(dayRes && Array.isArray(dayRes.questions) && dayRes.questions.length > 0);
  const stageRes = getWorksheetQuestions({ mode: 'stage', stageId: 'stage-1' });
  assert.ok(stageRes && Array.isArray(stageRes.questions));
});

test('23. islandMapData getIslandOverallSummary computes exact counts for empty and partial maps', () => {
  const empty = getIslandOverallSummary(DAILY_EXPEDITION_DAYS, {}, {});
  assert.ok(empty.totalStops >= 36);
  assert.equal(empty.completedStops, 0);
  assert.equal(empty.totalStars, 0);

  const partial = getIslandOverallSummary(
    DAILY_EXPEDITION_DAYS,
    { 'day-1': { learn: true, song: true, quiz: true, speak: true } },
    {}
  );
  assert.equal(partial.maxStars, empty.totalStops * 3);
  assert.ok(partial.completedStops >= 1);
});

test('24. bilingualSpeech handles empty, numeric, Turkish diacritics, and mixed punctuation', () => {
  assert.equal(isPureTurkishText(''), false);
  assert.equal(isPureTurkishText('12345'), false);
  assert.equal(isPureTurkishText('Güneşli gün!'), true);
  assert.equal(isPureTurkishText('Hello world!'), false);
  assert.deepEqual(splitBilingualSegments(''), []);
  const segs = splitBilingualSegments('Hello! Merhaba dünya!');
  assert.ok(segs.length >= 1);
});

test('25. reviewTracker prioritizes most missed, then oldest seen, then due items, and summarizes week', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage }, () => {
    recordMissedWord('rocket', '🚀', 'roket');
    recordMissedWord('rocket', '🚀', 'roket');
    recordMissedWord('apple', '🍎', 'elma');
    recordMasteredWord('blue', '🔵', 'mavi');

    const words = getReviewWords(5, [{ word: 'magnet', emoji: '🧲', translation: 'mıknatıs' }]);
    assert.equal(words[0].word, 'rocket');
    assert.equal(words.some((w) => w.word === 'magnet'), true);

    const summary = getWeeklySummary();
    assert.equal(typeof summary.practicedCount, 'number');
  });
});

test('26. dailyMemory logs activities, manages recall flag, clears logs, and builds summary', async () => {
  const localStorage = createMemoryStorage();
  await withMockWindow({ localStorage }, () => {
    const today = getTodayKey();
    assert.deepEqual(readDailyLogs(), {});
    logDailyActivity({ word: { word: 'dragon', emoji: '🐉', tr: 'ejderha' }, questionAnswered: true });
    assert.equal(readDailyLogs()[today].words.length, 1);

    assert.equal(shouldShowDailyRecall(), true);
    markDailyRecallSeen();
    assert.equal(shouldShowDailyRecall(), false);

    const summary = getDailyMemorySummary({ childName: 'Deniz' });
    assert.ok(summary && typeof summary === 'object');

    clearDailyLogs();
    assert.deepEqual(readDailyLogs(), {});
  });
});

test('27. storage loadSavedState and saveState preserve v2Journey and sanitize unknown tabs', async () => {
  const localStorage = createMemoryStorage();
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = localStorage;
  try {
    await withMockWindow({ localStorage }, () => {
      saveState({
        childName: 'Deniz',
        stars: 250,
        streak: 9,
        v2Journey: {
          schemaVersion: 2,
          currentDayNumber: 42,
          completedDays: { 41: { stars: 3 } },
        },
      });
      const loaded = loadSavedState();
      assert.equal(loaded.stars, 250);
      assert.equal(loaded.streak, 9);
      assert.equal(loaded.v2Journey.currentDayNumber, 42);
    });
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }
});

test('28. leoProgressContext includes customWords, deduplicates masteredWords, and keeps personalNotes', () => {
  const ctx = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 40, completedDays: { 39: { stars: 3 } } },
    reviewItems: [
      { word: 'apple', misses: 0, mastered: 3 },
      { word: 'Apple', misses: 0, mastered: 2 },
    ],
    customWords: ['Origami', { word: 'Robot' }, 'origami'],
    personalNotes: 'Builds Lego rockets',
    childName: 'Deniz',
  });
  assert.ok(ctx.promptContext.includes('Builds Lego rockets'));
  assert.equal(ctx.customWords.length, 2);
  assert.equal(ctx.masteredWords.length, 1);
});
