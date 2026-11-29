import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { slugifyWord, getWordImageUrl } from '../src/utils/wordImages.js';

const manifestPath = path.resolve('src/data/wordImagesManifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

test('wordImages: slugifyWord and getWordImageUrl resolve manifest entries and fallback cleanly', () => {
  assert.equal(slugifyWord('Ice Cream!'), 'ice_cream');
  assert.equal(getWordImageUrl('Dog'), './images/words/dog.webp');
  assert.equal(getWordImageUrl('Submarine'), './images/words/submarine.webp');
  assert.equal(getWordImageUrl('Desk lamp'), './images/words/desk_lamp.webp');
  assert.equal(getWordImageUrl('ABC Chalkboard'), './images/words/chalkboard.webp');
  assert.equal(getWordImageUrl('NonExistentPhraseXYZ'), null);
});

test('wordImages: every manifest entry exists on disk and is non-empty', () => {
  const keys = Object.keys(manifest);
  assert.ok(keys.length >= 300, `Expected >= 300 word photos, got ${keys.length}`);
  for (const slug of keys) {
    const rel = manifest[slug].replace(/^\/+/, '');
    const full = path.resolve('public', rel);
    assert.ok(fs.existsSync(full), `Missing file for ${slug}: ${full}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 500, `File too small for ${slug}: ${stat.size} bytes`);
  }
});
