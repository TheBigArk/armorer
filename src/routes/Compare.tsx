import { useState } from 'preact/hooks';
import { ExploreLayout, PassagePicker, VersionPicker, VersePanel } from '../components/ExploreTools';

export function Compare() {
  const [reference, setReference] = useState({ bookSlug: 'john', chapter: 3, verse: 16 });
  const [left, setLeft] = useState('kjv');
  const [right, setRight] = useState('web');
  return <ExploreLayout title="Compare Translations" description="Read the same Bible verse in two editions, side by side.">
    <PassagePicker value={reference} onPick={setReference} />
    <div class="explore-columns">
      <div><VersionPicker label="First translation" id={left} onChange={setLeft}/><VersePanel versionId={left} reference={reference}/></div>
      <div><VersionPicker label="Second translation" id={right} onChange={setRight}/><VersePanel versionId={right} reference={reference}/></div>
    </div>
  </ExploreLayout>;
}
