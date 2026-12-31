import { useEffect } from 'react';

export const SITE_TITLE = 'پایتون بریکس — ذهنت را بساز، آجر به آجر.';

export function formatDocumentTitle(pageTitle?: string): string {
  return pageTitle ? `${pageTitle} — پایتون بریکس` : SITE_TITLE;
}

export function useDocumentTitle(pageTitle?: string): void {
  useEffect(() => {
    document.title = formatDocumentTitle(pageTitle);
  }, [pageTitle]);
}
