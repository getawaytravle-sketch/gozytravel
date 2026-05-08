import type { Metadata } from 'next';
import { Providers } from './providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: 'GetAwayTravle - اكتشف رحلتك المثالية',
  description: 'منصة حجز السفر المتميزة في السعودية والخليج - أفضل أسعار الطيران والفنادق حول العالم على getawaytravle.com',
  keywords: 'حجز طيران, فنادق, سفر, السعودية, دبي, رحلات رخيصة, GetAwayTravle',
  metadataBase: new URL('https://getawaytravle.com'),
  openGraph: {
    title: 'GetAwayTravle - اكتشف رحلتك المثالية',
    description: 'أفضل أسعار الطيران والفنادق في السعودية والخليج وحول العالم',
    type: 'website',
    locale: 'ar_SA',
    siteName: 'GetAwayTravle',
    url: 'https://getawaytravle.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GetAwayTravle - اكتشف رحلتك المثالية',
    description: 'أفضل أسعار الطيران والفنادق في السعودية والخليج',
  },
  alternates: {
    canonical: 'https://getawaytravle.com',
    languages: {
      'ar-SA': 'https://getawaytravle.com',
      'en-US': 'https://getawaytravle.com/en',
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1 w-full pt-16">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
