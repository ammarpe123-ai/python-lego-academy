import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function NotFound() {
  useDocumentTitle('صفحه پیدا نشد');
  return (
    <div className="page">
      <div className="container narrow not-found">
        <span className="eyebrow">۴۰۴</span>
        <h1>این آجر در دیوار نیست.</h1>
        <p>
          صفحه یا درسی که خواستی وجود ندارد. ممکن است نامش عوض شده باشد یا پیوند ناقص باشد.
        </p>
        <div className="button-row">
          <Link className="button button-primary" to="/curriculum">
            دیدن برنامهٔ درسی
          </Link>
          <Link className="button button-secondary" to="/">
            بازگشت به خانه
          </Link>
        </div>
      </div>
    </div>
  );
}
