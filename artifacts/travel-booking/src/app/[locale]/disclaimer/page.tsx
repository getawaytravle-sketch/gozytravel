import type { Metadata } from 'next';
import { DisclaimerContent } from '@/components/DisclaimerContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'إخلاء المسؤولية والإشعار القانوني | Gozy Travel' : 'Disclaimer & Legal Notice | Gozy Travel';
  const description = isAr
    ? 'إفصاحات قانونية مهمة حول دور Gozy Travel بوصفها منصة مقارنة سفر مستقلة وليست مزودًا مباشرًا.'
    : 'Important legal disclosures about Gozy Travel\'s role as an independent travel comparison platform — not a direct travel provider.';
  const canonicalUrl = getLocaleUrl('/disclaimer', locale);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl, languages: getHreflang('/disclaimer') },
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
  name: 'Gozy Travel Disclaimer & Legal Notice',
  url: 'https://gozytravel.com/disclaimer',
  description: 'Legal disclaimer for Gozy Travel — independent travel comparison platform.',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Disclaimer', item: 'https://gozytravel.com/disclaimer' },
    ],
  },
};

export default function DisclaimerPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <DisclaimerContent />
    </>
  );
}
