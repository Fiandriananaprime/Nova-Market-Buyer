import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import i18n from '../i18n';

export type Language = 'fr' | 'en' | 'mg';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider = ({ children }: PropsWithChildren) => {
  const [language, setCurrentLanguage] = useState<Language>(
    (i18n.language as Language) || 'fr',
  );

  useEffect(() => {
    const syncLanguage = (nextLanguage: string) => {
      setCurrentLanguage(nextLanguage as Language);
    };

    i18n.on('languageChanged', syncLanguage);
    return () => i18n.off('languageChanged', syncLanguage);
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    void i18n.changeLanguage(nextLanguage);
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return context;
};
