import { useTranslation } from 'react-i18next';
import { setLanguage } from '../i18n';
import type { Lang } from '../lib/language';
import logo from '../assets/logo.svg';
import './Header.css';

// Language names in their own language, so they aren't translated.
const LANGUAGES: [Lang, string][] = [
  ['is', 'Íslenska'],
  ['en', 'English'],
];

export default function Header() {
  const { t, i18n } = useTranslation();
  return (
    <header className="Header">
      <img className="Header__logo" src={logo} alt="Akranes" width={27} height={36} />
      <h1 className="Header__title">{t('title')}</h1>
      <div className="Header__lang" role="group" aria-label={t('language')}>
        {LANGUAGES.map(([lang, name]) => (
          <button
            key={lang}
            type="button"
            className="Header__langButton"
            lang={lang}
            title={name}
            aria-pressed={i18n.resolvedLanguage === lang}
            onClick={() => setLanguage(lang)}
          >
            {lang.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}
