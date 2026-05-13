import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: 'My Account — Gozy Travel',
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body className="bg-slate-50 dark:bg-slate-950 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
