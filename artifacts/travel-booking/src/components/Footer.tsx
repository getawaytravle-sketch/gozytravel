'use client';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

function GozyLogoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="14" r="11.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M2.5 10.5h23M2.5 17.5h23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 2.5C11.2 5.9 9.5 9.8 9.5 14s1.7 8.1 4.5 11.5M14 2.5c2.8 3.4 4.5 7.3 4.5 11.5S16.8 22.1 14 25.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@gozytravel?is_from_webapp=1&sender_device=pc',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.27 8.27 0 004.84 1.55V6.79a4.85 4.85 0 01-1.07-.1z" />
      </svg>
    ),
  },
  {
    label: 'Snapchat',
    href: 'https://snapchat.com/t/4J6n5Msw',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M12 2C8.5 2 6 4.6 6 8c0 .5 0 1 .1 1.5-.3 0-.6-.1-.9-.1-.7 0-1.2.3-1.2.8s.8.9 1.6 1.1c.1 0 .2.1.3.1-.1.3-.2.6-.4.9-.5 1-1.5 1.5-1.5 2.1 0 .4.3.7.8.9.9.3 1.6.4 2 .8.3.3.4.7.7.9.3.2.7.3 1.1.2.4-.1.9-.4 1.4-.4.5 0 1 .3 1.4.4.4.1.8 0 1.1-.2.3-.2.4-.6.7-.9.4-.4 1.1-.5 2-.8.5-.2.8-.5.8-.9 0-.6-1-1.1-1.5-2.1-.2-.3-.3-.6-.4-.9.1 0 .2-.1.3-.1.8-.2 1.6-.6 1.6-1.1 0-.5-.5-.8-1.2-.8-.3 0-.6.1-.9.1C18 9 18 8.5 18 8c0-3.4-2.5-6-6-6z" />
      </svg>
    ),
  },
  {
    label: 'X',
    href: 'https://x.com/gozytravel',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/gozytravel',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@gozytravel',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export function Footer() {
  const tFooter = useTranslations('footer');
  const tNav = useTranslations('nav');

  return (
    <footer className="bg-card border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 text-primary">
              <GozyLogoIcon className="h-7 w-7 text-primary" />
              <span className="font-black text-xl tracking-tight">Gozy Travel</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">{tFooter('tagline')}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">{tFooter('quickLinks')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">{tNav('home')}</Link></li>
              <li><Link href="/flights" className="hover:text-primary transition-colors">{tNav('flights')}</Link></li>
              <li><Link href="/hotels" className="hover:text-primary transition-colors">{tNav('hotels')}</Link></li>
              <li><Link href="/destinations" className="hover:text-primary transition-colors">{tNav('destinations')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">{tNav('about')}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">{tFooter('support')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary transition-colors">{tFooter('helpCenter')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">{tNav('contact')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">{tFooter('privacy')}</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">{tFooter('terms')}</Link></li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="font-semibold mb-4">{tFooter('contactUs')}</h4>
            <div className="flex flex-wrap gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">@gozytravel</p>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Gozy Travel. {tFooter('allRights')}</p>
        </div>
      </div>
    </footer>
  );
}
