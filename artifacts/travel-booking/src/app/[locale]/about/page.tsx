import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AboutContent } from '@/components/AboutContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/about', locale);

  return {
    title: t('aboutTitle'),
    description: t('aboutDesc'),
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/about'),
    },
    openGraph: {
      title: t('aboutTitle'),
      description: t('aboutDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
  };
}

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About Gozy Travel',
  description: 'Gozy Travel is a premium multilingual travel booking platform for flights and hotels worldwide.',
  url: 'https://gozytravel.com/about',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'About', item: 'https://gozytravel.com/about' },
    ],
  },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <AboutContent />
    </>
  );
}
