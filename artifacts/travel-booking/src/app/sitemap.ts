import type { MetadataRoute } from 'next';
import { BASE_URL, ALL_LOCALES, DEFAULT_LOCALE, DESTINATION_SEO, HOTEL_SEO } from '@/lib/seoData';

function localeUrl(path: string, locale: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  return `${BASE_URL}${prefix}${path}`;
}

const STATIC_PAGES = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' as const },
  { path: '/flights', priority: 0.9, changeFrequency: 'daily' as const },
  { path: '/hotels', priority: 0.9, changeFrequency: 'daily' as const },
  { path: '/destinations', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' as const },
  { path: '/contact', priority: 0.4, changeFrequency: 'monthly' as const },
  { path: '/help', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' as const },
  { path: '/terms', priority: 0.3, changeFrequency: 'monthly' as const },
  { path: '/disclaimer', priority: 0.3, changeFrequency: 'monthly' as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of ALL_LOCALES) {
    for (const page of STATIC_PAGES) {
      entries.push({
        url: localeUrl(page.path, locale),
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
      });
    }
  }

  for (const slug of Object.keys(DESTINATION_SEO)) {
    for (const locale of ALL_LOCALES) {
      entries.push({
        url: localeUrl(`/destinations/${slug}`, locale),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.9,
      });
    }
  }

  for (const slug of Object.keys(HOTEL_SEO)) {
    for (const locale of ALL_LOCALES) {
      entries.push({
        url: localeUrl(`/hotels/${slug}`, locale),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    }
  }

  return entries;
}
