/**
 * Pure, testable helpers for the V2 Sticker Book & Interactive Scene Studio.
 */

export const STICKER_STAGE_BOUNDS = {
  minX: 8,
  maxX: 92,
  minY: 16,
  maxY: 84,
};

export const STICKER_SCALE_MAP = {
  sm: 0.78,
  md: 1,
  lg: 1.32,
};

export const RARITY_ORDER = {
  starter: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
};

export const ARRANGE_SLOTS = [
  { x: 18, y: 34 },
  { x: 38, y: 28 },
  { x: 58, y: 32 },
  { x: 78, y: 30 },
  { x: 26, y: 66 },
  { x: 48, y: 64 },
  { x: 70, y: 68 },
  { x: 86, y: 52 },
  { x: 14, y: 52 },
  { x: 64, y: 48 },
  { x: 34, y: 48 },
  { x: 50, y: 44 },
];

export function isUltraSticker(sticker) {
  return Number(sticker?.costStars || 0) >= 350;
}

export function personalizeStickerLine(line, childName = 'Deniz') {
  const safeName = String(childName || 'Deniz').trim() || 'Deniz';
  return String(line || '').replace(/Deniz/g, safeName);
}

export function clampStageCoord(value, axis = 'x') {
  const num = Number(value);
  if (!Number.isFinite(num)) return 50;
  const min = axis === 'y' ? STICKER_STAGE_BOUNDS.minY : STICKER_STAGE_BOUNDS.minX;
  const max = axis === 'y' ? STICKER_STAGE_BOUNDS.maxY : STICKER_STAGE_BOUNDS.maxX;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function getStickerProgressStats(ownedIds = [], stickers = []) {
  const ownedSet = new Set(Array.isArray(ownedIds) ? ownedIds : []);
  const list = Array.isArray(stickers) ? stickers : [];
  const byRarity = {
    starter: { owned: 0, total: 0 },
    rare: { owned: 0, total: 0 },
    epic: { owned: 0, total: 0 },
    legendary: { owned: 0, total: 0 },
    ultra: { owned: 0, total: 0 },
  };

  let owned = 0;
  for (const s of list) {
    const isOwned = ownedSet.has(s.id);
    if (isOwned) owned += 1;
    const key = byRarity[s.rarity] ? s.rarity : 'rare';
    byRarity[key].total += 1;
    if (isOwned) byRarity[key].owned += 1;
    if (isUltraSticker(s)) {
      byRarity.ultra.total += 1;
      if (isOwned) byRarity.ultra.owned += 1;
    }
  }

  const total = list.length;
  const pct = total > 0 ? Math.round((owned / total) * 100) : 0;
  return { owned, total, pct, byRarity };
}

export function filterStickers(
  stickers = [],
  { filter = 'all', query = '', ownedSet = new Set(), placedMap = {} } = {}
) {
  const q = String(query || '').trim().toLowerCase();
  return (Array.isArray(stickers) ? stickers : []).filter((s) => {
    if (filter === 'owned' && !ownedSet.has(s.id)) return false;
    if (filter === 'placed' && !placedMap?.[s.id]) return false;
    if (filter === 'shop' && !(Number(s.costStars) > 0)) return false;
    if (filter === 'drops' && s.dropDay == null) return false;
    if (filter === 'ultra' && !isUltraSticker(s)) return false;

    if (q) {
      const hay = `${s.titleEn || ''} ${s.rarity || ''} ${s.voiceLineEn || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortStickers(stickers = [], sortBy = 'default') {
  const copy = [...(Array.isArray(stickers) ? stickers : [])];
  if (sortBy === 'price-asc') {
    return copy.sort((a, b) => (a.costStars || 0) - (b.costStars || 0));
  }
  if (sortBy === 'price-desc') {
    return copy.sort((a, b) => (b.costStars || 0) - (a.costStars || 0));
  }
  if (sortBy === 'rarity') {
    return copy.sort(
      (a, b) =>
        (RARITY_ORDER[b.rarity] ?? 0) - (RARITY_ORDER[a.rarity] ?? 0) ||
        (b.costStars || 0) - (a.costStars || 0)
    );
  }
  if (sortBy === 'name') {
    return copy.sort((a, b) => String(a.titleEn || '').localeCompare(String(b.titleEn || '')));
  }
  return copy;
}

export function getAutoArrangeLayout(placedIds = [], existingMap = {}) {
  const next = {};
  (Array.isArray(placedIds) ? placedIds : []).forEach((id, idx) => {
    const slot = ARRANGE_SLOTS[idx % ARRANGE_SLOTS.length];
    const rowJitter = Math.floor(idx / ARRANGE_SLOTS.length) * 6;
    const prev = existingMap?.[id] || {};
    const entry = {
      x: clampStageCoord(slot.x + (idx >= ARRANGE_SLOTS.length ? rowJitter : 0), 'x'),
      y: clampStageCoord(slot.y + (idx >= ARRANGE_SLOTS.length ? rowJitter : 0), 'y'),
    };
    if (prev.scale === 'sm' || prev.scale === 'md' || prev.scale === 'lg') {
      entry.scale = prev.scale;
    }
    if (typeof prev.flip === 'boolean') {
      entry.flip = prev.flip;
    }
    next[id] = entry;
  });
  return next;
}

export function buildSceneStoryEn({
  backdropTitle = 'Treehouse Club',
  placedIds = [],
  stickers = [],
  childName = 'Deniz',
} = {}) {
  const safeName = String(childName || 'Deniz').trim() || 'Deniz';
  const names = (Array.isArray(placedIds) ? placedIds : [])
    .map((id) => stickers.find((s) => s.id === id)?.titleEn)
    .filter(Boolean);

  if (names.length === 0) {
    return `Place some stickers in the ${backdropTitle} to build a story, ${safeName}!`;
  }
  if (names.length === 1) {
    return `In the ${backdropTitle}, ${safeName} plays with ${names[0]}!`;
  }
  if (names.length === 2) {
    return `In the ${backdropTitle}, ${safeName} plays with ${names[0]} and ${names[1]}!`;
  }
  const shown = names.slice(0, 5);
  const restCount = names.length - shown.length;
  const listText =
    restCount > 0
      ? `${shown.join(', ')}, and ${restCount} more friends`
      : `${shown.slice(0, -1).join(', ')}, and ${shown[shown.length - 1]}`;
  return `In the ${backdropTitle}, ${safeName} built a scene with ${listText}!`;
}

export function pickStickerQuizRound(ownedStickers = [], seed = 0, childName = 'Deniz') {
  const list = Array.isArray(ownedStickers) ? ownedStickers.filter((s) => s && s.id && s.titleEn) : [];
  if (list.length < 2) return null;
  const safeSeed = Math.abs(Math.trunc(Number(seed) || 0));
  const targetIdx = safeSeed % list.length;
  const target = list[targetIdx];

  const others = list.filter((s) => s.id !== target.id);
  const picks = [];
  for (let i = 0; i < others.length && picks.length < 2; i += 1) {
    picks.push(others[(safeSeed + i * 2) % others.length]);
  }
  const uniqueOptions = [target, ...picks].filter(
    (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx
  );
  // Deterministic rotation so target is not always first
  const shift = safeSeed % uniqueOptions.length;
  const options =
    shift === 0
      ? uniqueOptions
      : uniqueOptions.slice(shift).concat(uniqueOptions.slice(0, shift));

  const personalized = personalizeStickerLine(target.voiceLineEn || '', childName);
  const stopWords = new Set(['the', 'and', 'for', 'our', 'new', 'big', 'day', 'you', 'are', 'pal', 'cap']);
  let clueMask = personalized
    .replace(new RegExp(target.titleEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'this friend')
    .trim();
  const titleWords = target.titleEn
    .split(/[^A-Za-z0-9']+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w.toLowerCase()));
  for (const w of titleWords) {
    clueMask = clueMask.replace(
      new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'),
      '___'
    );
  }

  return {
    target,
    promptEn: `Find the sticker: ${target.titleEn}!`,
    clueEn: clueMask || `Find the ${target.rarity || 'cool'} sticker!`,
    options,
  };
}

/**
 * Resolves a backdrop WebP artwork URL respecting Vite's BASE_URL (works locally and on GitHub Pages).
 */
export function getBackdropImageUrl(backdrop) {
  const rel = typeof backdrop === 'string'
    ? `images/backdrops/${backdrop}.webp`
    : backdrop?.imagePath;
  if (!rel) return null;
  const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
  return `${base}${rel.replace(/^\/+/, '')}`;
}

/**
 * Generates a PNG data URL souvenir postcard of the current sticker scene on Canvas.
 * Draws `backdropImage` when supplied (with cover framing), falling back to a gradient.
 * Returns null if Canvas is unavailable (e.g., SSR/tests).
 */
export function renderSceneSnapshotCanvas({
  backdrop,
  backdropImage = null,
  petStage,
  placedEntries = [],
  stickers = [],
  childName = 'Deniz',
} = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return null;

  const palettes = {
    treehouse: ['#a7f3d0', '#fef3c7'],
    space_station: ['#1e1b4b', '#0f172a'],
    basketball_arena: ['#fed7aa', '#bae6fd'],
    piano_stage: ['#fbcfe8', '#ddd6fe'],
    dino_jungle: ['#6ee7b7', '#ccfbf1'],
    castle_adventure: ['#c7d2fe', '#fde68a'],
  };
  const [c1, c2] = palettes[backdrop?.id] || palettes.treehouse;
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (backdropImage && backdropImage.naturalWidth > 0 && backdropImage.naturalHeight > 0) {
    const imgRatio = backdropImage.naturalWidth / backdropImage.naturalHeight;
    const canvasRatio = canvas.width / canvas.height;
    let drawW = canvas.width;
    let drawH = canvas.height;
    let drawX = 0;
    let drawY = 0;
    if (imgRatio > canvasRatio) {
      drawW = canvas.height * imgRatio;
      drawX = (canvas.width - drawW) / 2;
    } else {
      drawH = canvas.width / imgRatio;
      drawY = (canvas.height - drawH) / 2;
    }
    ctx.drawImage(backdropImage, drawX, drawY, drawW, drawH);
  }

  // Decorative frame
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  // Title banner
  ctx.fillStyle = backdrop?.id === 'space_station' ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.88)';
  ctx.fillRect(42, 34, canvas.width - 84, 58);
  ctx.fillStyle = backdrop?.id === 'space_station' ? '#fde68a' : '#0f172a';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `${backdrop?.emoji || '🎨'} ${childName}'s ${backdrop?.titleEn || 'Sticker Scene'}`,
    64,
    63
  );

  // Stickers
  ctx.textAlign = 'center';
  for (const pin of placedEntries) {
    const sticker = stickers.find((s) => s.id === pin.id);
    if (!sticker) continue;
    const x = (Number(pin.x ?? 50) / 100) * canvas.width;
    const y = 90 + (Number(pin.y ?? 50) / 100) * (canvas.height - 130);
    const scale = STICKER_SCALE_MAP[pin.scale] || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pin.flip ? -scale : scale, scale);
    ctx.font = '64px serif';
    ctx.fillText(sticker.emoji, 0, 0);
    ctx.restore();

    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    const labelW = Math.max(88, ctx.measureText(sticker.titleEn).width + 20);
    ctx.fillStyle = backdrop?.id === 'space_station' ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.9)';
    ctx.fillRect(x - labelW / 2, y + 32 * scale, labelW, 24);
    ctx.fillStyle = backdrop?.id === 'space_station' ? '#fef08a' : '#1e293b';
    ctx.fillText(sticker.titleEn, x, y + 32 * scale + 12);
  }

  // Pet signature bottom-left
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = backdrop?.id === 'space_station' ? '#e0e7ff' : '#334155';
  ctx.fillText(
    `${petStage?.emoji || '🥚'} ${petStage?.nameEn || 'Sparky'} • Made in English Island`,
    56,
    canvas.height - 46
  );

  return canvas.toDataURL('image/png');
}
