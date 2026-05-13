import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ContactContent } from '@/components/ContactContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalUrl = getLocaleUrl('/contact', locale);

  return {
    title: t('contactTitle'),
    description: t('contactDesc'),
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflang('/contact'),
    },
    openGraph: {
      title: t('contactTitle'),
      description: t('contactDesc'),
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
  };
}

const contactJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact Gozy Travel',
  description: 'Get in touch with the Gozy Travel team — available 24/7 to assist with your travel bookings.',
  url: 'https://gozytravel.com/contact',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: 'https://gozytravel.com/contact' },
    ],
  },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactJsonLd} />
      <ContactContent />
    </>
  );
}
