import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="not-found-page" aria-labelledby="not-found-heading">
      <span className="not-found-code tabular-nums">404</span>
      <h1 id="not-found-heading" className="not-found-title">
        Page not found
      </h1>
      <p className="not-found-text">
        The route you requested does not exist in this catalog. Check the address or return to the
        character list.
      </p>
      <Link to="/characters?page=1" className="btn btn-primary">
        Back to catalog
      </Link>
    </section>
  );
}
