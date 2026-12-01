// All public routes are generated from the same translation manifests
// that the Bible readers use, avoiding hand-maintained or stale links.
export const SITE_ORIGIN = 'https://thefreeholybible.com';
export const TRANSLATION_IDS = ['kjv', 'web', 'asv', 'ylt', 'dby', 'wbt', 'drb', 'gnv', 'rv', 'bsb'];
export const FEATURE_PATHS = ['/versions/', '/compare/', '/time-machine/', '/emotions/'];

export function sitemapPaths(manifests) {
  const paths = [...FEATURE_PATHS];
  for (const manifest of manifests) {
    const base = manifest.translation.baseUrl;
    if (!/^\/(?:[a-z0-9-]+\/)?$/.test(base)) throw new Error('Invalid Bible reader URL base: ' + base);
    paths.push(base);
    for (const book of manifest.books) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(book.slug)) throw new Error('Invalid Bible book slug');
      if (!Number.isInteger(book.chapterCount) || book.chapterCount < 1) throw new Error('Invalid chapter count');
      paths.push(`${base}${book.slug}/`);
      for (let chapter = 1; chapter <= book.chapterCount; chapter++) {
        const path = `/${book.slug}/${chapter}/`;
        if (!manifest.content.packages[path]) throw new Error('Missing chapter package for ' + base + path);
        paths.push(`${base}${book.slug}/${chapter}/`);
      }
    }
  }
  if (new Set(paths).size !== paths.length) throw new Error('Duplicate public URL in sitemap');
  return paths;
}

export function sitemapXml(paths) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${SITE_ORIGIN}${path}</loc></url>`).join('\n')}
</urlset>
`;
}
