export type Lang = 'is' | 'en';

// A saved choice wins. Otherwise Icelandic if any browser language is Icelandic (or none is given), else English.
export function detectLanguage(saved: string | null, browserLangs: readonly string[]): Lang {
  if (saved === 'is' || saved === 'en') return saved;
  if (browserLangs.length === 0) return 'is';
  return browserLangs.some((l) => l.toLowerCase().split('-')[0] === 'is') ? 'is' : 'en';
}
