import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TIGER_ROOM_VIEWBOX,
  TIGER_BUDDIES,
  PREPOSITION_SPOTS,
  CORE_PREPOSITION_CHOICES,
  ALL_PREPOSITION_CHOICES,
  TIGER_MISSIONS,
  getPrepositionSpotById,
  getTigerQuestion,
  describeTigerPosition,
  formatMissionInstruction,
  findNearestPrepositionSpot,
  evaluateWrittenPrepositionAnswer,
  FIVE_W_WORDS,
  FIVE_W_SCENARIOS,
  FIVE_W_BUILDER_SCENES,
  getFiveWInfo,
  normalizeQuestionChoice,
  buildWrongWCoachMessage,
  REFRESHER_LAB_BY_DAY,
  getRefresherLabForDay,
} from '../src/data/interactiveLabsData.js';
import { VALID_KID_TABS } from '../src/utils/storage.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('PREPOSITION_SPOTS are unique, inside SVG bounds, and cover core + extended prepositions', () => {
  assert.ok(PREPOSITION_SPOTS.length >= 8);
  const ids = new Set();
  const validLayers = new Set(['inside_box', 'behind_tree', 'front']);

  for (const spot of PREPOSITION_SPOTS) {
    assert.ok(!ids.has(spot.id), `Duplicate spot id: ${spot.id}`);
    ids.add(spot.id);
    assert.ok(spot.x > 0 && spot.x < TIGER_ROOM_VIEWBOX.width, `x out of bounds for ${spot.id}`);
    assert.ok(spot.y > 0 && spot.y < TIGER_ROOM_VIEWBOX.height, `y out of bounds for ${spot.id}`);
    assert.ok(validLayers.has(spot.layer), `Invalid layer for ${spot.id}: ${spot.layer}`);
    assert.ok(spot.hintTr.length > 0 && spot.hintDe.length > 0, `Missing bilingual hints on ${spot.id}`);
    assert.ok(ALL_PREPOSITION_CHOICES.includes(spot.preposition), `Unknown prep: ${spot.preposition}`);
  }

  const corePreps = new Set(PREPOSITION_SPOTS.filter((s) => s.isCore).map((s) => s.preposition));
  for (const p of CORE_PREPOSITION_CHOICES) {
    assert.ok(corePreps.has(p), `Missing core preposition spot for "${p}"`);
  }

  assert.ok(TIGER_BUDDIES.some((b) => b.id === 'tiger' && b.emoji === '🐯'));
});

test('TIGER_MISSIONS reference valid spots and format animal buddy instructions cleanly', () => {
  const ids = new Set();
  for (const m of TIGER_MISSIONS) {
    assert.ok(!ids.has(m.id), `Duplicate mission id: ${m.id}`);
    ids.add(m.id);
    const spot = getPrepositionSpotById(m.spotId);
    assert.ok(spot, `Mission ${m.id} points to missing spot ${m.spotId}`);
    assert.match(formatMissionInstruction(m, 'tiger'), /tiger/i);
    assert.match(formatMissionInstruction(m, 'cat'), /cat/i);
  }
  assert.equal(getTigerQuestion('tiger'), 'Where is the tiger?');
  assert.equal(describeTigerPosition('under_table', 'tiger'), 'The tiger is under the table.');
  assert.equal(describeTigerPosition('behind_tree', 'dino'), 'The dino is behind the tree.');
  assert.equal(findNearestPrepositionSpot(432, 206)?.id, 'in_box');
  assert.equal(findNearestPrepositionSpot(10, 10, PREPOSITION_SPOTS, 30), null);
});

test('evaluateWrittenPrepositionAnswer handles exact, phrase, full sentence, and wrong preps', () => {
  const under = getPrepositionSpotById('under_table');
  const inBox = getPrepositionSpotById('in_box');
  const nextTo = getPrepositionSpotById('next_to_box');
  const behind = getPrepositionSpotById('behind_tree');

  assert.equal(evaluateWrittenPrepositionAnswer('', under, 'tiger').isCorrect, false);
  assert.equal(evaluateWrittenPrepositionAnswer('', under, 'tiger').matchKind, 'empty');

  assert.deepEqual(
    {
      ok: evaluateWrittenPrepositionAnswer('under', under, 'tiger').isCorrect,
      kind: evaluateWrittenPrepositionAnswer('under', under, 'tiger').matchKind,
    },
    { ok: true, kind: 'prep' }
  );

  assert.equal(evaluateWrittenPrepositionAnswer('under the table', under, 'tiger').matchKind, 'phrase');
  assert.equal(evaluateWrittenPrepositionAnswer('under table', under, 'tiger').matchKind, 'phrase');
  assert.equal(
    evaluateWrittenPrepositionAnswer('The tiger is under the table!', under, 'tiger').matchKind,
    'full'
  );
  assert.equal(
    evaluateWrittenPrepositionAnswer("It's behind the tree.", behind, 'tiger').matchKind,
    'full'
  );
  assert.equal(evaluateWrittenPrepositionAnswer('next to box', nextTo, 'tiger').isCorrect, true);

  // Strict on wrong preposition so "on" is not accepted for "in"
  const wrongIn = evaluateWrittenPrepositionAnswer('on the box', inBox, 'tiger');
  assert.equal(wrongIn.isCorrect, false);
  assert.match(wrongIn.feedback, /on/i);
  assert.match(wrongIn.feedback, /in/i);

  const wrongPrep = evaluateWrittenPrepositionAnswer('in', under, 'tiger');
  assert.equal(wrongPrep.isCorrect, false);
});

test('FIVE_W_SCENARIOS and FIVE_W_BUILDER_SCENES cover all 6 W-words with tiger examples', () => {
  const expectedWs = ['Who', 'Where', 'When', 'What', 'Why', 'Whose'];
  assert.deepEqual(FIVE_W_WORDS.map((w) => w.id), expectedWs);

  const ids = new Set();
  const seenCorrect = new Set();
  for (const sc of FIVE_W_SCENARIOS) {
    assert.ok(!ids.has(sc.id), `Duplicate scenario id: ${sc.id}`);
    ids.add(sc.id);
    assert.ok(getFiveWInfo(sc.correctW), `Invalid correctW: ${sc.correctW}`);
    assert.equal(new Set(sc.options).size, 4, `Scenario ${sc.id} must have 4 unique options`);
    assert.ok(sc.options.includes(sc.correctW), `Scenario ${sc.id} missing correctW in options`);
    assert.ok(sc.fullQuestionEn.includes('?'), `Scenario ${sc.id} missing question mark`);
    assert.ok(sc.questionBlankEn.includes('___'), `Scenario ${sc.id} missing blank marker`);
    assert.ok(sc.hintTr.length > 0 && sc.hintDe.length > 0, `Missing bilingual hints on ${sc.id}`);
    seenCorrect.add(sc.correctW);
  }

  for (const w of expectedWs) {
    assert.ok(seenCorrect.has(w), `Missing 5W scenario for ${w}`);
    assert.ok(FIVE_W_BUILDER_SCENES.some((b) => b.w === w), `Missing builder scene for ${w}`);
  }

  // Must feature user's requested tiger "Who" and "Where" clues upfront
  assert.equal(FIVE_W_SCENARIOS[0].correctW, 'Who');
  assert.match(FIVE_W_SCENARIOS[0].answerPreviewEn, /tiger/i);
  assert.equal(FIVE_W_SCENARIOS[1].correctW, 'Where');
  assert.match(FIVE_W_SCENARIOS[1].promptGoalEn, /tiger/i);

  assert.equal(normalizeQuestionChoice('  WHERE? '), 'where');
  const coach = buildWrongWCoachMessage('Where', 'Who');
  assert.match(coach, /Where/);
  assert.match(coach, /Who/);
});

test('REFRESHER_LAB_BY_DAY schedules Days 16 & 25 teach labs plus spaced refreshers', () => {
  const d16 = getRefresherLabForDay(16);
  assert.equal(d16?.labId, 'tiger_prep');
  assert.equal(d16?.isRefresher, false);

  const d25 = getRefresherLabForDay(25);
  assert.equal(d25?.labId, 'detective_5w');
  assert.equal(d25?.isRefresher, false);

  const days = Object.keys(REFRESHER_LAB_BY_DAY).map(Number);
  assert.ok(days.length >= 10, 'Expected spaced refresher days across curriculum');

  let tigerRefreshers = 0;
  let fiveWRefreshers = 0;
  for (const dayNum of days) {
    assert.ok(dayNum >= 1 && dayNum <= 72, `Invalid day number: ${dayNum}`);
    const entry = REFRESHER_LAB_BY_DAY[dayNum];
    assert.ok(['tiger_prep', 'detective_5w'].includes(entry.labId));
    assert.ok(['core', 'full'].includes(entry.mode));
    assert.ok(entry.titleEn && entry.titleTr && entry.introEn);
    if (entry.isRefresher && entry.labId === 'tiger_prep') tigerRefreshers += 1;
    if (entry.isRefresher && entry.labId === 'detective_5w') fiveWRefreshers += 1;
  }
  assert.ok(tigerRefreshers >= 4, 'Expected at least 4 tiger preposition refreshers');
  assert.ok(fiveWRefreshers >= 4, 'Expected at least 4 5W detective refreshers');
  assert.equal(getRefresherLabForDay(999), null);
});

test('App, ArcadeHub, V2DailySession, and storage wire tiger_prep and detective_5w cleanly', () => {
  assert.ok(VALID_KID_TABS.has('tiger_prep'));
  assert.ok(VALID_KID_TABS.has('detective_5w'));

  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.jsx'), 'utf8');
  assert.match(appSrc, /TigerPrepositionsLab/);
  assert.match(appSrc, /FiveWDetectiveGame/);
  assert.match(appSrc, /currentTab === 'tiger_prep'/);
  assert.match(appSrc, /currentTab === 'detective_5w'/);

  const arcadeSrc = fs.readFileSync(path.join(ROOT, 'src/components/ArcadeHub.jsx'), 'utf8');
  assert.match(arcadeSrc, /id:\s*'tiger_prep'/);
  assert.match(arcadeSrc, /id:\s*'detective_5w'/);

  const sessionSrc = fs.readFileSync(path.join(ROOT, 'src/components/V2DailySession.jsx'), 'utf8');
  assert.match(sessionSrc, /getRefresherLabForDay/);
  assert.match(sessionSrc, /<TigerPrepositionsLab/);
  assert.match(sessionSrc, /<FiveWDetectiveGame/);
});
