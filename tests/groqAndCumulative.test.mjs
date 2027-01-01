import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearGroqApiKey,
  getEffectiveGroqApiKey,
  saveGroqApiKey,
  testGroqApiKey,
  chatWithLeoGroq,
} from '../src/utils/groq.js';
import { chatWithLeoGemini, evaluateChildSpeechWithGemini } from '../src/utils/gemini.js';
import {
  appendLeoChatMemory,
  buildLeoLearningContext,
  buildDynamicLeoGreeting,
  clearLeoChatMemory,
  readLeoChatMemory,
} from '../src/utils/leoProgressContext.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('groq.js: key storage save, read, and clear work cleanly', () => {
  const prevWindow = globalThis.window;
  globalThis.window = { localStorage: createMemoryStorage() };
  try {
    assert.equal(getEffectiveGroqApiKey(), '');
    assert.equal(saveGroqApiKey('short'), false);
    assert.equal(saveGroqApiKey('gsk_test_key_1234567890'), true);
    assert.equal(getEffectiveGroqApiKey(), 'gsk_test_key_1234567890');
    clearGroqApiKey();
    assert.equal(getEffectiveGroqApiKey(), '');
  } finally {
    globalThis.window = prevWindow;
  }
});

test('groq.js: testGroqApiKey and chatWithLeoGroq fall back from 70b to 8b on 429 and parse fenced JSON', async () => {
  const prevFetch = globalThis.fetch;
  const calledModels = [];
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    calledModels.push(body.model);
    if (body.model === 'openai/gpt-oss-20b') {
      return { ok: false, status: 429, json: async () => ({}) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content:
                '```json\n{"replyEn":"Let us dance together!","replyDe":"Lass uns zusammen tanzen!","replyTr":"Hadi birlikte dans edelim!","hints":["Yes, let us dance! 💃","No, let us play! 🎮"]}\n```',
            },
          },
        ],
      }),
    };
  };

  try {
    const conn = await testGroqApiKey('gsk_test_key_1234567890');
    assert.equal(conn.success, true);
    assert.match(conn.message, /openai\/gpt-oss-120b/);

    calledModels.length = 0;
    const chatRes = await chatWithLeoGroq({
      apiKey: 'gsk_test_key_1234567890',
      systemPrompt: 'Say hi',
    });
    assert.deepEqual(calledModels, ['openai/gpt-oss-20b', 'openai/gpt-oss-120b']);
    assert.equal(chatRes.parsed.replyEn, 'Let us dance together!');
    assert.equal(chatRes.parsed.hints.length, 2);
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test('buildLeoLearningContext: cumulative vocab, patterns, and phrases grow monotonically from Day 5 to Day 20', () => {
  const day5 = buildLeoLearningContext({ v2Journey: { currentDayNumber: 5, completedDays: { 1: {}, 2: {}, 3: {}, 4: {} } } });
  const day20 = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 20, completedDays: Object.fromEntries(Array.from({ length: 19 }, (_, i) => [i + 1, { stars: 3 }])) },
    reviewItems: [{ word: day5.todayWords[0], misses: 2, mastered: 0 }],
    personalNotes: 'Loves Lego rockets',
  });

  assert.ok(day20.unlockedVocabulary.length > day5.unlockedVocabulary.length, 'Day 20 vocab must exceed Day 5');
  assert.ok(day20.unlockedPatterns.length > day5.unlockedPatterns.length, 'Day 20 patterns must exceed Day 5');
  assert.ok(day20.unlockedPhrases.length > 0, 'Day 20 must include familiar phrases');
  assert.match(day20.promptContext, /Unlocked cumulative vocabulary \(Days 1-20\):/);
  assert.match(day20.promptContext, /Unlocked sentence patterns Deniz already knows:/);
  assert.match(day20.promptContext, /Familiar phrases from recent days:/);
  assert.match(day20.promptContext, /Loves Lego rockets/);
});

test('chatWithLeoGemini and evaluateChildSpeechWithGemini use Groq fallback when Gemini key is absent and forward cumulative prompt', async () => {
  const prevWindow = globalThis.window;
  const prevFetch = globalThis.fetch;
  globalThis.window = { localStorage: createMemoryStorage() };
  saveGroqApiKey('gsk_test_key_1234567890');

  const capturedBodies = [];
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /api\.groq\.com/);
    const body = JSON.parse(init.body);
    capturedBodies.push(body);
    const isEval = body.messages[0].content.includes('expected English phrase');
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: isEval
                ? JSON.stringify({
                    isAccepted: true,
                    stars: 3,
                    feedbackEn: 'Awesome speaking, Deniz!',
                    feedbackDe: 'Super gesprochen!',
                    feedbackTr: 'Harika söyledin!',
                  })
                : JSON.stringify({
                    replyEn: 'Hi Deniz! Let us build a red rocket!',
                    replyDe: 'Hallo Deniz!',
                    replyTr: 'Merhaba Deniz!',
                    hints: ['Yes, a red rocket! 🚀', 'A blue car! 🚗'],
                  }),
            },
          },
        ],
      }),
    };
  };

  try {
    const learningContext = buildLeoLearningContext({
      v2Journey: { currentDayNumber: 20, completedDays: { 19: { stars: 3 } } },
    });
    const chatRes = await chatWithLeoGemini({
      apiKey: '',
      message: 'Hello Leo!',
      childName: 'Deniz',
      learningContext,
    });
    assert.equal(chatRes.source, 'groq');
    assert.equal(chatRes.replyEn, 'Hi Deniz! Let us build a red rocket!');
    assert.match(capturedBodies[0].messages[0].content, /Unlocked cumulative vocabulary \(Days 1-20\):/);
    assert.match(capturedBodies[0].messages[0].content, /Unlocked sentence patterns Deniz already knows:/);
    assert.match(capturedBodies[0].messages[0].content, /~85%/);

    const evalRes = await evaluateChildSpeechWithGemini({
      apiKey: '',
      targetPhrase: 'Let us play together',
      transcript: 'let us play together',
      childName: 'Deniz',
    });
    assert.equal(evalRes.source, 'groq');
    assert.equal(evalRes.isAccepted, true);
    assert.equal(evalRes.stars, 3);
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.window = prevWindow;
  }
});

test('buildLeoLearningContext: includes completedTopics, masteredWords, customWords, and dailyLogs memory', () => {
  const ctx = buildLeoLearningContext({
    v2Journey: { currentDayNumber: 6, completedDays: { 1: { stars: 3 }, 2: { stars: 3 } } },
    reviewItems: [
      { word: 'Red', misses: 2, mastered: 0 },
      { word: 'Blue', misses: 0, mastered: 3 },
    ],
    customWords: [{ id: 'c1', word: 'Submarine' }, 'Dragon'],
    dailyLogs: {
      '2027-01-01': {
        booksRead: ['Holiday at Nirvana'],
        games: ['Sound Detective'],
        words: [{ word: 'Penguin' }],
      },
    },
    childName: 'Deniz',
  });

  assert.ok(ctx.completedTopics.includes('Hello & Feelings'));
  assert.ok(ctx.completedTopics.includes('Rainbow Colors'));
  assert.deepEqual(ctx.masteredWords, ['Blue']);
  assert.deepEqual(ctx.customWords, ['Submarine', 'Dragon']);
  assert.deepEqual(ctx.recentBooks, ['Holiday at Nirvana']);
  assert.deepEqual(ctx.recentGames, ['Sound Detective']);
  assert.match(ctx.promptContext, /Topics Deniz already completed:/);
  assert.match(ctx.promptContext, /Words Deniz already mastered well: Blue\./);
  assert.match(ctx.promptContext, /Special parent-added words Deniz is learning: Submarine, Dragon\./);
  assert.match(ctx.promptContext, /Mini-books Deniz read recently: Holiday at Nirvana\./);
  assert.match(ctx.promptContext, /Games Deniz played recently: Sound Detective\./);
  assert.match(ctx.promptContext, /Extra words practiced in recent sessions: Penguin\./);

  const greeting = buildDynamicLeoGreeting({ childName: 'Deniz', learningContext: ctx });
  assert.ok(greeting.includes('Deniz'));
  assert.ok(greeting.trim().endsWith('?'), `Greeting must end with a question: ${greeting}`);
  assert.equal(/Day \d+/i.test(greeting), false, 'Greeting must not announce Day X');
});

test('chatWithLeoGemini: forwards up to 12 history turns and enforces playful follow-up question', async () => {
  const prevWindow = globalThis.window;
  const prevFetch = globalThis.fetch;
  globalThis.window = { localStorage: createMemoryStorage() };
  saveGroqApiKey('gsk_test_key_1234567890');

  let capturedPrompt = '';
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    capturedPrompt = body.messages[0].content;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                replyEn: 'Roar! Cool rocket! Where does it fly?',
                replyDe: 'Brüll! Coole Rakete! Wohin fliegt sie?',
                replyTr: 'Kükr! Havalı roket! Nereye uçuyor?',
                hints: ['To the moon! 🌙', 'To Mars! 🚀'],
              }),
            },
          },
        ],
      }),
    };
  };

  try {
    const history = Array.from({ length: 12 }, (_, i) => ({
      sender: i % 2 === 0 ? 'leo' : 'child',
      en: `Turn_${i}_line`,
    }));
    const learningContext = buildLeoLearningContext({
      v2Journey: { currentDayNumber: 10, completedDays: { 1: { stars: 3 } } },
    });
    const res = await chatWithLeoGemini({
      apiKey: '',
      message: 'My rocket is red!',
      childName: 'Deniz',
      history,
      learningContext,
    });
    assert.equal(res.source, 'groq');
    assert.ok(capturedPrompt.includes('Turn_0_line'), 'Must include earliest of the 12 history turns');
    assert.ok(capturedPrompt.includes('Turn_11_line'), 'Must include latest of the 12 history turns');
    assert.ok(capturedPrompt.includes('ALWAYS END WITH 1 SHORT, FUN QUESTION'));
    assert.ok(capturedPrompt.includes('~85%'));
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.window = prevWindow;
  }
});

test('leoProgressContext: persistent chat memory deduplicates, caps at 12, and injects into promptContext', () => {
  const prevWindow = globalThis.window;
  globalThis.window = { localStorage: createMemoryStorage() };
  try {
    clearLeoChatMemory();
    assert.deepEqual(readLeoChatMemory(), []);

    appendLeoChatMemory('child', 'I built a rocket');
    appendLeoChatMemory('child', 'I built a rocket'); // duplicate consecutive turn ignored
    assert.equal(readLeoChatMemory().length, 1);

    for (let i = 0; i < 15; i += 1) {
      appendLeoChatMemory(i % 2 === 0 ? 'leo' : 'child', `chat_msg_${i}`);
    }
    const stored = readLeoChatMemory();
    assert.equal(stored.length, 12);
    assert.equal(stored[0].text, 'chat_msg_3');
    assert.equal(stored[11].text, 'chat_msg_14');

    const ctx = buildLeoLearningContext({
      v2Journey: { currentDayNumber: 5, completedDays: { 1: { stars: 3 } } },
      recentChatMemory: stored,
      childName: 'Deniz',
    });
    assert.equal(ctx.recentChatMemory.length, 12);
    assert.match(ctx.promptContext, /Recent chats you and Deniz had:/);
    assert.match(ctx.promptContext, /chat_msg_14/);
  } finally {
    globalThis.window = prevWindow;
  }
});
