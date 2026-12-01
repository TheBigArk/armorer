import { useEffect, useState } from 'preact/hooks';
import { useContentApp } from '../app-context';
import { localDateKey, nextLocalMidnightDelay, verseForLocalDate } from '../lib/verse-of-day';
import type { DailyVerse } from '../lib/verse-of-day';
import { withBase } from '../lib/urls';

interface DisplayedVerse extends DailyVerse {
  text: string;
  reference: string;
}

export function VerseOfTheDay() {
  const { repository, manifest } = useContentApp();
  const translation = manifest.translation.shortName;
  const [day, setDay] = useState<Date | null>(null);
  const [displayed, setDisplayed] = useState<DisplayedVerse | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    function refresh() {
      const current = new Date();
      setDay(previous => previous && localDateKey(previous) === localDateKey(current) ? previous : current);
      clearTimeout(timeout);
      timeout = setTimeout(refresh, nextLocalMidnightDelay(current));
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const selected = day ? verseForLocalDate(day) : null;
  useEffect(() => {
    if (!selected) return;
    let active = true;
    setDisplayed(null);
    setUnavailable(false);
    setCopyState('idle');
    const path = `/${selected.bookSlug}/${selected.chapter}/`;
    void repository.getChapter(path).then(chapter => {
      if (!active) return;
      const verse = chapter.verses.find(item => item.number === selected.verse);
      if (!verse) throw new Error('Curated verse is missing from KJV source');
      const book = manifest.books.find(item => item.slug === selected.bookSlug);
      if (!book) throw new Error('Unknown book in the curated reference');
      setDisplayed({
        ...selected,
        text: verse.text,
        reference: `${book.title} ${selected.chapter}:${selected.verse}`
      });
    }).catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, [repository, manifest, selected?.localDate, selected?.bookSlug, selected?.chapter, selected?.verse, retry]);

  if (!day || !selected) {
    return <section class="daily-verse daily-verse-compact" aria-label="Verse of the Day"><strong>Verse of the Day</strong><span>Preparing today's Scripture…</span></section>;
  }

  const href = withBase(`/${selected.bookSlug}/${selected.chapter}/#${selected.verse}`);

  return (
    <section class="daily-verse daily-verse-compact" aria-label="Verse of the Day">
      <span class="daily-verse-label">Verse of the Day <small>· {selected.theme}</small></span>
      {displayed ? (
        <a class="daily-verse-inline" href={href} title={displayed.text}>
          <span class="daily-verse-quote">“{displayed.text}”</span>
          <strong class="daily-verse-reference">{displayed.reference} · {translation} →</strong>
        </a>
      ) : unavailable ? (
        <span class="daily-verse-loading">Verse unavailable. <button type="button" onClick={() => setRetry(value => value + 1)}>Retry</button> or <a href={href}>read chapter</a>.</span>
      ) : <span class="daily-verse-loading" role="status">Loading today's verse…</span>}
      {displayed && <button class="daily-verse-copy" type="button" aria-label="Copy today's verse" title="Copy today's verse" onClick={() => {
        const content = `${displayed.text} — ${displayed.reference} (${translation})`;
        if (!navigator.clipboard?.writeText) { setCopyState('failed'); return; }
        void navigator.clipboard.writeText(content).then(() => setCopyState('copied')).catch(() => setCopyState('failed'));
      }}>{copyState === 'copied' ? '✓' : copyState === 'failed' ? '!' : '⧉'}</button>}
    </section>
  );
}
