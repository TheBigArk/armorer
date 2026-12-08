import { readFile, readdir, writeFile } from 'node:fs/promises';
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

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function plainText(value) {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/\\s+/g, ' ').trim();
}

function setPageMetadata(html, { title, description, canonical }) {
  if (!/<title>[\\s\\S]*?<\\/title>/.test(html)) throw new Error('Page title element is missing');
  html = html.replace(/<title>[\\s\\S]*?<\\/title>/, `<title>${escapeHtml(title)}</title>`);
  const descriptionTag = `<meta name="description" content="${escapeHtml(description)}" />`;
  if (/<meta name="description" content="[^"]*"\\s*\\/? >/.test(html)) {
    html = html.replace(/<meta name="description" content="[^"]*"\\s*\\/? >/,
      descriptionTag);
  } else if (/<meta name="description" content="[^"]*"\\s*\\/>/.test(html)) {
    html = html.replace(/<meta name="description" content="[^"]*"\\s*\\/>/, descriptionTag);
  } else {
    throw new Error('Page description meta element is missing');
  }
  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonical)}" />`;
  if (/<link rel="canonical"\\b/.test(html)) {
    html = html.replace(/<link rel="canonical"[^>]*>/, canonicalTag);
  } else {
    html = html.replace('</head>', `  ${canonicalTag}\\n</head>`);
  }
  return html;
}

// KJV, WEB and ASV have individual static chapter routes. Their app shell
// intentionally loads offline content in the browser, so add a crawlable
// Scripture fallback outside #app. The interactive reader hides it only
// after the matching chapter has loaded successfully.
let seoBookPages = 0;
let seoChapterPages = 0;
for (const id of ['kjv', 'web', 'asv']) {
  const manifest = manifests.find((item) => item.translation.id === id);
  if (!manifest) throw new Error(`Missing SEO translation manifest: ${id}`);
  const base = manifest.translation.baseUrl;
  const baseDirectory = base.replace(/^\\/+|\\/+$/g, '');
  const translationRoot = resolve(dist, baseDirectory);

  for (const book of manifest.books) {
    const bookFile = resolve(translationRoot, book.slug, 'index.html');
    let bookHtml = await readFile(bookFile, 'utf8');
    const bookCanonical = `${SITE_ORIGIN}${base}${book.slug}/`;
    bookHtml = setPageMetadata(bookHtml, {
      title: `${book.title} | ${manifest.translation.name} | ${manifest.translation.siteName}`,
      description: `Read ${book.title} in the ${manifest.translation.name}. Browse all ${book.chapterCount} chapters of the Bible online.`,
      canonical: bookCanonical
    });
    await writeFile(bookFile, bookHtml, 'utf8');
    seoBookPages += 1;

    for (let chapterNumber = 1; chapterNumber <= book.chapterCount; chapterNumber += 1) {
      const chapterPath = `/${book.slug}/${chapterNumber}/`;
      const descriptor = manifest.content.packages[chapterPath];
      if (!descriptor || !descriptor.url.startsWith(`${base}data/chapters/`)) {
        throw new Error(`Missing or invalid chapter package descriptor: ${id} ${chapterPath}`);
      }

      const packageFile = resolve(dist, descriptor.url.replace(/^\\/+/, ''));
      const chapter = JSON.parse(await readFile(packageFile, 'utf8'));
      if (
        chapter.schema !== 1 || chapter.translationId !== id ||
        chapter.path !== chapterPath || chapter.chapter !== chapterNumber ||
        chapter.book?.slug !== book.slug || !Array.isArray(chapter.verses) ||
        chapter.verses.length === 0 ||
        chapter.verses.some((verse, index) =>
          !Number.isInteger(verse.number) || verse.number < 1 ||
          (index > 0 && verse.number <= chapter.verses[index - 1].number) ||
          typeof verse.html !== 'string' || !verse.html.trim() ||
          typeof verse.text !== 'string' || !verse.text.trim()
        )
      ) {
        throw new Error(`Invalid chapter content package: ${id} ${chapterPath}`);
      }

      const pageFile = resolve(translationRoot, book.slug, String(chapterNumber), 'index.html');
      let pageHtml = await readFile(pageFile, 'utf8');
      if (pageHtml.includes('id="seo-content"')) {
        throw new Error(`SEO fallback already exists: ${id} ${chapterPath}`);
      }

      const title = `${book.title} ${chapterNumber} | ${manifest.translation.name} | ${manifest.translation.siteName}`;
      const excerpt = plainText(chapter.verses.slice(0, 3).map((verse) => verse.text).join(' '));
      const description = `Read ${book.title} ${chapterNumber} in the ${manifest.translation.name}. ${excerpt}`.slice(0, 300);
      const canonical = `${SITE_ORIGIN}${base}${book.slug}/${chapterNumber}/`;
      pageHtml = setPageMetadata(pageHtml, { title, description, canonical });

      const versesHtml = chapter.verses.map((verse) =>
        `<p class="seo-verse" data-seo-verse="${verse.number}"><sup>${verse.number}</sup> ${verse.html}</p>`
      ).join('\\n');

      const previous = chapter.previousPath
        ? `<a rel="prev" href="${escapeHtml(base + chapter.previousPath.replace(/^\\/+/, ''))}">Previous chapter</a>`
        : '';
      const next = chapter.nextPath
        ? `<a rel="next" href="${escapeHtml(base + chapter.nextPath.replace(/^\\/+/, ''))}">Next chapter</a>`
        : '';
      const fallback = `
<style id="seo-content-styles">
#seo-content{max-width:52rem;margin:2rem auto;padding:1.5rem;line-height:1.75;color:#242424}
#seo-content h1{font-size:1.8rem;line-height:1.25}
#seo-content .seo-verse{margin:.65rem 0}
#seo-content sup{font-size:.75em;font-weight:700;margin-right:.35rem}
#seo-content nav{display:flex;justify-content:space-between;gap:1rem;margin-top:2rem}
html.armorer-reader-ready #seo-content{display:none!important}
</style>
<main id="seo-content" lang="${escapeHtml(manifest.translation.language)}">
  <article>
    <p>${escapeHtml(manifest.translation.name)}</p>
    <h1>${escapeHtml(book.title)} ${chapterNumber}</h1>
    <div class="seo-verses">${versesHtml}</div>
    <nav aria-label="Chapter navigation">${previous}${next}</nav>
  </article>
</main>`;
      if (!pageHtml.includes('</body>')) throw new Error(`HTML body closing tag missing: ${id} ${chapterPath}`);
      pageHtml = pageHtml.replace('</body>', `${fallback}\\n</body>`);
      if (
        !pageHtml.includes('id="seo-content"') ||
        !pageHtml.includes(`data-seo-verse="${chapter.verses[0].number}"`) ||
        !pageHtml.includes(`rel="canonical" href="${canonical}"`) ||
        !pageHtml.includes(`<title>${escapeHtml(title)}</title>`)
      ) {
        throw new Error(`SEO HTML verification failed: ${id} ${chapterPath}`);
      }
      await writeFile(pageFile, pageHtml, 'utf8');
      seoChapterPages += 1;
    }
  }

  if (manifest.content.packageCount !== manifest.books.reduce((sum, book) => sum + book.chapterCount, 0)) {
    throw new Error(`Chapter count mismatch in ${id} manifest`);
  }
}
console.log(`Added crawlable Scripture HTML to ${seoChapterPages} chapter pages and canonical metadata to ${seoBookPages} book pages across KJV, WEB and ASV.`);


// The root ads.txt is required for AdSense verification. Keep it in the
// final deployed output, independently of sitemap generation.
const adsText = await readFile(resolve('ads.txt'), 'utf8');
if (!/^google\.com, pub-\d+, DIRECT, [a-z0-9]+\s*$/m.test(adsText)) {
  throw new Error('Invalid or missing AdSense ads.txt declaration');
}
await writeFile(resolve(dist, 'ads.txt'), adsText, 'utf8');
console.log('Verified AdSense ads.txt included in Pages output.');

const count = await countFiles(dist);
if (count > 20000) throw new Error(`Cloudflare Pages limit exceeded: ${count} files (maximum 20000)`);
console.log(`Cloudflare Pages output verified: ${count} files (limit 20000).`);
