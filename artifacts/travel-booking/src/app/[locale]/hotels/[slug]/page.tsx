import type { Metadata } from 'next';
import { HotelDetailClient } from '@/components/HotelDetailClient';
import { JsonLd } from '@/components/JsonLd';
import {
  HOTEL_SEO,
  ALL_LOCALES,
  getHotelTitle,
  getHotelDescription,
  getLocaleUrl,
  getHreflang,
} from '@/lib/seoData';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return Object.keys(HOTEL_SEO).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = HOTEL_SEO[slug];
  const title = getHotelTitle(slug, locale);
  const description = getHotelDescription(slug, locale);
  const canonicalUrl = getLocaleUrl(`/hotels/${slug}`, locale);
  const image = data?.image ?? '/opengraph.jpg';

  return {
    title,
    description,
    keywords: data?.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang(`/hotels/${slug}`),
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

export default async function HotelDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const data = HOTEL_SEO[slug];

  const jsonLd = data
    ? {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: locale === 'ar' ? data.name.ar : data.name.en,
        description: getHotelDescription(slug, locale),
        url: getLocaleUrl(`/hotels/${slug}`, locale),
        image: data.image,
        address: {
          '@type': 'PostalAddress',
          addressLocality: locale === 'ar' ? data.city.ar : data.city.en,
        },
        starRating: {
          '@type': 'Rating',
          ratingValue: String(data.stars),
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(data.rating),
          reviewCount: String(data.reviewCount),
          bestRating: '5',
        },
        priceRange: `$${data.price}+`,
      }
    : null;

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <HotelDetailClient slug={slug} />
    </>
  );
}
