/**
 * Bilingual Speech Analyzer (EN / TR)
 * Detects standalone Turkish prompts/answers (with or without diacritics) and
 * segments mixed English+Turkish translation prompts and Turkish proper nouns
 * so pre-rendered and live speech pronounce each language natively.
 */

const TR_DIACRITIC_RE = /[ğüşıöçĞÜŞİÖÇ]/;

const TR_PROPER_NOUN_WORD_RE = /\b(Deniz|Antalya|Istanbul|İstanbul|Simit|Ege|Melis)(?:['’]s)?\b/gi;
const STANDALONE_TR_PROPER_NOUN_RE = /^(deniz|antalya|istanbul|i̇stanbul|simit|ege|melis)(?:['’]s)?$/i;

// Unambiguous Turkish words that do not share spelling with English words.
// NOTE: Uses the `/u` flag so `\p{L}` is a real Unicode letter class, and excludes
// Turkish proper nouns (`Deniz`, `Ege`, `Melis`, etc.) so English sentences
// mentioning those names are split per-word rather than read wholly in Turkish.
const TR_SPECIFIC_WORD_RE = /(?:^|[^\p{L}])(uyuyorum|burnuna|dokun|saat|sekizde|elma|elmam|elmalar|elmaları|sevmem|severim|seviyorum|seviyor|astronot|olmak|istiyorum|istemiyorum|nerede|nereye|nereden|kim|kimin|kime|ne zaman|benim|senin|bizim|sizin|onların|yakın|uzak|gittim|giderim|gidiyorum|yedim|yedik|yiyorum|gördüm|çaldım|yüzeceğim|yüzüyorum|yüzerim|yüzebilirim|yüzemem|yüzdüm|zıplıyorum|zıplarım|koşuyorum|koş|kıpırdama|çırp|ellerini|hızlı|yüksek|sesle|altında|üstünde|içinde|yanında|arkasında|önünde|büyükbaba|babaanne|anneanne|tuğla|tuğlalar|tane|kutu|kutunun|yatağın|yatak|piyano|mutfak|mutfağa|dişlerimi|fırçalarım|gökkuşağı|gökkuşağına|oyundu|bekle|balina|kaplumbağa|çita|zürafa|suyun|büyüğüdür|küçüğüdür|hızlısıdır|uzunudur|kapı|kapıda|anahtar|anahtarım|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|merhaba|günaydın|teşekkür|teşekkürler|lütfen|evet|hayır|ağır|mı|mu|mü|çok|daha|var|yok|değil|biraz|yarın|dün|bugün|şimdi|sıran|spagetti|brokoli|brokoliyi|limonu|parka|roket|basketbol|bilim|insanı|kalemim|bisikletim|kırmızı|mavi|sarı|yeşil|beyaz|siyah|sıcak|soğuk|açım|artı)(?=$|[^\p{L}])/iu;

// Common English words that rule out a string being pure Turkish when combined
// Uses real Unicode boundaries `[^\p{L}]` with `/iu` so Turkish diacritics never create false `\b` splits.
const EN_INDICATOR_WORD_RE = /(?:^|[^\p{L}])(the|this|that|these|those|a|an|is|are|am|was|were|be|been|have|has|had|can|could|will|would|do|does|did|how|what|which|where|who|whose|when|why|you|your|they|their|we|our|she|he|his|her|it|its|my|me|from|with|into|onto|about|after|before|between|behind|under|above|beside|inside|next|like|want|ask|say|means|asks|mean|review|complete|answer|find|look|point|touch|clap|freeze|wait|swim|jump|sleep|run|eat|play|fly|roars|yesterday|tomorrow|today|english|morning|hello|welcome|great|awesome|good|friend|friends|favorite|favourite|question|story|rocket|park|piano|backpack|bicycle|brick|bricks|banana|bananas|apple|apples|broccoli|lemon|spaghetti|pizza|whale|lion|turtle|cheetah|giraffe|water|milk|kitchen|school|table|chair|box|bed|door|key|rainbow|stars|snow|sunny|hand|away|far|in|on|to|of|by|at|for|or|and|grandfather|grandmother)(?=$|[^\p{L}])/iu;

// Known English single-word cognates that must never be hijacked as Turkish
const EN_COGNATE_WORDS = new Set([
  'park', 'pizza', 'piano', 'spaghetti', 'astronaut', 'basketball', 'rocket',
  'scooter', 'robot', 'zebra', 'lemon', 'banana', 'melon', 'tomato',
  'salad', 'taxi', 'hotel', 'radio', 'video', 'photo', 'music', 'guitar',
  'jacket', 'sofa', 'crayon', 'helicopter', 'hospital', 'doctor', 'cinema',
  'flamingo', 'gorilla', 'koala', 'panda', 'kangaroo', 'penguin', 'dolphin',
  'kiwi', 'mango', 'avocado', 'olive', 'broccoli', 'sand', 'mask',
]);

// Trailing Turkish hint patterns placed at the end of English prompts (either in parens or already stripped by cleanTextForTTS)
const TRAILING_TR_PAREN_HINT_WORDS = new Set([
  'yakın', 'uzak', 'yüksek sesle', 'zıplıyorum', 'altında', 'büyükbaba',
  'kalemim nerede', 'benim', 'gittim', 'yedik', 'çaldım', 'gördüm',
  'yüzeceğim', 'yedim',
]);

const TRAILING_STRIPPED_HINT_RE = /^(.+?)\s+(yakın\s*:?|uzak\s*:?|\d+\s+(?:elma|balina)|Yüksek sesle|Zıplıyorum|Altında|Büyükbaba|Kalemim nerede\??|Benim!?|Gittim|Yedik|Çaldım|Gördüm|Yüzeceğim|Yedim)$/i;

function normalizeQuotesAndCombiningDots(str) {
  return String(str || '')
    .replace(/\u0307/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .trim();
}

function sanitizeSegmentText(str) {
  return String(str || '')
    .replace(/[“”"]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\s*[:;,-]+\s*/, '')
    .trim();
}

function hasSpeakableChars(str) {
  return /[\p{L}\p{N}]/u.test(String(str || ''));
}

function pushSegment(list, lang, rawText, kind = 'phrase') {
  const cleaned = sanitizeSegmentText(rawText);
  if (!cleaned || !hasSpeakableChars(cleaned)) return;
  const last = list[list.length - 1];
  if (last && last.lang === lang && kind === 'phrase' && last.kind === 'phrase') {
    last.text = `${last.text} ${cleaned}`.replace(/\s+/g, ' ').trim();
    return;
  }
  list.push({ lang, text: cleaned, kind });
}

function splitEnglishWithProperNouns(text, out) {
  const str = String(text || '');
  TR_PROPER_NOUN_WORD_RE.lastIndex = 0;
  let lastIdx = 0;
  let match;
  while ((match = TR_PROPER_NOUN_WORD_RE.exec(str)) !== null) {
    if (match.index > lastIdx) {
      pushSegment(out, 'en', str.slice(lastIdx, match.index), 'phrase');
    }
    const fullMatch = match[0];
    const baseNoun = match[1];
    const isPossessive = /['’]s$/i.test(fullMatch);
    let trText = baseNoun;
    if (trText.toLowerCase() === 'istanbul') {
      trText = 'İstanbul';
    } else if (trText.toLowerCase() === 'simit') {
      trText = 'simit';
    }
    if (isPossessive && trText.toLowerCase() === 'deniz') {
      // Phonetic Turkish reading matching English /ˈdɛnɪzɪz/ without switching voices awkwardly
      trText = 'Deniziz';
    }
    pushSegment(out, 'tr', trText, 'proper_noun');
    lastIdx = match.index + fullMatch.length;
  }
  if (lastIdx < str.length) {
    pushSegment(out, 'en', str.slice(lastIdx), 'phrase');
  }
}

/**
 * Determine whether a standalone word or phrase is pure Turkish (and should use tr-TR voice).
 */
export function isPureTurkishText(rawText) {
  const norm = normalizeQuotesAndCombiningDots(rawText);
  if (!norm || !hasSpeakableChars(norm)) return false;

  const lower = norm.toLowerCase();
  const lettersOnly = lower.replace(/[^\p{L}\s']/gu, ' ').replace(/\s+/g, ' ').trim();
  if (EN_COGNATE_WORDS.has(lettersOnly)) return false;
  if (STANDALONE_TR_PROPER_NOUN_RE.test(lettersOnly)) return true;

  if (EN_INDICATOR_WORD_RE.test(lower)) {
    return false;
  }

  if (TR_DIACRITIC_RE.test(norm)) {
    return true;
  }

  if (TR_SPECIFIC_WORD_RE.test(lower)) {
    return true;
  }

  return false;
}

function isQuotedTurkishCandidate(inner) {
  const clean = normalizeQuotesAndCombiningDots(inner);
  if (!clean || !hasSpeakableChars(clean)) return false;
  if (TR_DIACRITIC_RE.test(clean)) return true;
  if (isPureTurkishText(clean)) return true;
  const stripped = clean.replace(/[.!?]+$/g, '').trim().toLowerCase();
  return /^(nerede|kim|ne zaman|benim|senin|artı|dün|yarın|uyuyorum|evet|hayır)$/i.test(stripped);
}

function isParenTurkishHint(inner) {
  const clean = normalizeQuotesAndCombiningDots(inner)
    .replace(/[.!?]+$/g, '')
    .trim()
    .toLowerCase();
  if (!clean) return false;
  if (TRAILING_TR_PAREN_HINT_WORDS.has(clean)) return true;
  if (/^\d+\s+(elma|balina)$/i.test(clean)) return true;
  return isPureTurkishText(clean);
}

function processPromptText(rawText, out) {
  const str = String(rawText || '').trim();
  if (!str) return;

  if (isPureTurkishText(str)) {
    pushSegment(out, 'tr', str, 'phrase');
    return;
  }

  // Handle "You want to say: Benim kırmızı bir bisikletim var!"
  const wantToSayMatch = str.match(/^(You want to say:)\s+(.+)$/i);
  if (wantToSayMatch && isPureTurkishText(wantToSayMatch[2])) {
    splitEnglishWithProperNouns(wantToSayMatch[1], out);
    pushSegment(out, 'tr', wantToSayMatch[2], 'phrase');
    return;
  }

  // Extract explicit parenthetical Turkish hints like "(yakın):", "(3 elma)", "(Gördüm)"
  const parenRe = /\(([^)]+)\)/g;
  const parens = [...str.matchAll(parenRe)];
  const trParens = parens.filter((m) => isParenTurkishHint(m[1]));
  if (trParens.length > 0) {
    let lastIdx = 0;
    for (const m of trParens) {
      if (m.index > lastIdx) {
        processPromptText(str.slice(lastIdx, m.index), out);
      }
      pushSegment(out, 'tr', m[1], 'phrase');
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < str.length) {
      processPromptText(str.slice(lastIdx), out);
    }
    return;
  }

  // Extract quoted Turkish segments inside translation prompts ("Elmaları severim", "Saat kaç?", "Artı (+)", etc.)
  const quoteRe = /["“]([^"”]+)["”]/g;
  const quotes = [...str.matchAll(quoteRe)];
  const trQuotes = quotes.filter((m) => isQuotedTurkishCandidate(m[1]));
  if (trQuotes.length > 0) {
    let lastIdx = 0;
    for (const m of trQuotes) {
      if (m.index > lastIdx) {
        processPromptText(str.slice(lastIdx, m.index), out);
      }
      // Clean "(+)" inside "Artı (+)" so TTS does not stall on symbols
      const innerText = m[1].replace(/\(\s*\+\s*\)/g, '').trim();
      pushSegment(out, 'tr', innerText || m[1], 'phrase');
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < str.length) {
      processPromptText(str.slice(lastIdx), out);
    }
    return;
  }

  // Handle already-cleaned trailing hints (where parentheses were removed by cleanTextForTTS)
  const trailingHint = str.match(TRAILING_STRIPPED_HINT_RE);
  if (trailingHint) {
    splitEnglishWithProperNouns(trailingHint[1], out);
    const cleanedHint = trailingHint[2].replace(/\s*:\s*$/, '').trim();
    pushSegment(out, 'tr', cleanedHint, 'phrase');
    return;
  }

  // Default: English text with potential Turkish proper nouns (Deniz, Antalya, Istanbul, Simit, Ege, Melis)
  splitEnglishWithProperNouns(str, out);
}

/**
 * Split a prompt or option into ordered language segments `{ lang: 'en'|'tr', text, kind }`.
 */
export function splitBilingualSegments(rawText) {
  const out = [];
  processPromptText(rawText, out);
  return out;
}

/**
 * Return true if the text contains any Turkish segment (pure Turkish, mixed EN+TR, or TR proper noun).
 */
export function hasTurkishSpeechContent(rawText) {
  if (isPureTurkishText(rawText)) return true;
  return splitBilingualSegments(rawText).some((seg) => seg.lang === 'tr');
}
