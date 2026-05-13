import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { HotelsClient } from '@/components/HotelsClient';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/hotels', locale);

  return {
    title: t('hotelsTitle'),
    description: t('hotelsDesc'),
    keywords: [
      'luxury hotels', 'hotel booking', 'best hotels', 'hotel deals', 'cheap hotels',
      'hotels Dubai', 'hotels Saudi Arabia', 'hotels Gulf', '5 star hotels',
      'فنادق فاخرة', 'حجز فندق', 'أفضل فنادق', 'فنادق دبي', 'فنادق السعودية',
    ],
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/hotels'),
    },
    openGraph: {
      title: t('hotelsTitle'),
      description: t('hotelsDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('hotelsTitle'),
      description: t('hotelsDesc'),
    },
  };
}

const hotelsJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Search Hotels — Gozy Travel',
  description: 'Find luxury hotels in Saudi Arabia, UAE, and worldwide destinations with Gozy Travel.',
  url: 'https://gozytravel.com/hotels',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Hotels', item: 'https://gozytravel.com/hotels' },
    ],
  },
};

export default function HotelsPage() {
  return (
    <>
      <JsonLd data={hotelsJsonLd} />
      <HotelsClient />
    </>
  );
}
