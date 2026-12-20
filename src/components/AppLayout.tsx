import { Link, NavLink, Outlet } from 'react-router';

function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to="/characters?page=1" className="brand-link">
          Character Catalog
        </Link>

        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/characters" className="nav-link">
            Catalog
          </NavLink>
          <NavLink to="/about" className="nav-link">
            About
          </NavLink>
        </nav>

        <a
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noopener noreferrer"
          className="header-action"
        >
          RS School
        </a>
      </div>
    </header>
  );
}

function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span>Character Catalog · Rick and Morty API</span>
        <div className="footer-links">
          <Link to="/about" className="footer-link">
            About
          </Link>
          <a
            href="https://rickandmortyapi.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
}

export function AppLayout() {
  return (
    <div className="app-shell">
      <AppHeader />

      <main className="app-main">
        <Outlet />
      </main>

      <AppFooter />
    </div>
  );
}
