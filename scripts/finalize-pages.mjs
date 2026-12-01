import { readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const dist = resolve('dist');
const dynamicVersions = ['ylt', 'dby', 'wbt', 'drb', 'gnv', 'rv', 'bsb'];
const rules = [
  '# Cloudflare Pages rewrites for translation readers without prerendered chapters.',
  '# Static assets and files take precedence over rewrite rules.',
];
for (const id of dynamicVersions) {
  rules.push(`/${id}/:book/:chapter/ /${id}/index.html 200`);
  rules.push(`/${id}/:book/ /${id}/index.html 200`);
}
await writeFile(resolve(dist, '_redirects'), rules.join('\n') + '\n');

async function countFiles(path) {
  let total = 0;
  for (const entry of await readdir(path, { withFileTypes: true })) {
    total += entry.isDirectory() ? await countFiles(resolve(path, entry.name)) : 1;
  }
  return total;
}
import { readFile } from 'node:fs/promises';
import { SITE_ORIGIN, TRANSLATION_IDS, sitemapPaths, sitemapXml } from './sitemap-lib.mjs';

async function readTranslationManifest(id) {
  const base = id === 'kjv' ? '' : id + '/';
  const pointer = JSON.parse(await readFile(resolve(dist, base, 'data/translation.json'), 'utf8'));
  if (pointer.translationId !== id) throw new Error('Incorrect translation pointer: ' + id);
  const manifestPath = resolve(dist, pointer.manifestUrl.replace(/^\/+/, ''));
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.translation.id !== id || !Array.isArray(manifest.books) || manifest.books.length !== 66) {
    throw new Error('Invalid sitemap translation manifest: ' + id);
  }
  return manifest;
}
const manifests = await Promise.all(TRANSLATION_IDS.map(readTranslationManifest));
const urls = sitemapPaths(manifests);
await writeFile(resolve(dist, 'sitemap.xml'), sitemapXml(urls), 'utf8');
await writeFile(resolve(dist, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`, 'utf8');
console.log(`Generated complete sitemap: ${urls.length} URLs across ${manifests.length} Bible editions.`);

const count = await countFiles(dist);
if (count > 20000) throw new Error(`Cloudflare Pages limit exceeded: ${count} files (maximum 20000)`);
console.log(`Cloudflare Pages output verified: ${count} files (limit 20000).`);
