import { useState } from 'preact/hooks';
import { ExploreLayout } from '../components/ExploreTools';
import { useApp } from '../app-context';
import { withBase } from '../lib/urls';

const themes = [
  { name: 'Anxious', intro: 'Passages about peace and releasing worry.', verses: [['Philippians',4,6],['Matthew',6,34],['1 Peter',5,7],['John',14,27]] },
  { name: 'Lonely', intro: 'Passages about comfort and companionship.', verses: [['Psalms',27,10],['Isaiah',41,10],['Hebrews',13,5],['John',14,18]] },
  { name: 'Grateful', intro: 'Passages about thanksgiving.', verses: [['Psalms',100,4],['1 Thessalonians',5,18],['Psalms',107,1],['Colossians',3,17]] },
  { name: 'Hopeful', intro: 'Passages about hope and renewal.', verses: [['Romans',15,13],['Jeremiah',29,11],['Lamentations',3,22],['Isaiah',40,31]] },
  { name: 'Sad', intro: 'Passages for times of sorrow.', verses: [['Psalms',34,18],['Matthew',5,4],['Revelation',21,4],['Psalms',42,11]] },
  { name: 'Afraid', intro: 'Passages about courage in difficulty.', verses: [['Joshua',1,9],['Psalms',56,3],['Isaiah',41,13],['2 Timothy',1,7]] },
  { name: 'Confused', intro: 'Passages for seeking wisdom and direction.', verses: [['James',1,5],['Proverbs',3,5],['Psalms',119,105],['Proverbs',2,6]] },
  { name: 'Joyful', intro: 'Passages to celebrate and give thanks.', verses: [['Philippians',4,4],['Psalms',118,24],['Nehemiah',8,10],['Psalms',16,11]] }
] as const;

export function Emotions() {
  const { manifest } = useApp();
  const [emotion, setEmotion] = useState<string>('Hopeful');
  const selected = themes.find(t => t.name === emotion)!;
  return <ExploreLayout title="Explore by Emotion" description="Find thoughtfully selected passages for what you are feeling. These are reading suggestions, not diagnoses or promises.">
    <div class="explore-emotions" role="group" aria-label="Choose a feeling">
      {themes.map(t => <button key={t.name} type="button" aria-pressed={emotion===t.name} onClick={() => setEmotion(t.name)}>{t.name}</button>)}
    </div>
    <section class="explore-emotion-results">
      <h2>{selected.name}</h2><p>{selected.intro}</p>
      <ul>{selected.verses.map(([title,chapter,verse]) => {
        const book=manifest.books.find(b=>b.title.toLowerCase()===title.toLowerCase());
        return book ? <li key={title+chapter+verse}><a href={withBase(`/${book.slug}/${chapter}/#${verse}`)}>{title} {chapter}:{verse} <span aria-hidden="true">→</span></a></li> : null;
      })}</ul>
    </section>
  </ExploreLayout>;
}
