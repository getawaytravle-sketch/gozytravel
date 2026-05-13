import type { Metadata } from 'next';
import { HelpCenterContent } from '@/components/HelpCenterContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'مركز المساعدة | Gozy Travel' : 'Help Center | Gozy Travel';
  const description = isAr
    ? 'أجوبة على أسئلتك حول الحجوزات والإلغاءات والاسترداد ودعم السفر مع Gozy Travel.'
    : 'Find answers to common questions about bookings, cancellations, refunds, and travel support on Gozy Travel.';
  const canonicalUrl = getLocaleUrl('/help', locale);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl, languages: getHreflang('/help') },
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
  '@type': 'FAQPage',
  name: 'Gozy Travel Help Center',
  url: 'https://gozytravel.com/help',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Help Center', item: 'https://gozytravel.com/help' },
    ],
  },
};

export default function HelpPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <HelpCenterContent />
    </>
  );
}
