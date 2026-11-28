import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { isPureTurkishText, splitBilingualSegments } from '../src/utils/bilingualSpeech.js';
import { DAILY_EXPEDITION_DAYS, DISCOVERY_STAGES } from '../src/data/dailyMissionsData.js';
import { speakEnglish, stopSpeech } from '../src/utils/speech.js';
import { resetManifestCacheForTesting } from '../src/utils/azureSpeechManifest.js';

test('bilingualSpeech: isPureTurkishText accurately identifies Turkish words and avoids English cognates', () => {
  // Pure Turkish with diacritics
  assert.equal(isPureTurkishText('Açım!'), true);
  assert.equal(isPureTurkishText('Zıplıyorum!'), true);
  assert.equal(isPureTurkishText('Don! Kıpırdama!'), true);
  assert.equal(isPureTurkishText('Mavi balina en büyüğüdür!'), true);
  assert.equal(isPureTurkishText('Kaplumbağa en hızlısıdır!'), true);
  assert.equal(isPureTurkishText('Mutfağa giderim!'), true);

  // Pure Turkish without diacritics
  assert.equal(isPureTurkishText('Uyuyorum!'), true);
  assert.equal(isPureTurkishText('Burnuna dokun!'), true);
  assert.equal(isPureTurkishText('Saat sekizde!'), true);
  assert.equal(isPureTurkishText('Elma sevmem!'), true);
  assert.equal(isPureTurkishText('Spagetti severim!'), true);
  assert.equal(isPureTurkishText('Astronot olmak istiyorum!'), true);

  // Standalone Turkish proper nouns
  assert.equal(isPureTurkishText('Deniz'), true);
  assert.equal(isPureTurkishText('Antalya'), true);
  assert.equal(isPureTurkishText('Simit'), true);

  // English sentences, greetings with Deniz, and cognates MUST remain false
  assert.equal(isPureTurkishText('I am jumping!'), false);
  assert.equal(isPureTurkishText('Good morning, Deniz!'), false);
  assert.equal(isPureTurkishText('Master builder Deniz finishing giant sets'), false);
  assert.equal(isPureTurkishText('Park'), false);
  assert.equal(isPureTurkishText('Spaghetti'), false);
  assert.equal(isPureTurkishText('Piano'), false);
  assert.equal(isPureTurkishText('Astronaut'), false);
  assert.equal(isPureTurkishText('Green'), false);
});

test('bilingualSpeech: splitBilingualSegments cleanly separates mixed EN+TR prompts and proper nouns', () => {
  assert.deepEqual(
    splitBilingualSegments('Review: How do you say "Elmaları severim"?').map((s) => [s.lang, s.text]),
    [
      ['en', 'Review: How do you say'],
      ['tr', 'Elmaları severim'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('How do you ask "Saat kaç?" in English?').map((s) => [s.lang, s.text]),
    [
      ['en', 'How do you ask'],
      ['tr', 'Saat kaç?'],
      ['en', 'in English?'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('The blue brick is in your hand (yakın):').map((s) => [s.lang, s.text]),
    [
      ['en', 'The blue brick is in your hand'],
      ['tr', 'yakın'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('The blue brick is in your hand yakın :').map((s) => [s.lang, s.text]),
    [
      ['en', 'The blue brick is in your hand'],
      ['tr', 'yakın'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('You want to say: Benim kırmızı bir bisikletim var!').map((s) => [s.lang, s.text]),
    [
      ['en', 'You want to say:'],
      ['tr', 'Benim kırmızı bir bisikletim var!'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('Grandfather Büyükbaba').map((s) => [s.lang, s.text]),
    [
      ['en', 'Grandfather'],
      ['tr', 'Büyükbaba'],
    ]
  );

  // English-quoted "means:" questions keep their English quotes in English
  assert.deepEqual(
    splitBilingualSegments('🔄 Review: "I am jumping!" means:').map((s) => [s.lang, s.text]),
    [['en', '🔄 Review: I am jumping! means:']]
  );

  // Turkish proper nouns inside English sentences
  assert.deepEqual(
    splitBilingualSegments('Welcome aboard, Deniz! Are you ready to fly to Antalya?').map((s) => [s.lang, s.text]),
    [
      ['en', 'Welcome aboard,'],
      ['tr', 'Deniz'],
      ['en', '! Are you ready to fly to'],
      ['tr', 'Antalya'],
    ]
  );

  assert.deepEqual(
    splitBilingualSegments('What is Deniz’s favorite food?').map((s) => [s.lang, s.text]),
    [
      ['en', 'What is'],
      ['tr', 'Deniziz'],
      ['en', 'favorite food?'],
    ]
  );
});

test('data: zero Tekrar: prefixes remain in English promptEn fields', () => {
  for (const container of [...DAILY_EXPEDITION_DAYS, ...DISCOVERY_STAGES]) {
    for (const q of container.questions || []) {
      assert.equal(
        /\btekrar:/i.test(q.promptEn || ''),
        false,
        `English promptEn in ${container.id}/${q.id} still contains Tekrar: ${q.promptEn}`
      );
    }
  }
});

test('audio manifest & files: pure Turkish entries have tr: keys and non-empty .m4a files', () => {
  const manifest = JSON.parse(fs.readFileSync('public/audio/manifest.json', 'utf8'));
  const expectedPureTr = [
    'Açım!',
    'Zıplıyorum!',
    'Uyuyorum!',
    'Burnuna dokun!',
    'Saat sekizde!',
    'Elma sevmem!',
    'Spagetti severim!',
    'Astronot olmak istiyorum!',
    'Deniz',
    'Antalya',
    'Simit',
  ];
  for (const phrase of expectedPureTr) {
    const trRel = manifest[`tr:${phrase}`] || manifest[`tr:${phrase.toLowerCase()}`];
    assert.ok(trRel, `Missing tr: manifest entry for ${phrase}`);
    const fullPath = path.join('public', `${trRel}.m4a`);
    assert.ok(fs.existsSync(fullPath), `Missing audio file ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 500, `Audio file too small: ${fullPath}`);
  }

  for (const key of ['deniz', 'hello_deniz', 'my_name_is_deniz', 'good_morning_deniz', 'goodbye_deniz']) {
    const m4a = path.join('public/audio/en', `${key}.m4a`);
    const wav = path.join('public/audio/en', `${key}.wav`);
    assert.ok(fs.existsSync(m4a) && fs.statSync(m4a).size > 500, `Missing legacy ${m4a}`);
    assert.ok(fs.existsSync(wav) && fs.statSync(wav).size > 1000, `Missing legacy ${wav}`);
  }
});

test('speech.js live Web Speech fallback uses tr-TR for pure Turkish and splits Deniz', async () => {
  const savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const savedFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
  const savedNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const savedUtterance = Object.getOwnPropertyDescriptor(globalThis, 'SpeechSynthesisUtterance');

  const spoken = [];
  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = 'en-US';
    }
  }

  try {
    resetManifestCacheForTesting();
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: false },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'fetch', {
      value: async () => ({ ok: false }),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: {
        location: { protocol: 'file:' },
        addEventListener() {},
        removeEventListener() {},
        speechSynthesis: {
          getVoices: () => [],
          cancel() {},
          resume() {},
          speak(u) {
            spoken.push({ text: u.text, lang: u.lang });
            if (u.onend) u.onend();
          },
        },
      },
      configurable: true,
      writable: true,
    });

    await new Promise((resolve) => {
      speakEnglish('Uncached hello Deniz!', resolve);
    });
    assert.deepEqual(spoken, [
      { text: 'Uncached hello', lang: 'en-US' },
      { text: 'Deniz', lang: 'tr-TR' },
    ]);

    spoken.length = 0;
    await new Promise((resolve) => {
      speakEnglish('Spagetti severim!', resolve);
    });
    assert.deepEqual(spoken, [{ text: 'Spagetti severim!', lang: 'tr-TR' }]);
  } finally {
    stopSpeech();
    if (savedWindow) Object.defineProperty(globalThis, 'window', savedWindow);
    if (savedFetch) Object.defineProperty(globalThis, 'fetch', savedFetch);
    if (savedNav) Object.defineProperty(globalThis, 'navigator', savedNav);
    if (savedUtterance) Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', savedUtterance);
    resetManifestCacheForTesting();
  }
});
