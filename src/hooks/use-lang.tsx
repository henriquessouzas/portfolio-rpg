import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { dict, type Lang, type Dict } from '@/lib/i18n';

type LangContextValue = { lang: Lang; t: Dict; toggleLang: () => void };

// Outside a provider (isolated components, tests) fall back to Portuguese.
const LangContext = createContext<LangContextValue>({
  lang: 'pt',
  t: dict.pt as Dict,
  toggleLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem('lang');
      if (stored === 'pt' || stored === 'en') return stored;
    } catch { /* ignore */ }
    return 'pt';
  });

  function toggleLang() {
    const next: Lang = lang === 'pt' ? 'en' : 'pt';
    setLang(next);
    try { localStorage.setItem('lang', next); } catch { /* ignore */ }
  }

  // Keep <html lang> in sync for screen readers and hyphenation.
  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, t: dict[lang] as Dict, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
