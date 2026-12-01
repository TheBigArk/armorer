
import { useApp } from '../app-context';
import { Footer } from '../components/Footer';
import { useDocumentTitle } from '../lib/document-title';
import { withBase } from '../lib/urls';
import logo from '../img/book_white.png';

export function Home() {
  const { manifest } = useApp();
  const oldBooks = manifest.books.filter((book) => book.testament === 'old');
  const newBooks = manifest.books.filter((book) => book.testament === 'new');

  useDocumentTitle(manifest.translation.siteName);

  return (
    <main class="page home-page">
      <section class="intro">
        <img src={logo} width="100" height="100" alt="" />
        <h1>{manifest.translation.siteName}</h1>
        <p>{manifest.translation.tagline}</p>

        <nav aria-label="Other Bible versions">
          <ul
            class="toc book-toc"
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '24px',
              padding: 0,
              listStyle: 'none'
            }}
          >
            <li>
              <a href="#web-version">
                World English Bible (WEB)
              </a>
            </li>
            <li>
              <a href="#msb-version">
                Majority Standard Bible (MSB)
              </a>
            </li>
            <li>
              <a href="#other-versions">
                Other Versions
              </a>
            </li>
          </ul>
        </nav>
      </section>

      <hr />

      <TableOfContents title="Old Testament" books={oldBooks} />
      <TableOfContents title="New Testament" books={newBooks} />

      <section
        id="web-version"
        class="testament"
        style={{ textAlign: 'center' }}
      >
        <h2>World English Bible (WEB)</h2>
        <p>Coming soon.</p>
      </section>

      <section
        id="msb-version"
        class="testament"
        style={{ textAlign: 'center' }}
      >
        <h2>Majority Standard Bible (MSB)</h2>
        <p>Coming soon.</p>
      </section>

      <section
        id="other-versions"
        class="testament"
        style={{ textAlign: 'center' }}
      >
        <h2>Other Versions</h2>
        <p>More Bible versions will be added here.</p>
      </section>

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
