import assert from 'node:assert/strict';
import test from 'node:test';
import { captureProgress, MAIN_KEY, ProgressConflict, readLink } from '../src/utils/familyProgress.js';
import { connectDevice, replaceCloudWithDevice, syncDevice } from '../src/utils/familySync.js';

const books = 'lego_completed_minibooks_v1';
const logs = 'lego_english_daily_activity_logs_v1';
const review = 'deniz_review_words_v1';
const owner = 'family-a';
const memory = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
};
const fakeCloud = () => {
  const rows = new Map();
  return {
    async read(id) { return structuredClone(rows.get(id) ?? null); },
    async create(id, snapshot) {
      if (rows.has(id)) return null;
      rows.set(id, { revision: 1, snapshot: structuredClone(snapshot) });
      return 1;
    },
    async update(id, revision, snapshot) {
      if (rows.get(id)?.revision !== revision) return null;
      rows.set(id, { revision: revision + 1, snapshot: structuredClone(snapshot) });
      return revision + 1;
    },
  };
};

function answer(device, question, stars) {
  const state = JSON.parse(device.getItem(MAIN_KEY));
  device.setItem(MAIN_KEY, JSON.stringify({
    ...state, stars, dailyQuizAnswers: { ...state.dailyQuizAnswers, [question]: 'a' },
  }));
}

test('Mac initializes, Windows downloads books and reviews, unrelated account sees no data', async () => {
  const api = fakeCloud();
  const mac = memory({
    [MAIN_KEY]: '{"stars":12,"bricks":5,"childName":"Deniz","personalNotes":"private","geminiApiKey":"key","dailyQuizAnswers":{"old":"b"}}',
    [books]: '["book-1"]',
    [review]: '{"cat":{"nextReviewAt":123456789}}',
  });
  const windows = memory({ [MAIN_KEY]: '{"stars":0,"personalNotes":"local"}' });
  await assert.rejects(connectDevice({ api, storage: windows, owner, seed: true }), /Mac/);
  assert.equal(await api.read(owner), null);
  await connectDevice({ api, storage: mac, owner, seed: true });
  await connectDevice({ api, storage: windows, owner });
  assert.deepEqual(captureProgress(windows), captureProgress(mac));
  assert.equal(JSON.parse(windows.getItem(MAIN_KEY)).personalNotes, 'local');
  assert.equal(JSON.parse(windows.getItem(review)).cat.nextReviewAt, 123456789);
  assert.doesNotMatch(JSON.stringify(await api.read(owner)), /private|geminiApiKey|childName/);
  assert.equal(await api.read('family-b'), null);
});

test('distinct offline answers and rewards merge through revision-checked writes', async () => {
  const api = fakeCloud();
  const mac = memory({ [MAIN_KEY]: '{"stars":12,"dailyQuizAnswers":{"old":"a"}}' });
  const pc = memory();
  await connectDevice({ api, storage: mac, owner, seed: true });
  await connectDevice({ api, storage: pc, owner });
  answer(mac, 'mac-quiz', 13);
  answer(pc, 'pc-quiz', 13);
  mac.setItem(logs, '{"2026-12-12":{"questionsCount":1,"events":[{"label":"mac"}]}}');
  pc.setItem(logs, '{"2026-12-12":{"questionsCount":1,"events":[{"label":"pc"}]}}');
  const sync = (storage, safe = true) => syncDevice({ api, storage, owner, mayApply: () => safe });
  assert.equal(await sync(mac), 'synced');
  assert.equal(await sync(pc, false), 'waiting');
  assert.equal(await sync(pc), 'applied');
  assert.equal(await sync(pc), 'synced');
  assert.equal(await sync(mac), 'applied');
  assert.deepEqual(captureProgress(mac), captureProgress(pc));
  assert.equal(captureProgress(mac).state.stars, 14);
  assert.equal(captureProgress(mac).activity[logs]['2026-12-12'].questionsCount, 2);
  assert.deepEqual(Object.keys(captureProgress(mac).state.dailyQuizAnswers).sort(), ['mac-quiz', 'old', 'pc-quiz']);
});

test('overlapping rewards retain both versions and a later retry can recover a lost success response', async () => {
  const api = fakeCloud();
  const mac = memory({ [MAIN_KEY]: '{"stars":12,"bricks":5,"dailyQuizAnswers":{"old":"a"}}' });
  const pc = memory();
  await connectDevice({ api, storage: mac, owner, seed: true });
  await connectDevice({ api, storage: pc, owner });
  const sync = (storage, backend = api) => syncDevice({ api: backend, storage, owner, mayApply: () => true });
  answer(mac, 'shared-quiz', 13);
  answer(pc, 'shared-quiz', 13);
  pc.setItem(books, '["extra"]');
  const lostResponse = { ...api, update: async (...args) => { await api.update(...args); throw Error('Disconnected'); } };
  await assert.rejects(sync(mac, lostResponse), /Disconnected/);
  assert.ok(readLink(mac).pending);
  answer(mac, 'new-mac', 14);
  assert.equal(await sync(mac), 'synced');
  await assert.rejects(sync(pc), ProgressConflict);
  assert.deepEqual(captureProgress(pc).activity[books], ['extra']);
  assert.equal((await api.read(owner)).snapshot.state.stars, 14);
});

test('automatic sync refuses to upload a reset and preserves the cloud snapshot', async () => {
  const api = fakeCloud();
  const mac = memory({ [MAIN_KEY]: '{"stars":12,"dailyQuizAnswers":{"old":"a"}}' });
  await connectDevice({ api, storage: mac, owner, seed: true });
  mac.setItem(MAIN_KEY, '{"stars":0,"dailyQuizAnswers":{}}');
  await assert.rejects(syncDevice({ api, storage: mac, owner, mayApply: () => true }), /reset/);
  assert.equal((await api.read(owner)).snapshot.state.stars, 12);
});

test('a failed download leaves the existing device history intact', async () => {
  const api = fakeCloud();
  const mac = memory({ [MAIN_KEY]: '{"stars":12}', [books]: '["mac-book"]' });
  const pc = memory({ [MAIN_KEY]: '{"stars":2}', [books]: '["pc-book"]' });
  await connectDevice({ api, storage: mac, owner, seed: true });
  const previous = captureProgress(pc);
  const setItem = pc.setItem;
  pc.setItem = (key, value) => {
    if (key === MAIN_KEY && JSON.parse(value).stars === 12) throw new Error('Storage quota');
    setItem(key, value);
  };
  await assert.rejects(connectDevice({ api, storage: pc, owner }), /quota/);
  assert.deepEqual(captureProgress(pc), previous);
  assert.equal(readLink(pc), null);
});

test('replaceCloudWithDevice creates first copy when empty and replaces stale cloud copy with newer device progress', async () => {
  const api = fakeCloud();
  const oldDevice = memory({ [MAIN_KEY]: '{"stars":100,"v2Journey":{"currentDayNumber":7,"daySteps":{},"completedDays":{}}}' });
  const day16Device = memory({ [MAIN_KEY]: '{"stars":250,"v2Journey":{"currentDayNumber":16,"daySteps":{"16":{"watch":true}},"completedDays":{}}}' });

  const rev1 = await replaceCloudWithDevice({ api, storage: oldDevice, owner });
  assert.equal(rev1, 1);
  assert.equal((await api.read(owner)).snapshot.state.v2Journey.currentDayNumber, 7);

  const rev2 = await replaceCloudWithDevice({ api, storage: day16Device, owner });
  assert.equal(rev2, 2);
  const cloud = await api.read(owner);
  assert.equal(cloud.snapshot.state.stars, 250);
  assert.equal(cloud.snapshot.state.v2Journey.currentDayNumber, 16);
  assert.equal(readLink(day16Device).revision, 2);
  assert.equal(readLink(day16Device).owner, owner);
});
