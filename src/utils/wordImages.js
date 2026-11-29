import wordImagesManifest from '../data/wordImagesManifest.json' with { type: 'json' };

export function slugifyWord(word) {
  return String(word || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function getWordImageUrl(word) {
  const slug = slugifyWord(word);
  if (!slug) return null;
  const rel = wordImagesManifest[slug];
  if (!rel) return null;
  const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
  return `${base}${rel.replace(/^\/+/, '')}`;
}
