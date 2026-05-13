import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { HomeClient } from '@/components/HomeClient';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/', locale);

  return {
    title: t('homeTitle'),
    description: t('homeDesc'),
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/'),
    },
    openGraph: {
      title: t('homeTitle'),
      description: t('homeDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [
        {
          url: `${BASE_URL}/opengraph.jpg`,
          width: 1200,
          height: 630,
          alt: 'Gozy Travel — Find Your Perfect Journey',
        },
      ],
    },
  };
}

export default function HomePage() {
  return <HomeClient />;
}
