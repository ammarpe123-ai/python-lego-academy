import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useProgress } from '../lib/ProgressProvider';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/curriculum', label: 'Curriculum' },
  { to: '/lab', label: 'Python Lab' },
  { to: '/progress', label: 'Progress' },
  { to: '/about', label: 'About' },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const location = useLocation();
  const { storageMode, storageReason, notice, dismissNotice } = useProgress();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMenuOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Python Bricks home">
            <Logo />
          </Link>

          <button
            ref={toggleRef}
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="nav-toggle-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          </button>

          <nav
            id="primary-navigation"
            className={`primary-nav${menuOpen ? ' is-open' : ''}`}
            aria-label="Primary"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {(storageMode === 'memory' || notice) && (
        <div className="storage-banner" role="status">
          <div className="container storage-banner-inner">
            <p>
              {storageMode === 'memory'
                ? `Progress will be kept for this tab only. ${storageReason ?? 'Browser storage is unavailable.'}`
                : notice}
            </p>
            {notice && (
              <button type="button" className="text-button" onClick={dismissNotice}>
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      <main id="main" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Logo />
            <p className="footer-note">
              An independent, browser-first Python learning platform. No backend, no account, no
              tracking.
            </p>
          </div>
          <div>
            <h2 className="footer-heading">Learn</h2>
            <ul className="footer-links">
              <li>
                <Link to="/curriculum">12-book curriculum</Link>
              </li>
              <li>
                <Link to="/lab">Python Lab</Link>
              </li>
              <li>
                <Link to="/progress">Progress and skills</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-heading">Project</h2>
            <ul className="footer-links">
              <li>
                <Link to="/about">About and limitations</Link>
              </li>
              <li>
                <a
                  href="https://github.com/ammarpe123-ai/python-lego-academy"
                  target="_blank"
                  rel="noreferrer"
                >
                  Source and docs
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container footer-legal">
          <p>
            Python is a trademark of the Python Software Foundation. This project is not affiliated
            with the LEGO Group and uses no LEGO marks, assets, or trade dress.
          </p>
          <p>Content is original and licensed under CC BY 4.0. Code is MIT licensed.</p>
        </div>
      </footer>
    </div>
  );
}
