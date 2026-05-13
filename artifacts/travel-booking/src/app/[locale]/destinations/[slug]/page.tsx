import type { Metadata } from 'next';
import { DestinationClient } from '@/components/DestinationClient';
import { JsonLd } from '@/components/JsonLd';
import {
  DESTINATION_SEO,
  getDestinationTitle,
  getDestinationDescription,
  getLocaleUrl,
  getHreflang,
} from '@/lib/seoData';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return Object.keys(DESTINATION_SEO).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = DESTINATION_SEO[slug];
  const title = getDestinationTitle(slug, locale);
  const description = getDestinationDescription(slug, locale);
  const canonicalUrl = getLocaleUrl(`/destinations/${slug}`, locale);
  const image = data?.image ?? '/opengraph.jpg';

  return {
    title,
    description,
    keywords: data?.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang(`/destinations/${slug}`),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'website',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function DestinationPage({ params }: Props) {
  const { slug, locale } = await params;
  const data = DESTINATION_SEO[slug];

  const jsonLd = data
    ? {
        '@context': 'https://schema.org',
        '@type': 'TouristDestination',
        name: locale === 'ar' ? data.country.ar : data.country.en,
        description: getDestinationDescription(slug, locale),
        url: getLocaleUrl(`/destinations/${slug}`, locale),
        image: data.image,
        touristType: ['Leisure', 'Business', 'Adventure', 'Family'],
      }
    : null;

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <DestinationClient slug={slug} />
    </>
  );
}
