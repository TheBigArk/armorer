import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import canon from '../translations/protestant-66.json';
import { allCuratedDailyVerses, localDateKey, nextLocalMidnightDelay, verseForLocalDate } from '../src/lib/verse-of-day';

const require = createRequire(import.meta.url);
const kjv = require('kjv/json/verses-1769.json') as Record<string, string>;
const titles = new Map(canon.books.map(book => [book.slug, book.title]));

describe('themed verse of the day', () => {
  it('covers every calendar day with distinct verses within a month', () => {
    const months = allCuratedDailyVerses();
    expect(months).toHaveLength(12);
    months.forEach((verses, month) => {
      expect(verses).toHaveLength(31);
      expect(new Set(verses.map(verse => `${verse.bookSlug}/${verse.chapter}/${verse.verse}`)).size).toBe(31);
      const daysInMonth = new Date(2026, month + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const selected = verseForLocalDate(new Date(2026, month, day));
        expect(selected.bookSlug).toBe(verses[day - 1].bookSlug);
        expect(selected.chapter).toBe(verses[day - 1].chapter);
        expect(selected.verse).toBe(verses[day - 1].verse);
      }
    });
  });
  it('uses only verses present in the exact KJV source, with no made-up text', () => {
    allCuratedDailyVerses().flat().forEach(verse => {
      const title = titles.get(verse.bookSlug);
      expect(title, verse.bookSlug).toBeDefined();
      const reference = `${title} ${verse.chapter}:${verse.verse}`;
      expect(kjv[reference], reference).toBeTruthy();
    });
  });
  it('selects by local calendar date rather than UTC date', () => {
    const evening = new Date(2026, 11, 31, 23, 59, 59);
    const morning = new Date(2027, 0, 1, 0, 0, 1);
    expect(localDateKey(evening)).toBe('2026-12-31');
    expect(localDateKey(morning)).toBe('2027-01-01');
    expect(verseForLocalDate(evening).theme).toBe('Joy');
    expect(verseForLocalDate(morning).theme).toBe('New Beginnings');
  });
  it('handles leap day and produces a positive delay to the next local midnight', () => {
    const leapDay = new Date(2028, 1, 29, 12, 0);
    expect(verseForLocalDate(leapDay).localDate).toBe('2028-02-29');
    expect(nextLocalMidnightDelay(leapDay)).toBeGreaterThan(0);
    expect(nextLocalMidnightDelay(new Date(2026, 11, 1, 23, 59, 59))).toBeLessThan(2000);
  });
});
