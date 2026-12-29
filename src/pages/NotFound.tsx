import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="page">
      <div className="container narrow not-found">
        <span className="eyebrow">404</span>
        <h1>This brick is not in the wall.</h1>
        <p>
          The page or lesson you requested does not exist. It may have been renamed, or the link
          may be incomplete.
        </p>
        <div className="button-row">
          <Link className="button button-primary" to="/curriculum">
            Browse the curriculum
          </Link>
          <Link className="button button-secondary" to="/">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
