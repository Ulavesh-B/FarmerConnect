import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORY_LABELS,
  DISTRICT_LABELS,
  EN_TRANSLATIONS,
  LANGUAGES,
  TRANSLATIONS,
  type LanguageCode,
  type TranslationKey,
} from '../data/translations';

const LANG_STORAGE_KEY = 'farmerconnect_lang';

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  tCategory: (category: string) => string;
  tDistrict: (district: string) => string;
  tUnit: (unit: string) => string;
  tStatus: (status: string) => string;
  tRole: (role: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadLang(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(loadLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (code: LanguageCode) => {
    setLangState(code);
  };

  const t = (key: TranslationKey, vars?: Record<string, string | number>): string => {
    const dict = TRANSLATIONS[lang];
    let str = dict[key] ?? EN_TRANSLATIONS[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }
    return str;
  };

  const tCategory = (category: string): string => CATEGORY_LABELS[lang][category] ?? category;

  const tDistrict = (district: string): string => DISTRICT_LABELS[lang][district] ?? district;

  const tUnit = (unit: string): string => {
    if (unit === 'kg') return t('unit_kg');
    if (unit === 'quintal') return t('unit_quintal');
    return unit;
  };

  const tStatus = (status: string): string => {
    const key = `status_${status}` as TranslationKey;
    return key in EN_TRANSLATIONS ? t(key) : status.replace('_', ' ');
  };

  const tRole = (role: string): string => {
    const key = `role_${role}` as TranslationKey;
    return key in EN_TRANSLATIONS ? t(key) : role;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tCategory, tDistrict, tUnit, tStatus, tRole }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
