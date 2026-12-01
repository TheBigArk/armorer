import { useEffect, useState } from 'preact/hooks';
import { versions } from './explore-versions';
import { cleanVerseText } from './clean-verse-text';

type VerseResult = { status: 'loading' | 'ready' | 'missing' | 'error'; text?: string };

const manifests = new Map<string, Promise<{ content: { packages: Record<string, { url: string }> } }>>();
const verses = new Map<string, Promise<string | null>>();

function getManifest(base: string) {
  if (!manifests.has(base)) {
    const promise = fetch(`${base}data/translation.json`)
      .then(async response => {
        if (!response.ok) throw new Error('Translation is unavailable');
        return response.json() as Promise<{ manifestUrl: string }>;
      })
      .then(pointer => fetch(pointer.manifestUrl))
      .then(async response => {
        if (!response.ok) throw new Error('Translation manifest is unavailable');
        return response.json() as Promise<{ content: { packages: Record<string, { url: string }> } }>;
      });
    manifests.set(base, promise);
  }
  return manifests.get(base)!;
}

export function fetchVerse(id: string, slug: string, chapter: number, verse: number): Promise<string | null> {
  const key = `${id}:${slug}:${chapter}:${verse}`;
  if (!verses.has(key)) {
    const version = versions.find(item => item.id === id);
    if (!version) return Promise.resolve(null);
    const promise = getManifest(version.base).then(manifest => {
      const file = manifest.content.packages[`/${slug}/${chapter}/`];
      if (!file) return null;
      return fetch(file.url).then(async response => {
        if (!response.ok) throw new Error('Chapter data unavailable');
        const chapterData = await response.json() as { verses: { number: number; text: string }[] };
        return cleanVerseText(chapterData.verses.find(item => item.number === verse)?.text ?? '') || null;
      });
    });
    verses.set(key, promise);
    promise.catch(() => verses.delete(key));
  }
  return verses.get(key)!;
}

export function useVerse(id: string, slug: string, chapter: number, verse: number): VerseResult {
  const [result, setResult] = useState<VerseResult>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setResult({ status: 'loading' });
    void fetchVerse(id, slug, chapter, verse)
      .then(text => { if (active) setResult(text ? { status: 'ready', text } : { status: 'missing' }); })
      .catch(() => { if (active) setResult({ status: 'error' }); });
    return () => { active = false; };
  }, [id, slug, chapter, verse]);
  return result;
}
