import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import en from './locales/en.json';
import mg from './locales/mg.json';

const language = typeof window === 'undefined'
  ? 'fr'
  : window.localStorage.getItem('novamarket-language') || 'fr';

void i18n.use(initReactI18next).init({
  resources: {
    fr: { common: fr.common, home: fr.home, account: fr.account, catalog: fr.catalog, checkout: fr.checkout, orders: fr.orders, legacy: fr.legacy },
    en: { common: en.common, home: en.home, account: en.account, catalog: en.catalog, checkout: en.checkout, orders: en.orders, legacy: en.legacy },
    mg: { common: mg.common, home: mg.home, account: mg.account, catalog: mg.catalog, checkout: mg.checkout, orders: mg.orders, legacy: mg.legacy },
  },
  ns: ['common', 'home', 'account', 'catalog', 'checkout', 'orders', 'legacy'],
  defaultNS: 'common',
  fallbackNS: ['legacy'],
  lng: language,
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
  returnNull: false,
});

i18n.on('languageChanged', (nextLanguage) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('novamarket-language', nextLanguage);
    document.documentElement.lang = nextLanguage;
  }
});

if (typeof document !== 'undefined') document.documentElement.lang = language;

export default i18n;
