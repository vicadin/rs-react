import { Link } from 'react-router';

function AboutAuthorList() {
  return (
    <ul className="editorial-list">
      <li>
        <span className="editorial-list-label">Author</span>
        <span className="editorial-list-value">
          <a
            href="https://github.com/vicadin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            vicadin
          </a>
        </span>
      </li>
      <li>
        <span className="editorial-list-label">Course</span>
        <span className="editorial-list-value">
          <a
            href="https://rs.school/courses/reactjs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            rs.school/courses/reactjs
          </a>
        </span>
      </li>
      <li>
        <span className="editorial-list-label">Data source</span>
        <span className="editorial-list-value">
          <a
            href="https://rickandmortyapi.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            Rick and Morty API
          </a>
        </span>
      </li>
    </ul>
  );
}

export function AboutPage() {
  return (
    <article className="editorial-page" aria-labelledby="about-heading">
      <header className="editorial-header">
        <span className="editorial-kicker">RS School React Task 2</span>
        <h1 id="about-heading" className="editorial-title">
          About Character Catalog
        </h1>
        <p className="editorial-lead">
          A single-page application for browsing Rick and Morty characters with URL-driven
          pagination, search filtering, and nested master-detail routing built with React Router.
        </p>
      </header>

      <section className="editorial-section">
        <h2>Author &amp; Course</h2>
        <p>
          Created as part of the{' '}
          <a
            href="https://rs.school/courses/reactjs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            RS School React Course
          </a>{' '}
          curriculum to practice client-side routing, nested layouts, URL state synchronization, and
          automated testing.
        </p>
        <AboutAuthorList />
      </section>

      <section className="editorial-section">
        <h2>Routing Architecture</h2>
        <p>
          Built with React Router Data mode and a hybrid URL schema: pagination and search live in
          query parameters (<code>?page=1&amp;search=rick</code>) while the selected character is a
          dynamic route parameter (<code>/characters/:id</code>) rendered inside a nested{' '}
          <code>Outlet</code> beside the list.
        </p>
        <div>
          <Link to="/characters?page=1" className="btn btn-primary">
            Open Catalog
          </Link>
        </div>
      </section>
    </article>
  );
}
