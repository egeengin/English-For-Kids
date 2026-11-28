const ARCADE_PROGRESS_KEY = 'lego_arcade_progress_v1';

function safeReadMap() {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(ARCADE_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function safeWriteMap(map) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(ARCADE_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function saveGameProgress(gameId, current, total, label = '') {
  if (!gameId) return;
  const map = safeReadMap();
  map[gameId] = {
    current: Math.max(0, Number(current) || 0),
    total: Math.max(1, Number(total) || 1),
    label,
    updatedAt: Date.now(),
  };
  map._lastPlayedId = gameId;
  safeWriteMap(map);
}

export function loadGameProgress(gameId) {
  if (!gameId) return null;
  const map = safeReadMap();
  return map[gameId] || null;
}

export function loadAllGameProgress() {
  return safeReadMap();
}
