
import { useApp } from '../app-context';
import { Footer } from '../components/Footer';
import { VerseOfTheDay } from '../components/VerseOfTheDay';
import { useDocumentTitle } from '../lib/document-title';
import { withBase } from '../lib/urls';
import logo from '../img/book_only.svg';

export function Home() {
  const { manifest, ready } = useApp();
  const oldBooks = manifest.books.filter((book) => book.testament === 'old');
  const newBooks = manifest.books.filter((book) => book.testament === 'new');

  useDocumentTitle(manifest.translation.siteName);

  return (
    <main class="page home-page">
      <section class="intro">
        <img src={logo} width="200" height="85" alt="" />
        <h1>{manifest.translation.siteName}</h1>
        <p>{manifest.translation.tagline}</p>

        <nav class="home-version-navigation" aria-label="Bible translations">
          <a class="home-versions-link" href="/" onClick={(event) => openVersion(event, '/')}>King James Version (KJV)</a>
          <a class="home-versions-link" href="/web/" onClick={(event) => openVersion(event, '/web/')}>World English Bible (WEB)</a>
          <a class="home-versions-link" href="/asv/" onClick={(event) => openVersion(event, '/asv/')}>American Standard Version (ASV)</a>
          <a class="home-versions-link home-versions-all" href="/versions/" onClick={(event) => openVersion(event, '/versions/')}>All Bible versions →</a>
        </nav>
      </section>

      {ready
        ? <VerseOfTheDay />
        : <section class="daily-verse" aria-label="Verse of the Day"><h2>Verse of the Day</h2><p class="daily-verse-loading">Loading today's verse…</p></section>
      }

      <nav class="home-explore" aria-label="Explore the Bible">
        <h2>Explore the Bible</h2>
        <div class="home-explore-links">
          <a href="/compare/" onClick={(event) => openVersion(event, '/compare/')}>
            <span class="home-explore-name">Compare Translations</span><span class="home-explore-hint">Read versions side by side</span><span aria-hidden="true">→</span>
          </a>
          <a href="/time-machine/" onClick={(event) => openVersion(event, '/time-machine/')}>
            <span class="home-explore-name">Translation Time Machine</span><span class="home-explore-hint">Follow English through the centuries</span><span aria-hidden="true">→</span>
          </a>
          <a href="/emotions/" onClick={(event) => openVersion(event, '/emotions/')}>
            <span class="home-explore-name">Explore by Emotion</span><span class="home-explore-hint">Find relevant Bible passages</span><span aria-hidden="true">→</span>
          </a>
        </div>
      </nav>

      <hr />

      <TableOfContents title="Old Testament" books={oldBooks} />
      <TableOfContents title="New Testament" books={newBooks} />

      <Footer />
    </main>
  );
}

function TableOfContents({
  title,
  books
}: {
  title: string;
  books: ReturnType<typeof useApp>['manifest']['books'];
}) {
  return (
    <section class="testament">
      <h2>{title}</h2>
      <ul class="toc book-toc">
        {books.map((book) => (
          <li key={book.id}>
            <a href={withBase(`/${book.slug}/`)}>
              {book.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Bible versions have independent HTML bundles and service workers.
// Force a real navigation instead of the KJV single-page router intercepting the link.
function openVersion(event: MouseEvent, path: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  event.stopPropagation();
  window.location.assign(path);
}
