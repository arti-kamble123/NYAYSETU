import React, { createContext, useContext, useState, useEffect } from 'react';
import enTranslations from './en.json';
import hiTranslations from './hi.json';
import mrTranslations from './mr.json';

const LOCALE_STORAGE_KEY = 'nyaysetu_selected_locale';

const translationsMap = {
  en: enTranslations,
  hi: hiTranslations,
  mr: mrTranslations,
};

export const LANGUAGES = [
  {
    code: 'mr',
    scriptChar: 'म',
    title: { mr: 'मराठी', hi: 'मराठी', en: 'Marathi' },
    sub: {
      mr: 'न्यायालयीन व विधी तंत्रज्ञान',
      hi: 'न्यायिक एवं विधिक प्रौद्योगिकी',
      en: 'Judicial & Legal Technology',
    },
  },
  {
    code: 'hi',
    scriptChar: 'अ',
    title: { mr: 'हिंदी', hi: 'हिंदी', en: 'Hindi' },
    sub: {
      mr: 'विधिक तंत्रज्ञान मंच',
      hi: 'विधिक प्रौद्योगिकी मंच',
      en: 'Legal Technology Platform',
    },
  },
  {
    code: 'en',
    scriptChar: 'A',
    title: { mr: 'इंग्रजी', hi: 'अंग्रेज़ी', en: 'English' },
    sub: {
      mr: 'भारतीय विधी तंत्रज्ञान व्यवस्था',
      hi: 'भारतीय विधिक प्रौद्योगिकी तंत्र',
      en: 'Indian Legal Technology Ecosystem',
    },
  },
];

const LanguageContext =
  globalThis.__NYAYSETU_LANGUAGE_CONTEXT__ ||
  (globalThis.__NYAYSETU_LANGUAGE_CONTEXT__ = createContext(null));

export function LanguageProvider({ children }) {
  const [currentLocale, setCurrentLocale] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && ['en', 'hi', 'mr'].includes(saved)) {
        return saved;
      }
    } catch (_) {}
    return 'en';
  });

  const setLanguage = (langCode) => {
    if (['en', 'hi', 'mr'].includes(langCode)) {
      setCurrentLocale(langCode);
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, langCode);
      } catch (_) {}
    }
  };

  const t = (key, fallbackOrParams = {}, paramsObj = {}) => {
    let fallback = key;
    let params = {};
    if (typeof fallbackOrParams === 'string') {
      fallback = fallbackOrParams;
      params = paramsObj || {};
    } else if (fallbackOrParams && typeof fallbackOrParams === 'object') {
      params = fallbackOrParams;
    }

    const currentDict = translationsMap[currentLocale] || translationsMap.en;
    let text = currentDict?.[key] ?? translationsMap.en?.[key] ?? fallback;

    // Replace variables in format {varName}
    if (params && typeof params === 'object') {
      Object.keys(params).forEach((paramKey) => {
        text = String(text).replace(new RegExp(`\\{${paramKey}\\}`, 'g'), params[paramKey]);
      });
    }
    return text;
  };

  useEffect(() => {
    document.documentElement.lang = currentLocale;
  }, [currentLocale]);

  const value = {
    currentLocale,
    setLanguage,
    t,
    languages: LANGUAGES,
    isDevanagari: currentLocale === 'hi' || currentLocale === 'mr',
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
