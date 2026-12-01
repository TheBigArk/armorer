import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN, TRANSLATION_IDS, FEATURE_PATHS, sitemapPaths, sitemapXml } from '../scripts/sitemap-lib.mjs';

function example(id: string) {
  const base = id === 'kjv' ? '/' : `/${id}/`;
  return {
    translation: { baseUrl: base },
    books: [{ slug: 'genesis', chapterCount: 2 }],
    content: { packages: { '/genesis/1/': {}, '/genesis/2/': {} } }
  };
}

describe('sitemap', () => {
  it('lists every reader and every published feature once', () => {
    const paths = sitemapPaths(TRANSLATION_IDS.map(example));
    expect(paths).toHaveLength(4 + 10 * 4);
    for (const path of FEATURE_PATHS) expect(paths).toContain(path);
    expect(paths).toContain('/web/genesis/2/');
    expect(paths).toContain('/drb/genesis/1/');
    expect(new Set(paths).size).toBe(paths.length);
    const xml = sitemapXml(paths);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/compare/</loc>`);
    expect(xml.match(/<loc>/g)).toHaveLength(paths.length);
  });
  it('fails if a published chapter is missing or a reader base is duplicated', () => {
    const invalid = example('kjv');
    delete (invalid.content.packages as Record<string, unknown>)['/genesis/2/'];
    expect(() => sitemapPaths([invalid])).toThrow('Missing chapter package');
    expect(() => sitemapPaths([example('kjv'), example('kjv')])).toThrow('Duplicate');
  });
});
