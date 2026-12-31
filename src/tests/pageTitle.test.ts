import { describe, expect, it } from 'vitest';
import { SITE_TITLE, formatDocumentTitle } from '../lib/useDocumentTitle';

describe('document titles', () => {
  it('keeps the site title on the home route', () => {
    expect(formatDocumentTitle()).toBe(SITE_TITLE);
    expect(SITE_TITLE).toContain('پایتون بریکس');
  });

  it('prefixes page titles with the page name', () => {
    expect(formatDocumentTitle('آزمایشگاه پایتون')).toBe('آزمایشگاه پایتون — پایتون بریکس');
    expect(formatDocumentTitle('درس نمونه')).toBe('درس نمونه — پایتون بریکس');
  });
});
