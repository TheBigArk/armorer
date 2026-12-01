import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('daily verse homepage navigation', () => {
  const home = readFileSync(resolve('src/routes/Home.tsx'), 'utf8');
  const header = readFileSync(resolve('src/components/Header.tsx'), 'utf8');
  const verse = readFileSync(resolve('src/components/VerseOfTheDay.tsx'), 'utf8');

  it('renders the Verse of the Day on every translation homepage, including after navigation', () => {
    expect(home).not.toContain("manifest.translation.id === 'kjv' && (ready");
    expect(home).toContain('<VerseOfTheDay />');
    expect(home).toContain('aria-label="Verse of the Day"');
  });
  it('uses the active translation for the displayed reference and copy text', () => {
    expect(verse).toContain('const translation = manifest.translation.shortName;');
    expect(verse).toContain('{displayed.reference} · {translation}');
    expect(verse).toContain('${displayed.reference} (${translation})');
  });
  it('preserves explicit navigation back to main home and to all versions', () => {
    expect(header).toContain('Main home');
    expect(header).toContain("window.location.assign('/')");
    expect(header).toContain('All versions');
  });
});
