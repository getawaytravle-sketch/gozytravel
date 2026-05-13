import type { Metadata } from 'next';
import { TermsContent } from '@/components/TermsContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'الشروط والأحكام | Gozy Travel' : 'Terms & Conditions | Gozy Travel';
  const description = isAr
    ? 'اقرأ الشروط والأحكام الكاملة لمنصة Gozy Travel — القانون الحاكم: المملكة العربية السعودية.'
    : 'Read the full Terms & Conditions for using Gozy Travel — governed by the laws of the Kingdom of Saudi Arabia.';
  const canonicalUrl = getLocaleUrl('/terms', locale);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl, languages: getHreflang('/terms') },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'website',
      images: [{ url: `${BASE_URL}/opengraph.jpg`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Gozy Travel Terms & Conditions',
  url: 'https://gozytravel.com/terms',
  description: 'Terms and Conditions for Gozy Travel — governed by Saudi Arabian law.',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Terms & Conditions', item: 'https://gozytravel.com/terms' },
    ],
  },
};

export default function TermsPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <TermsContent />
    </>
  );
}
