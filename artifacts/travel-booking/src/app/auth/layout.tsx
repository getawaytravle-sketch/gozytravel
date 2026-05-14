import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Gozy Travel — Account',
  robots: { index: false, follow: false },
};

const RTL_LOCALES = ['ar'];

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const locale = (await cookies()).get('NEXT_LOCALE')?.value ?? 'ar';
  const isRTL = RTL_LOCALES.includes(locale);
  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
      <body className="min-h-screen antialiased" style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1b3e 50%, #0a1628 100%)' }}>
        {children}
      </body>
    </html>
  );
}
