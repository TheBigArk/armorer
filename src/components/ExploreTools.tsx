import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { useApp } from '../app-context';
import { useDocumentTitle } from '../lib/document-title';
import { parseReferenceQuery } from '../lib/reference';
import { versions } from '../lib/explore-versions';
import { useVerse } from '../lib/explore-verse';

export function ExploreLayout({ title, description, children }: { title: string; description: string; children: ComponentChildren }) {
  useDocumentTitle(`${title} | The Holy Bible`);
  return <main class="page explore-page">
    <nav class="versions-breadcrumb"><a href="/">← Back to the Bible</a></nav>
    <h1>{title}</h1>
    <p class="explore-intro">{description}</p>
    {children}
  </main>;
}

export function PassagePicker({ onPick, value }: { value: { bookSlug: string; chapter: number; verse: number }; onPick: (value: { bookSlug: string; chapter: number; verse: number }) => void }) {
  const { manifest } = useApp();
  const [input, setInput] = useState('John 3:16');
  const [error, setError] = useState('');
  function submit() {
    const parsed = parseReferenceQuery(input, manifest.books);
    if (!parsed || !parsed.startVerse) {
      setError('Enter a single verse, for example John 3:16.');
      return;
    }
    setError('');
    onPick({ bookSlug: parsed.book.slug, chapter: parsed.chapter, verse: parsed.startVerse });
  }
  return <div class="explore-picker">
    <label for="explore-reference">Bible verse</label>
    <div><input id="explore-reference" value={input} onInput={event => setInput(event.currentTarget.value)} onKeyDown={event => { if (event.key === 'Enter') submit(); }} placeholder="John 3:16" /><button type="button" onClick={submit}>Show verse</button></div>
    {error && <p role="alert">{error}</p>}
  </div>;
}

export function VersionPicker({ label, id, onChange }: { label: string; id: string; onChange: (id: string) => void }) {
  return <label class="explore-select">{label}<select value={id} onChange={event => onChange(event.currentTarget.value)}>{versions.map(v => <option value={v.id} key={v.id}>{v.code} · {v.name}</option>)}</select></label>;
}

export function VersePanel({ versionId, reference }: { versionId: string; reference: { bookSlug: string; chapter: number; verse: number } }) {
  const version = versions.find(v => v.id === versionId)!;
  const result = useVerse(versionId, reference.bookSlug, reference.chapter, reference.verse);
  return <article class="explore-panel">
    <header><strong>{version.name}</strong><span>{version.year} · {version.code}</span></header>
    {result.status === 'ready'
      ? <p>{result.text}</p>
      : result.status === 'loading' ? <p class="muted">Loading Scripture…</p>
      : result.status === 'missing' ? <p class="muted">Verse not included in this edition's numbering.</p>
      : <p class="muted">Unable to load. Check connection and try again.</p>}
    <a href={`${version.base}${reference.bookSlug}/${reference.chapter}/#${reference.verse}`}>Read in this edition →</a>
  </article>;
}
