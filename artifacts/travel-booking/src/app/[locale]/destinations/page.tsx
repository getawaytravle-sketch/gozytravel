import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DestinationsListClient } from '@/components/DestinationsListClient';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL, DESTINATION_SEO } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/destinations', locale);

  return {
    title: t('destinationsTitle'),
    description: t('destinationsDesc'),
    keywords: [
      'travel destinations', 'popular destinations', 'best places to visit',
      'Dubai travel', 'Bali travel', 'Tokyo travel', 'Paris travel', 'London travel',
      'Gulf destinations', 'Southeast Asia travel', 'Middle East travel',
      'وجهات سياحية', 'أفضل الوجهات', 'سفر دبي', 'سفر بالي', 'سفر باريس',
    ],
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/destinations'),
    },
    openGraph: {
      title: t('destinationsTitle'),
      description: t('destinationsDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('destinationsTitle'),
      description: t('destinationsDesc'),
    },
  };
}

const destinationSlugs = Object.keys(DESTINATION_SEO);

const destinationsJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Popular Travel Destinations — Gozy Travel',
  description: 'Explore 16 top travel destinations worldwide with Gozy Travel.',
  url: 'https://gozytravel.com/destinations',
  numberOfItems: destinationSlugs.length,
  itemListElement: destinationSlugs.map((slug, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: `https://gozytravel.com/destinations/${slug}`,
    name: DESTINATION_SEO[slug]?.titles?.en?.split('—')[0]?.trim() ?? slug,
  })),
};

export default function DestinationsPage() {
  return (
    <>
      <JsonLd data={destinationsJsonLd} />
      <DestinationsListClient />
    </>
  );
}
