'use client';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LocaleSwitcher } from './LocaleSwitcher';
import { CurrencySwitcher } from './CurrencySwitcher';
import { Button } from '@/components/ui/button';
import { Moon, Sun, Menu, Plane } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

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

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    const segment = '/' + (href as string).replace(/^\//, '').split('/')[0];
    return pathname === segment || pathname.startsWith(segment + '/');
  };

  const navLinks = [
    { href: '/' as const, label: t('home') },
    { href: '/flights' as const, label: t('flights') },
    { href: '/hotels' as const, label: t('hotels') },
    { href: '/destinations/dubai' as const, label: t('destinations') },
    { href: '/about' as const, label: t('about') },
    { href: '/contact' as const, label: t('contact') },
  ];

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-background/95 backdrop-blur-md border-b border-border shadow-sm' : 'bg-transparent'}`}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary">
          <Plane className="h-6 w-6" />
          <span className="font-black text-xl tracking-tight">Gozy Travel</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? 'text-primary'
                    : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                }`}>
                {link.label}
                {active && (
                  <span className="absolute bottom-0 start-3 end-3 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden sm:flex items-center gap-1">
            <CurrencySwitcher />
            <LocaleSwitcher />
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="h-9 w-9">
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-4 pt-10 w-72">
              <Link href="/" className="flex items-center gap-2 text-primary mb-2">
                <Plane className="h-6 w-6" />
                <span className="font-black text-xl">Gozy Travel</span>
              </Link>
              <div className="border-b pb-4 mb-2">
                {navLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link key={link.href} href={link.href}
                      className={`flex items-center gap-2 py-2.5 text-base font-medium transition-colors ${active ? 'text-primary' : 'text-foreground hover:text-primary'}`}>
                      {active && <span className="w-1 h-4 bg-primary rounded-full shrink-0" />}
                      {link.label}
                    </Link>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 flex-wrap pt-2">
                <CurrencySwitcher />
                <LocaleSwitcher />
                <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="h-9 w-9">
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </Button>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t flex-wrap">
                {SOCIAL_LINKS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                    className="text-muted-foreground hover:text-primary transition-colors">
                    {s.icon}
                  </a>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
