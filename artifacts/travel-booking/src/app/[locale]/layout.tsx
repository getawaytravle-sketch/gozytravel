import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { routing, RTL_LOCALES } from '@/i18n/routing';
import { Providers } from '../providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Toaster } from 'sonner';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import { JsonLd } from '@/components/JsonLd';
import { BASE_URL, DEFAULT_LOCALE } from '@/lib/seoData';
import '../globals.css';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const canonicalBase = locale === DEFAULT_LOCALE ? BASE_URL : `${BASE_URL}/${locale}`;

  return {
    title: {
      default: 'Gozy Travel',
      template: '%s | Gozy Travel',
    },
    description: t('homeDesc'),
    metadataBase: new URL(BASE_URL),
    keywords: [
      'travel booking', 'cheap flights', 'hotel deals', 'flight search',
      'Gozy Travel', 'flights Saudi Arabia', 'Dubai hotels', 'Gulf travel',
      'حجز طيران', 'فنادق', 'سفر', 'رحلات', 'طيران رخيص',
    ],
    icons: {
      icon: [
        { url: '/favicon.png', type: 'image/png' },
      ],
      shortcut: '/favicon.png',
      apple: '/favicon.png',
    },
    openGraph: {
      siteName: 'Gozy Travel',
      type: 'website',
      locale: locale === 'ar' ? 'ar_SA' : locale === 'zh' ? 'zh_CN' : locale === 'ru' ? 'ru_RU' : `${locale}_${locale.toUpperCase()}`,
      images: [
        {
          url: `${BASE_URL}/opengraph.jpg`,
          width: 1200,
          height: 630,
          alt: 'Gozy Travel — Premium Flight & Hotel Booking',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@gozytravel',
      creator: '@gozytravel',
      images: [`${BASE_URL}/opengraph.jpg`],
    },
    alternates: {
      canonical: canonicalBase,
      languages: Object.fromEntries(
        routing.locales.map((l) => [
          l,
          l === DEFAULT_LOCALE ? BASE_URL : `${BASE_URL}/${l}`,
        ])
      ),
    },
    other: {
      'content-language': locale,
    },
  };
}

const travelAgencyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: 'Gozy Travel',
  url: BASE_URL,
  logo: `${BASE_URL}/images/gozy-logo.png`,
  image: `${BASE_URL}/opengraph.jpg`,
  description: 'Premium travel booking platform for flights and hotels worldwide — Saudi Arabia, Gulf, and international destinations.',
  email: 'support@gozytravel.com',
  sameAs: [
    'https://www.tiktok.com/@gozytravel',
    'https://www.instagram.com/gozytravel',
    'https://twitter.com/gozytravel',
    'https://www.youtube.com/@gozytravel',
  ],
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/flights?origin={origin}&destination={destination}`,
    },
    'query-input': 'required name=origin required name=destination',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Gozy Travel',
  url: BASE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/flights?destination={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const isRTL = RTL_LOCALES.includes(locale);

  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <JsonLd data={travelAgencyJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <NextIntlClientProvider messages={messages}>
          <Providers locale={locale}>
            <Navbar />
            <main className="flex-1 w-full pt-16">
              {children}
            </main>
            <Footer />
            <Toaster richColors position="top-center" />
            <AnalyticsTracker />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
