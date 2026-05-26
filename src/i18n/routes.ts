// Single source of truth for localized slugs.
// Every page that exists in the site MUST appear here, in BOTH locales,
// with a self-referential + reciprocal hreflang derivable from this table.

export type Locale = 'pl' | 'en';
export const LOCALES: Locale[] = ['pl', 'en'];
export const DEFAULT_LOCALE: Locale = 'pl';

export type PageKey = 'home' | 'demo' | 'dashboard';

// Per-page, per-locale slug. Empty string = root index of that locale.
// "demo" uses the same slug in both locales — it reads as English in PL too.
export const ROUTES: Record<PageKey, Record<Locale, string>> = {
  home: { pl: '', en: '' },
  demo: { pl: 'demo', en: 'demo' },
  dashboard: { pl: 'panel', en: 'dashboard' },
};

/** Absolute path for a (pageKey, locale) pair. Always trailing-slashed. */
export function pathFor(pageKey: PageKey, locale: Locale): string {
  const slug = ROUTES[pageKey][locale];
  return slug === '' ? `/${locale}/` : `/${locale}/${slug}/`;
}

/** Reverse lookup — given a URL pathname, find its (pageKey, locale). Null if no match. */
export function resolveRoute(pathname: string): { pageKey: PageKey; locale: Locale } | null {
  const clean = pathname.replace(/\/+$/, '/').replace(/^\/+/, '/');
  for (const pageKey of Object.keys(ROUTES) as PageKey[]) {
    for (const locale of LOCALES) {
      if (pathFor(pageKey, locale) === clean) return { pageKey, locale };
    }
  }
  return null;
}

/** All localized variants of a single page, used by BaseLayout for hreflang emission. */
export function alternatesFor(pageKey: PageKey): Array<{ locale: Locale; path: string }> {
  return LOCALES.map((locale) => ({ locale, path: pathFor(pageKey, locale) }));
}
