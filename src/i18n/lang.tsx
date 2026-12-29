import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Lang = 'de' | 'en';

export interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (de: string, en: string) => string;
}

const STORAGE_KEY = 'escape-rooms-lang';

function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    if (paramLang === 'de' || paramLang === 'en') {
      window.localStorage.setItem(STORAGE_KEY, paramLang);
      return paramLang;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'de' || saved === 'en') return saved;
    const nav = (window.navigator.language || 'en').toLowerCase();
    return nav.startsWith('de') ? 'de' : 'en';
  } catch {
    return 'en';
  }
}

const LangContext = createContext<LangContextValue>({
  lang: 'de',
  setLang: () => {},
  toggleLang: () => {},
  t: (de) => de,
});

export const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(detectInitialLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang(lang === 'de' ? 'en' : 'de'),
      t: (de: string, en: string) => (lang === 'en' ? en : de),
    }),
    [lang]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
};

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export function pickLang<T>(lang: Lang, de: T, en: T): T {
  return lang === 'en' ? en : de;
}
