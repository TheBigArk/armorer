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
    return <section class="daily-verse" aria-label="Verse of the Day"><h2>Verse of the Day</h2><p class="daily-verse-loading">Preparing today's Scripture…</p></section>;
  }

  const href = withBase(`/${selected.bookSlug}/${selected.chapter}/#${selected.verse}`);
  const dateLabel = day.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });

  return (
    <section class="daily-verse" aria-labelledby="daily-verse-title">
      <div class="daily-verse-topline">
        <h2 id="daily-verse-title">Verse of the Day</h2>
        <span class="daily-verse-date">{dateLabel}</span>
      </div>
      <p class="daily-verse-theme">{selected.theme}</p>
      {displayed ? (
        <>
          <blockquote class="daily-verse-quote">“{displayed.text}”</blockquote>
          <a class="daily-verse-reference" href={href}>{displayed.reference} · {translation}</a>
          <div class="daily-verse-actions">
            <button type="button" onClick={() => {
              const content = `${displayed.text} — ${displayed.reference} (${translation})`;
              if (!navigator.clipboard?.writeText) { setCopyState('failed'); return; }
              void navigator.clipboard.writeText(content).then(() => setCopyState('copied')).catch(() => setCopyState('failed'));
            }}>{copyState === 'copied' ? 'Copied!' : copyState === 'failed' ? 'Copy unavailable' : 'Copy verse'}</button>
            <a href={href}>Read chapter →</a>
          </div>
        </>
      ) : unavailable ? (
        <p class="daily-verse-loading">Today's verse couldn't load. <button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button> or <a href={href}>open the chapter</a>.</p>
      ) : <p class="daily-verse-loading" role="status">Loading today's verse…</p>}
    </section>
  );
}
