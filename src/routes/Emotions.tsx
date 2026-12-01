import { useState } from 'preact/hooks';
import { ExploreLayout } from '../components/ExploreTools';
import { useApp } from '../app-context';
import { useVerse } from '../lib/explore-verse';
import { emotionThemes, nextEmotionIndex, parseEmotionReference } from '../lib/emotion-verses';
import { withBase } from '../lib/urls';

function EmotionPassage({ name, index }: { name: string; index: number }) {
  const { manifest } = useApp();
  const theme = emotionThemes.find(item => item.name === name)!;
  const reference = parseEmotionReference(theme.references[index]);
  const result = useVerse(manifest.translation.id, reference.bookSlug, reference.chapter, reference.verse);
  const book = manifest.books.find(item => item.slug === reference.bookSlug);
  const title = `${book?.title ?? reference.bookSlug} ${reference.chapter}:${reference.verse}`;
  const link = withBase(`/${reference.bookSlug}/${reference.chapter}/#${reference.verse}`);

  return (
    <article class="emotion-verse-card" aria-live="polite" aria-atomic="true">
      <div class="emotion-verse-heading">
        <h3>{title}</h3>
        <span>{manifest.translation.shortName}</span>
      </div>
      {result.status === 'ready'
        ? <blockquote class="emotion-verse-text">“{result.text}”</blockquote>
        : result.status === 'loading'
        ? <p class="emotion-verse-feedback">Loading Scripture…</p>
        : result.status === 'missing'
        ? <p class="emotion-verse-feedback">This verse is not included in the selected edition.</p>
        : <p class="emotion-verse-feedback">Unable to load this verse. Check the connection and try again.</p>}
      <a class="emotion-verse-link" href={link}>Read in context →</a>
    </article>
  );
}

export function Emotions() {
  const [emotion, setEmotion] = useState<string>('Hopeful');
  const [indexes, setIndexes] = useState<Record<string, number>>({});
  const selected = emotionThemes.find(t => t.name === emotion)!;
  const index = indexes[emotion] ?? 0;
  const remaining = selected.references.length;

  return <ExploreLayout title="Explore by Emotion" description="Choose a feeling and discover passages from Scripture. Each collection contains 20 different verses.">
    <div class="explore-emotions" role="group" aria-label="Choose a feeling">
      {emotionThemes.map(t => <button key={t.name} type="button" aria-pressed={emotion===t.name} onClick={() => setEmotion(t.name)}>{t.name}</button>)}
    </div>
    <section class="explore-emotion-results" aria-labelledby="selected-emotion-title">
      <div class="emotion-result-intro">
        <div>
          <h2 id="selected-emotion-title">{selected.name}</h2>
          <p>{selected.intro}</p>
        </div>
        <span class="emotion-progress">Verse {index + 1} of {remaining}</span>
      </div>
      <EmotionPassage key={`${emotion}-${index}`} name={emotion} index={index} />
      <div class="emotion-result-actions">
        <button type="button" class="emotion-next-button" onClick={() => setIndexes(current => ({
          ...current,
          [emotion]: nextEmotionIndex(current[emotion] ?? 0, remaining)
        }))}>
          {index === remaining - 1 ? 'Start again ↻' : 'Another verse →'}
        </button>
        <span>{index === remaining - 1 ? 'All 20 verses shown. Starting over will repeat the collection.' : 'No repeats until all 20 have been shown.'}</span>
      </div>
    </section>
  </ExploreLayout>;
}
