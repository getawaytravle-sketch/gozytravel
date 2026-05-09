'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type CurrencyCode = 'SAR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'KWD' | 'QAR';

interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  nameAr: string;
  nameEn: string;
  rateFromUSD: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'SAR', symbol: 'ر.س', nameAr: 'ريال سعودي', nameEn: 'Saudi Riyal', rateFromUSD: 3.75 },
  { code: 'AED', symbol: 'د.إ', nameAr: 'درهم إماراتي', nameEn: 'UAE Dirham', rateFromUSD: 3.67 },
  { code: 'KWD', symbol: 'د.ك', nameAr: 'دينار كويتي', nameEn: 'Kuwaiti Dinar', rateFromUSD: 0.31 },
  { code: 'QAR', symbol: 'ر.ق', nameAr: 'ريال قطري', nameEn: 'Qatari Riyal', rateFromUSD: 3.64 },
  { code: 'USD', symbol: '$', nameAr: 'دولار أمريكي', nameEn: 'US Dollar', rateFromUSD: 1 },
  { code: 'EUR', symbol: '€', nameAr: 'يورو', nameEn: 'Euro', rateFromUSD: 0.92 },
  { code: 'GBP', symbol: '£', nameAr: 'جنيه إسترليني', nameEn: 'British Pound', rateFromUSD: 0.79 },
];

const CURRENCY_BY_LOCALE: Record<string, CurrencyCode> = {
  ar: 'SAR',
  en: 'USD',
  tr: 'USD',
  fr: 'EUR',
  de: 'EUR',
  es: 'EUR',
  ru: 'USD',
  zh: 'USD',
};

interface CurrencyContextType {
  currency: CurrencyInfo;
  setCurrencyCode: (code: CurrencyCode) => void;
  formatPrice: (usdPrice: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children, locale }: { children: React.ReactNode; locale?: string }) {
  const localeDefault = (locale && CURRENCY_BY_LOCALE[locale]) || 'SAR';
  const [currencyCode, setCurrencyCodeState] = useState<CurrencyCode>(localeDefault);

  useEffect(() => {
    const stored = localStorage.getItem('skybook_currency') as CurrencyCode;
    if (stored && CURRENCIES.find(c => c.code === stored)) {
      setCurrencyCodeState(stored);
    }
  }, []);

  const setCurrencyCode = (code: CurrencyCode) => {
    setCurrencyCodeState(code);
    localStorage.setItem('skybook_currency', code);
  };

  const currency = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0];

  const formatPrice = (usdPrice: number): string => {
    const converted = Math.round(usdPrice * currency.rateFromUSD);
    return `${converted.toLocaleString()} ${currency.symbol}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrencyCode, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
}
