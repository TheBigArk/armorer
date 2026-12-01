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

const available: Version[] = [
  { code: 'KJV', name: 'King James Version', date: '1769 edition', description: 'The classic English Bible, renowned for its enduring literary style.', href: '/' },
  { code: 'WEB', name: 'World English Bible', date: '2020', description: 'A modern-English translation intended for unrestricted sharing.', href: '/web/' },
  { code: 'ASV', name: 'American Standard Version', date: '1901', description: 'A formal translation known for its close attention to the original languages.', href: '/asv/' },
];

const upcoming: Version[] = [
  { code: 'YLT', name: "Young's Literal Translation", date: '1898', description: 'A highly literal rendering that preserves many original-language constructions.' },
  { code: 'DBY', name: 'Darby Bible', date: '1890', description: "John Nelson Darby's translation with an emphasis on textual fidelity." },
  { code: 'WBT', name: "Webster's Bible", date: '1833', description: "Noah Webster's revision of the King James Version." },
  { code: 'DRB', name: 'Douay–Rheims Bible', date: 'Historical edition', description: 'A traditional Catholic English Bible translated from the Latin Vulgate.' },
  { code: 'GNV', name: 'Geneva Bible', date: '1599 edition', description: 'An influential English translation from before the King James Version.' },
  { code: 'RV', name: 'English Revised Version', date: '1885', description: 'A nineteenth-century revision of the King James Version.' },
  { code: 'BSB', name: 'Berean Standard Bible', date: 'Public domain since 2023', description: 'A contemporary translation released into the public domain.' },
];

function VersionCard({ version }: { version: Version }) {
  return (
    <li class="version-card">
      <div class="version-card-top">
        <span class="version-code">{version.code}</span>
        <span class={version.href ? 'version-status version-live' : 'version-status'}>
          {version.href ? 'Available to read' : 'Coming soon'}
        </span>
      </div>
      <h3>{version.name}</h3>
      <p class="version-date">{version.date}</p>
      <p class="version-description">{version.description}</p>
      {version.href && <a class="version-open" href={version.href}>Read this version <span aria-hidden="true">→</span></a>}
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
        <p>Discover freely available Bible translations, from beloved historical editions to modern public-domain texts. Choose a version to read, or explore the translations we plan to add next.</p>
      </section>
      <section class="versions-section" aria-labelledby="versions-ready">
        <div class="versions-section-heading">
          <div><h2 id="versions-ready">Available to Read</h2><p>Open a complete Bible reader with its own search and chapters.</p></div>
          <span class="versions-count">{available.length} versions</span>
        </div>
        <ul class="versions-grid">{available.map(version => <VersionCard key={version.code} version={version} />)}</ul>
      </section>
      <section class="versions-section" aria-labelledby="versions-upcoming">
        <div class="versions-section-heading">
          <div><h2 id="versions-upcoming">More Public-Domain Translations</h2><p>These will be added individually as their source texts are verified and prepared.</p></div>
          <span class="versions-count">{upcoming.length} planned</span>
        </div>
        <ul class="versions-grid">{upcoming.map(version => <VersionCard key={version.code} version={version} />)}</ul>
      </section>
      <p class="versions-legal">Public-domain status may vary by country and by edition. Each text will be checked before publication; “Coming soon” does not mean that the text has been uploaded.</p>
      <Footer />
    </main>
  );
}
