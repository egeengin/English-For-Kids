// The published application still uses these storage keys.
export const MAIN_KEY = 'lego_english_adventure_state_v1';
export const LINK_KEY = 'english_island_family_link_v1';
const RECOVERY_KEY = 'english_island_before_family_sync_v1';
const JOURNAL_KEY = 'english_island_family_sync_pending_v1';

const numericFields = ['stars', 'bricks', 'streak', 'totalQuestionsAnswered'];
const textFields = ['lastActiveDate', 'selectedDayId', 'equippedAccessory'];
const setFields = ['masteredWords', 'practicingWords', 'unlockedAccessories'];
const mapFields = ['unlockedStages', 'roadProgress', 'dailyChecklist', 'dailyQuizAnswers',
  'questProgress', 'discoveryResults', 'cardLevels', 'v2Journey'];
const sideLists = ['lego_played_arcade_v1', 'lego_balloon_mastered_v1', 'lego_balloon_review_v1',
  'lego_completed_coloring_v1', 'lego_completed_minibooks_v1', 'lego_phonics_completed_v1',
  'lego_completed_scenes_v1', 'lego_completed_rhyme_sets_v1', 'lego_story_solved_chapters_v1'];
const sideMaps = ['deniz_review_words_v1', 'lego_english_daily_activity_logs_v1',
  'lego_arcade_progress_v1', 'lego_scene_found_map_v1', 'lego_story_world_chapters_v1'];
const sideText = ['lego_story_world_v1', 'lego_story_chapter_v1'];
const sideKeys = [...sideLists, ...sideMaps, ...sideText];
const isMap = (item) => item !== null && typeof item === 'object' && !Array.isArray(item);
const keys = (...items) => [...new Set(items.flatMap((item) => Object.keys(item || {})))].sort();
const safeKey = (key) => !['__proto__', 'prototype', 'constructor'].includes(key);

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (!isMap(value)) return value;
  return Object.fromEntries(keys(value)
    .filter((key) => safeKey(key) && !/api.?key|personalnotes|password|token|recording/i.test(key))
    .map((key) => [key, clean(value[key])]));
}

export function captureProgress(storage) {
  const raw = storage.getItem(MAIN_KEY);
  const saved = raw ? JSON.parse(raw) : {};
  if (!isMap(saved)) throw new Error('Local progress could not be read.');
  if (new Set([saved.activeProfileId || 'p-1', ...(saved.profiles || []).map(({ id }) => id),
    ...Object.keys(saved.profileSnapshots || {})]).size > 1) {
    throw new Error('This browser contains several student profiles. Its shared game history needs to be assigned before syncing.');
  }
  const state = {};
  for (const key of numericFields) {
    if (Object.hasOwn(saved, key) && typeof saved[key] === 'number' && Number.isFinite(saved[key])) {
      state[key] = Math.max(0, Math.round(saved[key]));
    }
  }
  for (const key of textFields) {
    if (Object.hasOwn(saved, key) && typeof saved[key] === 'string') {
      state[key] = clean(saved[key]);
    }
  }
  for (const key of setFields) {
    if (Object.hasOwn(saved, key) && Array.isArray(saved[key])) {
      state[key] = [...new Set(saved[key].filter((item) => typeof item === 'string'))];
    }
  }
  for (const key of mapFields) {
    if (Object.hasOwn(saved, key) && isMap(saved[key])) {
      state[key] = clean(saved[key]);
    }
  }
  const activity = {};
  for (const key of sideKeys) {
    const entry = storage.getItem(key);
    if (entry === null) continue;
    try {
      if (sideText.includes(key)) {
        if (typeof entry === 'string') activity[key] = entry;
      } else {
        const parsed = clean(JSON.parse(entry));
        if (sideLists.includes(key) && Array.isArray(parsed)) {
          activity[key] = parsed.filter((item) => typeof item === 'string');
        } else if (sideMaps.includes(key) && isMap(parsed)) {
          activity[key] = parsed;
        }
      }
    } catch {
      // Skip corrupted side key instead of locking all device sync
    }
  }
  const snapshot = { version: 1, state, activity };
  validateSnapshot(snapshot);
  return snapshot;
}

export function validateSnapshot(snapshot) {
  const { state, activity } = snapshot || {};
  const stringList = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');
  if (snapshot?.version !== 1 || !isMap(state) || !isMap(activity)) {
    throw new Error('The saved progress format could not be verified (root).');
  }
  const badStateKey = keys(state).find((key) => !(
    (numericFields.includes(key) && Number.isSafeInteger(state[key]) && state[key] >= 0) ||
    (textFields.includes(key) && typeof state[key] === 'string') ||
    (setFields.includes(key) && stringList(state[key])) ||
    (mapFields.includes(key) && isMap(state[key]))
  ));
  if (badStateKey) {
    throw new Error(`The saved progress format could not be verified (state.${badStateKey}).`);
  }
  const badActivityKey = keys(activity).find((key) => !(
    (sideLists.includes(key) && stringList(activity[key])) ||
    (sideMaps.includes(key) && isMap(activity[key])) ||
    (sideText.includes(key) && typeof activity[key] === 'string')
  ));
  if (badActivityKey) {
    throw new Error(`The saved progress format could not be verified (activity.${badActivityKey}).`);
  }
  return clean(snapshot);
}

function hasV2Progress(v2Journey) {
  if (!isMap(v2Journey)) return false;
  if ((v2Journey.starsSpent || 0) > 0) return true;
  if (keys(v2Journey.daySteps).length > 0) return true;
  return Object.values(v2Journey.completedDays || {}).some((entry) => entry && !entry.migratedBaseline);
}

export function hasProgress({ state, activity }) {
  return (state.stars || 0) > 0 || ['questProgress', 'dailyQuizAnswers', 'discoveryResults']
    .some((key) => keys(state[key]).length > 0) ||
    hasV2Progress(state.v2Journey) ||
    Object.values(activity).some((value) => typeof value === 'string' || keys(value).length > 0);
}

export const sameProgress = (a, b) => JSON.stringify(clean(a)) === JSON.stringify(clean(b));

export class ProgressConflict extends Error {}

function completionMarkers(base, next) {
  const result = new Set();
  for (const field of ['dailyQuizAnswers', 'discoveryResults']) {
    for (const key of keys(next.state[field])) {
      if (!base.state[field]?.[key] && next.state[field][key]) result.add(`${field}/${key}`);
    }
  }
  for (const field of sideLists) {
    for (const id of next.activity[field] || []) {
      if (!base.activity[field]?.includes(id)) result.add(`${field}/${id}`);
    }
  }
  for (const day of keys(next.state.questProgress)) {
    for (const step of ['learn', 'song', 'quiz', 'speak', 'chestClaimed']) {
      if (next.state.questProgress[day]?.[step] && !base.state.questProgress?.[day]?.[step]) {
        result.add(`quest/${day}/${step}`);
      }
    }
  }
  for (const day of keys(next.state.v2Journey?.completedDays)) {
    const nextEntry = next.state.v2Journey.completedDays[day];
    const baseEntry = base.state.v2Journey?.completedDays?.[day];
    if (nextEntry && !nextEntry.migratedBaseline && (!baseEntry || baseEntry.migratedBaseline)) {
      result.add(`v2/day/${day}`);
    }
  }
  for (const day of keys(next.state.v2Journey?.daySteps)) {
    for (const step of keys(next.state.v2Journey.daySteps[day])) {
      if (next.state.v2Journey.daySteps[day]?.[step] && !base.state.v2Journey?.daySteps?.[day]?.[step]) {
        result.add(`v2/step/${day}/${step}`);
      }
    }
  }
  for (const field of ['ownedStickers', 'ownedBackdrops', 'ownedPetItems', 'unlockedEpisodes']) {
    for (const id of next.state.v2Journey?.[field] || []) {
      if (!base.state.v2Journey?.[field]?.includes(id)) {
        result.add(`v2/${field}/${id}`);
      }
    }
  }
  return result;
}

function combine(base, local, remote, path, distinctCompletions) {
  if (sameProgress(local, base)) return remote;
  if (sameProgress(remote, base)) return local;
  const field = path.at(-1);
  const isDaily = path[1] === 'lego_english_daily_activity_logs_v1';
  const isBalance = (path[0] === 'state' && ['stars', 'bricks', 'totalQuestionsAnswered'].includes(field)) ||
    (path[0] === 'state' && path[1] === 'v2Journey' && ['petXp', 'starsSpent', 'bonusStars'].includes(field)) ||
    (isDaily && ['stars', 'bricks', 'questionsCount'].includes(field));
  if (isBalance && distinctCompletions && Number.isSafeInteger(local) && Number.isSafeInteger(remote)) {
    const adjusted = local + remote - (base ?? 0);
    if (adjusted >= 0) return adjusted;
  }
  if (path[0] === 'state' && path[1] === 'v2Journey') {
    if (field === 'currentDayNumber' && Number.isSafeInteger(local) && Number.isSafeInteger(remote)) {
      return Math.max(local, remote);
    }
    if (field === 'welcomeSeen') return Boolean(local || remote);
    if (field === 'activeBackdrop') return local;
  }
  if (isDaily && field === 'lastTimestamp') return Math.max(local, remote);
  if ((local === undefined || isMap(local)) && (remote === undefined || isMap(remote)) &&
      [base, local, remote].every((item) => item === undefined || isMap(item)) &&
      local !== undefined && remote !== undefined) {
    return Object.fromEntries(keys(base, local, remote).filter(safeKey)
      .map((key) => [key, combine(base?.[key], local[key], remote[key], [...path, key], distinctCompletions)])
      .filter(([, value]) => value !== undefined));
  }
  if (sameProgress(local, remote) && !isBalance) return local;
  if (Array.isArray(local) && Array.isArray(remote) && (base === undefined || Array.isArray(base))
      && [...(base || []), ...local, ...remote].every((item) => ['string', 'number'].includes(typeof item))) {
    const previous = new Set(base || []);
    return [...new Set([
      ...(base || []).filter((item) => local.includes(item) && remote.includes(item)),
      ...local.filter((item) => !previous.has(item)),
      ...remote.filter((item) => !previous.has(item)),
    ])];
  }
  if (isDaily && ['events', 'words'].includes(field) && Array.isArray(local) && Array.isArray(remote)) {
    const unique = new Map([...local, ...remote].map((item) => [JSON.stringify(clean(item)), item]));
    return [...unique.values()];
  }
  if (path.length === 2 && field === 'lastActiveDate' && typeof local === 'string' && typeof remote === 'string') {
    return local > remote ? local : remote;
  }
  if (path.length === 2 && ['selectedDayId', 'equippedAccessory'].includes(field)) return local;
  throw new ProgressConflict('Both devices changed the same progress. Both copies are available for review.');
}

export function mergeProgress(base, local, remote) {
  const localCompletions = completionMarkers(base, local);
  const remoteCompletions = completionMarkers(base, remote);
  const distinct = localCompletions.size > 0 && remoteCompletions.size > 0 &&
    [...localCompletions].every((marker) => !remoteCompletions.has(marker));
  return validateSnapshot(combine(base, local, remote, [], distinct));
}

export function readLink(storage) {
  const raw = storage.getItem(LINK_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveLink(storage, link) {
  storage.setItem(LINK_KEY, JSON.stringify(link));
}

function finishJournal(storage, journal) {
  for (const [key, value] of Object.entries(journal.activity)) {
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  }
  storage.setItem(MAIN_KEY, journal.main);
  if (journal.link) saveLink(storage, journal.link);
  else storage.removeItem(LINK_KEY);
  storage.removeItem(JOURNAL_KEY);
}

export function recoverSyncWrite(storage) {
  const raw = storage.getItem(JOURNAL_KEY);
  if (raw) finishJournal(storage, JSON.parse(raw));
}

export function applyProgress(storage, snapshot, link) {
  const verified = validateSnapshot(snapshot);
  const mainRaw = storage.getItem(MAIN_KEY);
  const main = mainRaw ? JSON.parse(mainRaw) : {};
  const activity = Object.fromEntries(sideKeys.map((key) => [key, storage.getItem(key)]));
  const localLink = readLink(storage);
  const recovery = { main: mainRaw, activity, link: localLink };
  if (!localLink || (link && localLink.owner !== link.owner)) {
    // Keep the original contents of the joining browser before its first download.
    storage.setItem(RECOVERY_KEY, JSON.stringify(recovery));
  }
  const journal = {
    main: JSON.stringify({ ...main, ...verified.state }),
    activity: Object.fromEntries(sideKeys.map((key) => [key, !Object.hasOwn(verified.activity, key) ? null
      : sideText.includes(key) ? verified.activity[key] : JSON.stringify(verified.activity[key])])),
    link,
  };
  storage.setItem(JOURNAL_KEY, JSON.stringify(journal));
  try {
    finishJournal(storage, journal);
  } catch (error) {
    storage.removeItem(JOURNAL_KEY);
    for (const [key, value] of Object.entries(activity)) {
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    }
    if (mainRaw === null) storage.removeItem(MAIN_KEY);
    else storage.setItem(MAIN_KEY, mainRaw);
    if (localLink) saveLink(storage, localLink);
    else storage.removeItem(LINK_KEY);
    throw error;
  }
}
