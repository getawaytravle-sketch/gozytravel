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

  return {
    title: {
      default: 'Gozy Travel',
      template: '%s | Gozy Travel',
    },
    description: t('homeDesc'),
    metadataBase: new URL('https://gozytravel.com'),
    icons: {
      icon: '/favicon.svg',
      shortcut: '/favicon.svg',
    },
    openGraph: {
      siteName: 'Gozy Travel',
      type: 'website',
    },
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `https://gozytravel.com${l === routing.defaultLocale ? '' : `/${l}`}`])
      ),
    },
    other: {
      'content-language': locale,
    },
  };
}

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
