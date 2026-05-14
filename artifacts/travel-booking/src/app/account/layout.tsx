import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import '../globals.css';

export const metadata: Metadata = {
  title: 'My Account — Gozy Travel',
  robots: { index: false, follow: false },
};

const RTL_LOCALES = ['ar'];

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const locale = (await cookies()).get('NEXT_LOCALE')?.value ?? 'ar';
  const isRTL = RTL_LOCALES.includes(locale);
  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
      <body className="bg-slate-50 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
