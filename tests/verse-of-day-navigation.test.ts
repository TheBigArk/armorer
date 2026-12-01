import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('daily verse homepage navigation', () => {
  const home = readFileSync(resolve('src/routes/Home.tsx'), 'utf8');
  const header = readFileSync(resolve('src/components/Header.tsx'), 'utf8');

  it('keeps a visible verse section on KJV home even before content initializes', () => {
    expect(home).toContain("manifest.translation.id === 'kjv' && (ready");
    expect(home).toContain('<VerseOfTheDay />');
    expect(home).toContain('aria-label="Verse of the Day"');
  });

  it('provides an explicit route to KJV main home from other version readers', () => {
    expect(header).toContain("manifest.translation.id !== 'kjv'");
    expect(header).toContain('Main home');
    expect(header).toContain("window.location.assign('/')");
    expect(header).toContain('All versions');
  });
});
