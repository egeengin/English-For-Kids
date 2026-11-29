import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  ISLAND_CRITTERS,
  SILLY_SURPRISE_GUESTS,
  SILLY_VOICE_CHALLENGES,
  pickSillySurpriseGuest,
  shouldTriggerQuizSurprise,
} from '../src/data/funnyData.js';
import {
  playDuckQuack,
  playRobotBleep,
  playCartoonSlideWhistle,
  playSqueakyToy,
  playBaDumTss,
  playCartoonSfx,
} from '../src/utils/soundEffects.js';
import { cleanTextForTTS } from '../src/utils/speech.js';

test('funnyData: critters, surprise guests, voice challenges, and helpers are well-formed', () => {
  assert.ok(ISLAND_CRITTERS.length >= 6);
  for (const c of ISLAND_CRITTERS) {
    assert.ok(c.id && c.emoji && c.name && c.line);
    assert.ok(c.sfx && c.voiceStyle && c.animation);
    assert.ok(Array.isArray(c.gagProps) && c.gagProps.length >= 3);
  }

  assert.ok(SILLY_SURPRISE_GUESTS.length >= 8);
  for (const g of SILLY_SURPRISE_GUESTS) {
    assert.ok(g.id && g.emoji && g.name && g.line);
    assert.ok(g.sfx && g.voiceStyle && g.animation);
    assert.ok(Array.isArray(g.gagProps) && g.gagProps.length >= 3);
  }

  for (const vc of SILLY_VOICE_CHALLENGES) {
    assert.ok(vc.voiceStyle, `Missing voiceStyle on SILLY_VOICE_CHALLENGES ${vc.id}`);
  }

  const g0 = pickSillySurpriseGuest(0);
  const gNext = pickSillySurpriseGuest(SILLY_SURPRISE_GUESTS.length);
  assert.equal(g0.id, gNext.id);
  assert.equal(pickSillySurpriseGuest(1).id, SILLY_SURPRISE_GUESTS[1].id);

  assert.equal(shouldTriggerQuizSurprise(1, 1), false);
  assert.equal(shouldTriggerQuizSurprise(2, 2), false);
  assert.equal(shouldTriggerQuizSurprise(3, 3), false);
  assert.equal(shouldTriggerQuizSurprise(4, 1), false);
  assert.equal(shouldTriggerQuizSurprise(6, 6), true);
  assert.equal(shouldTriggerQuizSurprise(8, 2), true);
});

test('soundEffects: cartoon SFX functions execute safely both muted and unmuted', () => {
  const sfxFunctions = [
    playDuckQuack,
    playRobotBleep,
    playCartoonSlideWhistle,
    playSqueakyToy,
    playBaDumTss,
  ];
  for (const fn of sfxFunctions) {
    assert.doesNotThrow(() => fn(true));
    assert.doesNotThrow(() => fn(false));
  }
  for (const name of ['boing', 'giggle', 'toot', 'quack', 'robot', 'slide', 'squeak', 'badumtss', 'pop']) {
    assert.doesNotThrow(() => playCartoonSfx(name, true));
    assert.doesNotThrow(() => playCartoonSfx(name, false));
  }
});

test('audio manifest: every ISLAND_CRITTERS and SILLY_SURPRISE_GUESTS line has a generated .m4a file', () => {
  const manifest = JSON.parse(fs.readFileSync('public/audio/manifest.json', 'utf8'));
  for (const item of [...ISLAND_CRITTERS, ...SILLY_SURPRISE_GUESTS]) {
    const clean = cleanTextForTTS(item.line);
    const asset = manifest[`en:${clean}`] || manifest[`en:${clean.toLowerCase()}`];
    assert.ok(asset, `Missing manifest entry for comedy line: ${clean}`);
    const fullPath = path.join('public', `${asset}.m4a`);
    assert.ok(fs.existsSync(fullPath), `Missing .m4a file: ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 500, `Audio clip too small: ${fullPath}`);
  }
});

test('SillyPopInOverlay: full English immersion and valid button structure', () => {
  const code = fs.readFileSync('src/components/SillyPopInOverlay.jsx', 'utf8');
  const leakedTurkishUi = /\b(Dinle|Dinliyorum|Tekrar|Doğru|Yanlış|Sonraki|Önceki|Harika|Süper|Kapat|Kelime|Fark|Evrimleştir|Kaydımı)\b/;
  assert.equal(leakedTurkishUi.test(code), false, 'Found leaked Turkish UI label in SillyPopInOverlay.jsx');
  assert.ok(code.includes('playCartoonSfx'));
  assert.ok(code.includes('speakEnglish'));
});
