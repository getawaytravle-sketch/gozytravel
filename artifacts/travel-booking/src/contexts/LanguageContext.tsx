'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    flights: 'Flights',
    hotels: 'Hotels',
    destinations: 'Destinations',
    about: 'About',
    contact: 'Contact',
    search: 'Search',
    book_now: 'Book Now',
    view_deal: 'View Deal',
  },
  ar: {
    home: 'الرئيسية',
    flights: 'طيران',
    hotels: 'فنادق',
    destinations: 'وجهات',
    about: 'عنا',
    contact: 'اتصل بنا',
    search: 'بحث',
    book_now: 'احجز الآن',
    view_deal: 'عرض الصفقة',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const stored = localStorage.getItem('language') as Language;
    if (stored && (stored === 'en' || stored === 'ar')) {
      setLanguageState(stored);
      if (stored === 'ar') {
        document.documentElement.dir = 'rtl';
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
