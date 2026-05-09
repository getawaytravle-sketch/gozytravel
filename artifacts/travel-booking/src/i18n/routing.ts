import { defineRouting } from 'next-intl/routing';

export const localeNames: Record<string, { nativeName: string; flag: string; dir: 'rtl' | 'ltr' }> = {
  ar: { nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  en: { nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
  tr: { nativeName: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
  fr: { nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
  es: { nativeName: 'Español', flag: '🇪🇸', dir: 'ltr' },
  de: { nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  ru: { nativeName: 'Русский', flag: '🇷🇺', dir: 'ltr' },
  zh: { nativeName: '中文', flag: '🇨🇳', dir: 'ltr' },
};

export const RTL_LOCALES = ['ar'];

export const routing = defineRouting({
  locales: ['ar', 'en', 'tr', 'fr', 'es', 'de', 'ru', 'zh'],
  defaultLocale: 'ar',
  localePrefix: 'as-needed',
});
