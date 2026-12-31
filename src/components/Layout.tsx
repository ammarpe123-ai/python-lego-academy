import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useProgress } from '../lib/ProgressProvider';
import { ui } from '../i18n/fa';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/curriculum', label: ui.nav.curriculum },
  { to: '/lab', label: ui.nav.lab },
  { to: '/progress', label: ui.nav.progress },
  { to: '/about', label: ui.nav.about },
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
    const navigation = document.getElementById('primary-navigation');

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key !== 'Tab' || !navigation) return;
      const focusable = [
        toggleRef.current,
        ...Array.from(
          navigation.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        ),
      ].filter(
        (element): element is HTMLElement =>
          element !== null && element.offsetParent !== null,
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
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
        {ui.skipToMain}
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label={`${ui.brandName} — خانه`}>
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
            <span className="sr-only">{menuOpen ? 'بستن منو' : 'باز کردن منو'}</span>
          </button>

          <nav
            id="primary-navigation"
            className={`primary-nav${menuOpen ? ' is-open' : ''}`}
            aria-label="ناوبری اصلی"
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
              {notice ??
                (storageMode === 'memory'
                  ? `${ui.storage.memoryBanner} ${
                      storageReason ?? 'ذخیره‌سازی مرورگر در دسترس نیست.'
                    }`
                  : '')}
            </p>
            {notice && (
              <button type="button" className="text-button" onClick={dismissNotice}>
                {ui.storage.dismiss}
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
              یک پلتفرم مستقل و مرورگرمحور برای یادگیری پایتون. بدون بک‌اند، بدون حساب کاربری و
              بدون ردیابی.
            </p>
          </div>
          <div>
            <h2 className="footer-heading">{ui.footer.learn}</h2>
            <ul className="footer-links">
              <li>
                <Link to="/curriculum">{ui.footer.curriculum}</Link>
              </li>
              <li>
                <Link to="/lab">{ui.footer.lab}</Link>
              </li>
              <li>
                <Link to="/progress">{ui.footer.progress}</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-heading">{ui.footer.project}</h2>
            <ul className="footer-links">
              <li>
                <Link to="/about">{ui.footer.about}</Link>
              </li>
              <li>
                <a
                  href="https://github.com/ammarpe123-ai/python-lego-academy"
                  target="_blank"
                  rel="noreferrer"
                >
                  {ui.footer.source}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container footer-legal">
          <p>{ui.footer.independence}</p>
          <p>{ui.footer.license}</p>
        </div>
      </footer>
    </div>
  );
}
