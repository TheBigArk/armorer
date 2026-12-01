import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('homepage discovery layout', () => {
  const home = readFileSync(resolve('src/routes/Home.tsx'), 'utf8');
  const css = readFileSync(resolve('src/styles.css'), 'utf8');
  const verse = readFileSync(resolve('src/components/VerseOfTheDay.tsx'), 'utf8');

  it('places Verse of the Day above Explore links and the Testament lists', () => {
    const daily = home.indexOf('<VerseOfTheDay />');
    const explore = home.indexOf('class="home-explore"');
    const books = home.indexOf('<TableOfContents title="Old Testament"');
    expect(daily).toBeGreaterThan(0);
    expect(explore).toBeGreaterThan(daily);
    expect(books).toBeGreaterThan(explore);
  });
  it('links to all three independent discovery pages', () => {
    for (const path of ['/compare/', '/time-machine/', '/emotions/']) {
      expect(home).toContain(`href="${path}"`);
    }
  });
  it('uses a responsive equal-width book grid without affecting chapter navigation', () => {
    expect(css).toContain('.home-page .book-toc {');
    expect(css).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(css).toContain('grid-template-columns: repeat(5, minmax(0, 1fr))');
    expect(css).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
    expect(css).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(css).toContain('.home-page .book-toc a');
  });
  it('limits verse text to at most two lines', () => {
    expect(css).toContain('-webkit-line-clamp: 2;');
    expect(verse).toContain('daily-verse-compact');
    expect(verse).toContain('daily-verse-inline');
  });
});
