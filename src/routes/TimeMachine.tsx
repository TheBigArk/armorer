import { useState } from 'preact/hooks';
import { ExploreLayout, PassagePicker, VersePanel } from '../components/ExploreTools';
import { versions } from '../lib/explore-versions';

export function TimeMachine() {
  const [reference, setReference] = useState({ bookSlug: 'john', chapter: 3, verse: 16 });
  const [version, setVersion] = useState<string>('kjv');
  return <ExploreLayout title="Translation Time Machine" description="Move between historical editions to discover how their English wording differs. Dates describe the editions available here, not the earliest Bible translations.">
    <PassagePicker value={reference} onPick={setReference} />
    <div class="explore-years" role="group" aria-label="Translation edition">
      {versions.map(v => <button type="button" key={v.id} aria-pressed={version === v.id} onClick={() => setVersion(v.id)}><strong>{v.year}</strong><span>{v.code}</span></button>)}
    </div>
    <VersePanel versionId={version} reference={reference}/>
  </ExploreLayout>;
}
