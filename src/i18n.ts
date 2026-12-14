import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { detectLanguage, type Lang } from './lib/language';
import { readStorage, writeStorage } from './lib/storage';

import translationEN from './translations/en.json';
import translationIS from './translations/is.json';
import artWalkOneIS from './translations/artwalkone_is.json';
import artWalkTwoIS from './translations/artwalktwo_is.json';
import artWalkThreeIS from './translations/artwalkthree_is.json';
import artWalkFourIS from './translations/artwalkfour_is.json';
import beachWalks from './translations/beachwalks.json';
import running from './translations/running.json';
import bike from './translations/bike.json';

const resources = {
  en: { translation: translationEN },
  is: {
    translation: {
      ...translationIS,
      ...artWalkOneIS,
      ...artWalkTwoIS,
      ...artWalkThreeIS,
      ...artWalkFourIS,
      ...beachWalks,
      ...running,
      ...bike,
    },
  },
};

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});

i18n.use(initReactI18next).init({
  lng: detectLanguage(readStorage('lang'), navigator.languages ?? []),
  supportedLngs: ['is', 'en'],
  fallbackLng: 'is',
  debug: false,
  resources,
  interpolation: { escapeValue: false },
});

export function setLanguage(lang: Lang): void {
  void i18n.changeLanguage(lang);
  writeStorage('lang', lang);
}

export default i18n;
