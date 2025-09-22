import React, { createContext, useState, useContext, useCallback, useMemo } from 'react';
import { translations } from '../locales';

type Locale = 'en' | 'ta';
type TranslationKeys = keyof typeof translations.en;

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKeys, replacements?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>('en');

  const t = useCallback((key: TranslationKeys, replacements?: Record<string, string | number>): string => {
    // FIX: Safely access translations by casting the locale-specific object. This resolves a potential type error where TypeScript
    // cannot guarantee that a key from the English translations (`TranslationKeys`) exists on other locale objects (e.g., Tamil).
    // Such underlying type errors can sometimes cause misleading JSX parsing failures.
    let text = (translations[locale] as Record<string, string>)[key] || translations.en[key];

    if (typeof text !== 'string') {
      console.warn(`Translation key "${key}" not found for locale "${locale}".`);
      return key;
    }

    if (replacements) {
      Object.entries(replacements).forEach(([rKey, value]) => {
        text = text.replace(`{${rKey}}`, String(value));
      });
    }

    return text;
  }, [locale]);
  
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  // FIX: Replaced JSX syntax with React.createElement to be compatible with a .ts file extension.
  // The original JSX was causing a parsing error because the file was not a .tsx file.
  return React.createElement(LocaleContext.Provider, { value }, children);
};

export const useLocale = (): LocaleContextType => {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
};
