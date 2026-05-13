import type { Metadata } from 'next';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';
import { JsonLd } from '@/components/JsonLd';
import { getLocaleUrl, getHreflang, BASE_URL } from '@/lib/seoData';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'سياسة الخصوصية | Gozy Travel' : 'Privacy Policy | Gozy Travel';
  const description = isAr
    ? 'تعرّف على كيفية جمع Gozy Travel لبياناتك واستخدامها وحمايتها وفقًا لنظام حماية البيانات الشخصية السعودي.'
    : 'Learn how Gozy Travel collects, uses, and protects your data in compliance with Saudi PDPL and international privacy standards.';
  const canonicalUrl = getLocaleUrl('/privacy', locale);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl, languages: getHreflang('/privacy') },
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
  name: 'Gozy Travel Privacy Policy',
  url: 'https://gozytravel.com/privacy',
  description: 'Privacy Policy for Gozy Travel — compliant with Saudi PDPL.',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://gozytravel.com' },
      { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: 'https://gozytravel.com/privacy' },
    ],
  },
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <PrivacyPolicyContent />
    </>
  );
}
