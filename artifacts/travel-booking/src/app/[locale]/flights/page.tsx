import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FlightsClient } from '@/components/FlightsClient';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/flights', locale);

  return {
    title: t('flightsTitle'),
    description: t('flightsDesc'),
    keywords: [
      'cheap flights', 'flight search', 'book flights online', 'compare flights',
      'flights Saudi Arabia', 'flights Dubai', 'flights Gulf', 'international flights',
      'رحلات جوية', 'حجز طيران', 'أرخص رحلات', 'طيران دولي',
    ],
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/flights'),
    },
    openGraph: {
      title: t('flightsTitle'),
      description: t('flightsDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('flightsTitle'),
      description: t('flightsDesc'),
    },
  };
}

const flightsJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Search Flights — Gozy Travel',
  description: 'Search and compare flights to Saudi Arabia, the Gulf, and worldwide destinations.',
  url: 'https://gozytravel.com/flights',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Flights', item: 'https://gozytravel.com/flights' },
    ],
  },
};

export default function FlightsPage() {
  return (
    <>
      <JsonLd data={flightsJsonLd} />
      <FlightsClient />
    </>
  );
}
