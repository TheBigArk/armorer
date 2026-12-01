import { useState } from 'preact/hooks';
import { useDocumentTitle } from '../lib/document-title';
import { Footer } from '../components/Footer';
import logo from '../img/book_only.svg';

const versions = [
  { code: 'KJV', name: 'King James Version', year: '1769', detail: 'Classic traditional English', href: '/' },
  { code: 'WEB', name: 'World English Bible', year: '2020', detail: 'Clear, modern English', href: '/web/' },
  { code: 'ASV', name: 'American Standard Version', year: '1901', detail: 'Formal, word-for-word translation', href: '/asv/' },
  { code: 'BSB', name: 'Berean Standard Bible', year: '2023', detail: 'Readable contemporary English', href: '/bsb/' },
  { code: 'YLT', name: "Young's Literal Translation", year: '1898', detail: 'Very literal rendering', href: '/ylt/' },
  { code: 'DBY', name: 'Darby Bible', year: '1890', detail: 'Traditional formal translation', href: '/dby/' },
  { code: 'WBT', name: "Webster's Bible", year: '1833', detail: 'Updated wording of the KJV', href: '/wbt/' },
  { code: 'DRB', name: 'Douay–Rheims Bible', year: '1899', detail: 'Traditional Catholic translation; 66-book selection', href: '/drb/' },
  { code: 'GNV', name: 'Geneva Bible', year: '1599', detail: 'Historic English translation', href: '/gnv/' },
  { code: 'RV', name: 'English Revised Version', year: '1885', detail: 'Nineteenth-century KJV revision', href: '/rv/' },
];

export function Versions() {
  const [filter, setFilter] = useState('');
  useDocumentTitle('Bible Translations | The Holy Bible');
  const results = versions.filter(version =>
    [version.code, version.name, version.year, version.detail].some(text =>
      text.toLowerCase().includes(filter.trim().toLowerCase())
    )
  );

  return (
    <main class="page versions-page">
      <nav class="versions-breadcrumb" aria-label="Breadcrumb"><a href="/">← Back to the Bible</a></nav>
      <section class="versions-hero">
        <img src={logo} width="120" height="52" alt="" />
        <h1>Choose a Bible version</h1>
        <p>Ten public-domain English translations. Select any version to start reading.</p>
      </section>
      <div class="versions-search">
        <label for="version-filter">Find a translation</label>
        <input
          id="version-filter"
          type="search"
          placeholder="Search by name or abbreviation…"
          value={filter}
          onInput={event => setFilter(event.currentTarget.value)}
        />
      </div>
      <ul class="versions-list">
        {results.map(version => (
          <li key={version.code}>
            <a class="version-row" href={version.href} onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              event.stopPropagation();
              window.location.assign(version.href);
            }}>
              <span class="version-abbreviation">{version.code}</span>
              <span class="version-info">
                <strong>{version.name}</strong>
                <span>{version.year} · {version.detail}</span>
              </span>
              <span class="version-arrow" aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p class="versions-empty">No matching translations. Try a different name.</p>}
      <p class="versions-legal">Public-domain status may vary by country and edition. The Douay–Rheims reader currently contains a 66-book selection.</p>
      <Footer />
    </main>
  );
}
