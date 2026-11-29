import wordImagesManifest from '../data/wordImagesManifest.json' with { type: 'json' };

export function slugifyWord(word) {
  return String(word || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function resolveSlug(slug) {
  if (!slug) return null;
  if (wordImagesManifest[slug]) return wordImagesManifest[slug];
  if (slug.endsWith('s') && slug.length > 3 && wordImagesManifest[slug.slice(0, -1)]) {
    return wordImagesManifest[slug.slice(0, -1)];
  }
  if (slug.endsWith('es') && slug.length > 4 && wordImagesManifest[slug.slice(0, -2)]) {
    return wordImagesManifest[slug.slice(0, -2)];
  }
  return null;
}

export function getWordImageUrl(word) {
  const slug = slugifyWord(word);
  if (!slug) return null;

  let rel = resolveSlug(slug);
  if (!rel && slug.includes('_')) {
    const parts = slug.split('_').filter(Boolean);
    if (parts.length <= 3) {
      rel = resolveSlug(parts[parts.length - 1]);
    }
  }
  if (!rel) return null;

  const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
  return `${base}${rel.replace(/^\/+/, '')}`;
}
