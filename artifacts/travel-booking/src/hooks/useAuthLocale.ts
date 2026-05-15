'use client';

import { useState, useEffect } from 'react';
import { authMessages, type AuthMessages } from '@/lib/authMessages';

type Locale = 'ar' | 'en' | 'tr' | 'fr' | 'de' | 'es' | 'ru' | 'zh';
const SUPPORTED: Locale[] = ['ar', 'en', 'tr', 'fr', 'de', 'es', 'ru', 'zh'];
const RTL_LOCALES: Locale[] = ['ar'];

function getLocaleFromCookie(): Locale {
  if (typeof document === 'undefined') return 'ar';
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/);
  const raw = match?.[1] as Locale | undefined;
  return raw && SUPPORTED.includes(raw) ? raw : 'ar';
}

function getInitialLocale(): Locale {
  if (typeof document === 'undefined') return 'ar';
  const docLang = document.documentElement.lang as Locale;
  if (docLang && SUPPORTED.includes(docLang)) return docLang;
  return getLocaleFromCookie();
}

export function useAuthLocale(): {
  locale: Locale;
  isRTL: boolean;
  dir: 'rtl' | 'ltr';
  t: AuthMessages;
} {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    setLocale(getLocaleFromCookie());
  }, []);

  const isRTL = RTL_LOCALES.includes(locale);
  const dir = isRTL ? 'rtl' : 'ltr';
  const t = { ...(authMessages['en']!), ...(authMessages[locale] ?? {}) } as AuthMessages;

  return { locale, isRTL, dir, t };
}
