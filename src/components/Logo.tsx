import { ui } from '../i18n/fa';

export function Logo() {
  return (
    <span className="logo" aria-label={ui.brandName}>
      <svg
        className="logo-mark"
        viewBox="0 0 48 48"
        role="img"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="4" y="26" width="18" height="18" rx="3" fill="#ffd43b" />
        <rect x="26" y="10" width="18" height="18" rx="3" fill="#3776ab" />
        <rect x="26" y="32" width="18" height="12" rx="3" fill="#7fd1ff" />
        <circle cx="10" cy="26" r="2.5" fill="#ffd43b" />
        <circle cx="32" cy="10" r="2.5" fill="#3776ab" />
        <circle cx="32" cy="32" r="2.5" fill="#7fd1ff" />
      </svg>
      <span className="logo-text">
        <span className="logo-title">{ui.brandName}</span>
        <span className="logo-tagline">{ui.brandTagline}</span>
      </span>
    </span>
  );
}
