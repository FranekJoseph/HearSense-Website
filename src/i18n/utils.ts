import pl from './pl.json';
import en from './en.json';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './routes';

const DICTS: Record<Locale, Record<string, string>> = {
  pl: pl as Record<string, string>,
  en: en as Record<string, string>,
};

/** Extract the locale from a URL. Falls back to DEFAULT_LOCALE if no prefix found. */
export function getLocale(url: URL): Locale {
  const first = url.pathname.split('/').filter(Boolean)[0];
  if (first && (LOCALES as string[]).includes(first)) return first as Locale;
  return DEFAULT_LOCALE;
}

/**
 * Translate a flat dot-notation key for the given locale.
 * If a key is missing in the current locale, falls back to the default locale,
 * then to the raw key (so missing strings are visible during development).
 *
 * Supports `{name}` placeholder interpolation via the optional `vars` map.
 */
export function t(
  key: string,
  locale: Locale,
  vars?: Record<string, string | number>,
): string {
  const value =
    DICTS[locale]?.[key] ?? DICTS[DEFAULT_LOCALE]?.[key] ?? key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, name) =>
    name in vars ? String(vars[name]) : `{${name}}`,
  );
}

/** Return a `t`-bound to a fixed locale, for ergonomic component use. */
export function makeT(locale: Locale) {
  return (key: string, vars?: Record<string, string | number>) =>
    t(key, locale, vars);
}

/** The "other" locale, for the language switcher. */
export function otherLocale(locale: Locale): Locale {
  return locale === 'pl' ? 'en' : 'pl';
}
