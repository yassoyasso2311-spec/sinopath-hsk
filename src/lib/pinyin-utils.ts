import type { ToneNumber } from '@/types/learning';

const TONE_CHAR_MAP: Record<string, { plain: string; tone: ToneNumber }> = {
  ā: { plain: 'a', tone: 1 }, á: { plain: 'a', tone: 2 }, ǎ: { plain: 'a', tone: 3 }, à: { plain: 'a', tone: 4 },
  ē: { plain: 'e', tone: 1 }, é: { plain: 'e', tone: 2 }, ě: { plain: 'e', tone: 3 }, è: { plain: 'e', tone: 4 },
  ī: { plain: 'i', tone: 1 }, í: { plain: 'i', tone: 2 }, ǐ: { plain: 'i', tone: 3 }, ì: { plain: 'i', tone: 4 },
  ō: { plain: 'o', tone: 1 }, ó: { plain: 'o', tone: 2 }, ǒ: { plain: 'o', tone: 3 }, ò: { plain: 'o', tone: 4 },
  ū: { plain: 'u', tone: 1 }, ú: { plain: 'u', tone: 2 }, ǔ: { plain: 'u', tone: 3 }, ù: { plain: 'u', tone: 4 },
  ǖ: { plain: 'v', tone: 1 }, ǘ: { plain: 'v', tone: 2 }, ǚ: { plain: 'v', tone: 3 }, ǜ: { plain: 'v', tone: 4 },
  ü: { plain: 'v', tone: 5 },
};

export function toPinyinPlain(pinyin: string): string {
  let out = '';
  for (const ch of pinyin.toLowerCase()) {
    if (TONE_CHAR_MAP[ch]) out += TONE_CHAR_MAP[ch].plain;
    else if (/[a-z]/.test(ch)) out += ch;
  }
  return out;
}

export function extractTonesFromPinyin(pinyin: string, hanziLength: number): ToneNumber[] {
  const parts = pinyin
    .replace(/['’\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const detected: ToneNumber[] = [];
  for (const part of parts) {
    // Split multi-syllable joined words heuristically by vowel groups containing tone marks
    let found = 0;
    for (const ch of part.toLowerCase()) {
      const m = TONE_CHAR_MAP[ch];
      if (m && m.tone !== 5) {
        detected.push(m.tone);
        found += 1;
      }
    }
    if (found === 0) detected.push(5);
  }

  if (hanziLength <= 0) return detected.length > 0 ? detected : [5];
  if (detected.length === hanziLength) return detected;
  if (detected.length > hanziLength) return detected.slice(0, hanziLength);
  while (detected.length < hanziLength) detected.push(5);
  return detected;
}

export function normalizeHanziChars(hanzi: string): string {
  return hanzi.replace(/[^\u4e00-\u9fff]/g, '');
}
