import { describe, expect, it } from 'vitest';
import { emotionThemes, parseEmotionReference, nextEmotionIndex } from '../src/lib/emotion-verses';
import { cleanVerseText } from '../src/lib/clean-verse-text';
import { removeUsfmMarkup } from '../scripts/source-adapters/web-usfm.mjs';
import canon from '../translations/protestant-66.json';

describe('real Scripture in exploration features', () => {
  it('removes WEB Strong annotations but retains the words', () => {
    const raw = 'For|strong="G1063" God|strong="G2316" so|strong="G3779" loved the|strong="G1519" world|strong="G2889"\\+w*,';
    expect(cleanVerseText(raw)).toBe('For God so loved the world,');
    expect(removeUsfmMarkup(raw)).toBe('For God so loved the world,');
    expect(cleanVerseText('The LORD is my shepherd; I shall not want.')).toBe('The LORD is my shepherd; I shall not want.');
  });
  it('provides 20 unique canonical references in every emotion', () => {
    const slugs = new Set(canon.books.map(book => book.slug));
    expect(emotionThemes).toHaveLength(8);
    for (const theme of emotionThemes) {
      expect(theme.references.length).toBeGreaterThanOrEqual(20);
      expect(new Set(theme.references).size).toBe(theme.references.length);
      for (const ref of theme.references) {
        const verse = parseEmotionReference(ref);
        expect(slugs.has(verse.bookSlug), ref).toBe(true);
        expect(verse.chapter).toBeGreaterThan(0);
        expect(verse.verse).toBeGreaterThan(0);
      }
    }
  });
  it('never repeats before exhausting all 20 verses of a theme', () => {
    for (const theme of emotionThemes) {
      let position = 0;
      const seen = new Set<number>();
      for (let i=0; i<theme.references.length; i++) {
        expect(seen.has(position), theme.name).toBe(false);
        seen.add(position);
        position = nextEmotionIndex(position, theme.references.length);
      }
      expect(seen.size).toBe(theme.references.length);
      expect(position).toBe(0);
    }
  });
});
