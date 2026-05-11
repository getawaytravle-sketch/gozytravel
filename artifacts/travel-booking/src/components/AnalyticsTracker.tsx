'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

export function AnalyticsTracker() {
  const pathname = usePathname();
  const locale = useLocale();
  const lastPath = useRef<string>('');

  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;

    const device =
      typeof window !== 'undefined'
        ? window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop'
        : 'unknown';

    const referrer =
      typeof document !== 'undefined' && document.referrer
        ? new URL(document.referrer).hostname
        : 'direct';

    void fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, locale, device, referrer }),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname, locale]);

  return null;
}
