export type Lang = 'is' | 'en';

// A saved choice wins. Otherwise the site is in Icelandic, whatever the browser's language.
export function detectLanguage(saved: string | null): Lang {
  return saved === 'en' ? 'en' : 'is';
}
