import { useDocumentTitle } from '../lib/document-title';
import { Footer } from '../components/Footer';
import logo from '../img/book_only.svg';

type Version = {
  code: string;
  name: string;
  date: string;
  description: string;
  href?: string;
};

const classics: Version[] = [
  { code: 'KJV', name: 'King James Version', date: '1769 edition', description: 'The classic English Bible, renowned for its enduring literary style.', href: '/' },
  { code: 'WEB', name: 'World English Bible', date: '2020', description: 'A modern-English translation intended for unrestricted sharing.', href: '/web/' },
  { code: 'ASV', name: 'American Standard Version', date: '1901', description: 'A formal translation known for its close attention to the original languages.', href: '/asv/' },
];

const additional: Version[] = [
  { code: 'YLT', name: "Young's Literal Translation", date: '1898', description: 'A highly literal rendering that preserves many original-language constructions.', href: '/ylt/' },
  { code: 'DBY', name: 'Darby Bible', date: '1890', description: "John Nelson Darby's translation with an emphasis on textual fidelity.", href: '/dby/' },
  { code: 'WBT', name: "Webster's Bible", date: '1833', description: "Noah Webster's revision of the King James Version.", href: '/wbt/' },
  { code: 'DRB', name: 'Douay–Rheims Bible (66-book selection)', date: '1899 edition', description: 'A traditional Catholic English Bible translated from the Latin Vulgate.', href: '/drb/' },
  { code: 'GNV', name: 'Geneva Bible', date: '1599 edition', description: 'An influential English translation from before the King James Version.', href: '/gnv/' },
  { code: 'RV', name: 'English Revised Version', date: '1885', description: 'A nineteenth-century revision of the King James Version.', href: '/rv/' },
  { code: 'BSB', name: 'Berean Standard Bible', date: 'Public domain since 2023', description: 'A contemporary translation released into the public domain.', href: '/bsb/' },
];

function VersionCard({ version }: { version: Version }) {
  return (
    <li class="version-card">
      <div class="version-card-top">
        <span class="version-code">{version.code}</span>
</div>
      <h3>{version.name}</h3>
      <p class="version-date">{version.date}</p>
      <p class="version-description">{version.description}</p>
      {version.href && <a class="version-open" href={version.href} onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        window.location.assign(version.href!);
      }}>Read this version <span aria-hidden="true">→</span></a>}
    </li>
  );
}

export function Versions() {
  useDocumentTitle('Bible Versions | The Holy Bible');
  return (
    <main class="page versions-page">
      <nav class="versions-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true"> / </span> Bible Versions</nav>
      <section class="versions-hero">
        <img src={logo} width="160" height="70" alt="" />
        <p class="versions-eyebrow">Explore the Scriptures</p>
        <h1>Bible Versions</h1>
        <p>Explore classic and modern public-domain Bible translations.</p>
      </section>
      <section class="versions-section" aria-labelledby="versions-ready">
        <div class="versions-section-heading">
          <div><h2 id="versions-ready">Bible Translations</h2><p>Select a translation to open its own Bible reader and search.</p></div>
        </div>
        <ul class="versions-grid">{[...classics, ...additional].map(version => <VersionCard key={version.code} version={version} />)}</ul>
      </section>
      <p class="versions-legal">Public-domain status may vary by country and by edition. We verify each edition and its source text before publication.</p>
      <Footer />
    </main>
  );
}
