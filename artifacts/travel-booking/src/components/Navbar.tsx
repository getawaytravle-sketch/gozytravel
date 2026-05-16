'use client';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LocaleSwitcher } from './LocaleSwitcher';
import { CurrencySwitcher } from './CurrencySwitcher';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Moon, Sun, Menu, LogIn, User, BookOpen, Trophy, Heart,
  Bell, Settings, LogOut, ChevronDown, Home as HomeIcon,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { GozyLogoLink, GozyLogo } from './GozyLogo';

interface AuthUser { id: number; name: string; email: string; role: string; }

function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => r.ok ? r.json() as Promise<AuthUser> : null)
      .then(u => { setUser(u); setChecked(true); })
      .catch(() => setChecked(true));
  }, []);
  return { user, checked, setUser };
}

const SOCIAL_LINKS = [
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@gozytravel?is_from_webapp=1&sender_device=pc',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.27 8.27 0 004.84 1.55V6.79a4.85 4.85 0 01-1.07-.1z" />
      </svg>
    ),
  },
  {
    label: 'X',
    href: 'https://x.com/gozytravel',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.741l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/gozytravel',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
];

function UserMenu({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const t = useTranslations('userMenu');
  const initials = (user.name || user.email).slice(0, 2).toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-sm font-medium text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-[11px] font-bold shrink-0">
            {initials}
          </div>
          <span className="max-w-[80px] truncate hidden sm:block">{user.name || t('account')}</span>
          <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <div className="px-3 py-2 border-b border-border">
          <p className="text-sm font-semibold text-foreground truncate">{user.name || t('traveller')}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
        <DropdownMenuItem asChild>
          <a href="/account" className="flex items-center gap-2.5 cursor-pointer">
            <User className="w-4 h-4" />
            {t('myProfile')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/account?tab=bookings" className="flex items-center gap-2.5 cursor-pointer">
            <BookOpen className="w-4 h-4" />
            {t('myBookings')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/account?tab=loyalty" className="flex items-center gap-2.5 cursor-pointer">
            <Trophy className="w-4 h-4" />
            {t('loyaltyPoints')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/account?tab=favorites" className="flex items-center gap-2.5 cursor-pointer">
            <Heart className="w-4 h-4" />
            {t('savedTrips')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/account?tab=notifications" className="flex items-center gap-2.5 cursor-pointer">
            <Bell className="w-4 h-4" />
            {t('notifications')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="/" className="flex items-center gap-2.5 cursor-pointer">
            <HomeIcon className="w-4 h-4" />
            {t('home')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/account?tab=security" className="flex items-center gap-2.5 cursor-pointer">
            <Settings className="w-4 h-4" />
            {t('settings')}
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={onLogout}
          className="flex items-center gap-2.5 cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-950/20"
        >
          <LogOut className="w-4 h-4" />
          {t('signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('nav');
  const tMenu = useTranslations('userMenu');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { user, checked, setUser } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  async function handleLogout() {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch { /* ignore */ }
    setUser(null);
    window.location.href = '/';
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    const segment = '/' + (href as string).replace(/^\//, '').split('/')[0];
    return pathname === segment || pathname.startsWith(segment + '/');
  };

  const navLinks = [
    { href: '/' as const, label: t('home') },
    { href: '/flights' as const, label: t('flights') },
    { href: '/hotels' as const, label: t('hotels') },
    { href: '/destinations' as const, label: t('destinations') },
    { href: '/about' as const, label: t('about') },
    { href: '/contact' as const, label: t('contact') },
  ];

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-background/95 backdrop-blur-md border-b border-border shadow-sm' : 'bg-transparent'}`}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <GozyLogoLink />

        <nav className="hidden md:flex items-center gap-0.5">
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

          {checked && (
            <div className="hidden sm:flex items-center">
              {user ? (
                <UserMenu user={user} onLogout={handleLogout} />
              ) : (
                <a href="/auth/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors">
                  <LogIn className="h-4 w-4" />
                  {t('signIn')}
                </a>
              )}
            </div>
          )}

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-4 pt-10 w-72">
              <div className="mb-2"><GozyLogo height={44} /></div>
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
              {checked && (
                <div className="pt-2 border-t space-y-1">
                  {user ? (
                    <>
                      <div className="flex items-center gap-2.5 py-2 px-1">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {(user.name || user.email).slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{user.name || tMenu('traveller')}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                      {[
                        { href: '/account', label: tMenu('myProfile'), icon: User },
                        { href: '/account?tab=loyalty', label: tMenu('loyaltyPoints'), icon: Trophy },
                        { href: '/account?tab=favorites', label: tMenu('savedTrips'), icon: Heart },
                        { href: '/', label: tMenu('home'), icon: HomeIcon },
                        { href: '/account?tab=security', label: tMenu('settings'), icon: Settings },
                      ].map(({ href, label, icon: Icon }) => (
                        <a key={href} href={href}
                          className="flex items-center gap-2 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors">
                          <Icon className="w-4 h-4" />
                          {label}
                        </a>
                      ))}
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 py-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors w-full">
                        <LogOut className="w-4 h-4" />
                        {tMenu('signOut')}
                      </button>
                    </>
                  ) : (
                    <a href="/auth/login"
                      className="flex items-center gap-2 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors">
                      <LogIn className="w-4 h-4" />
                      {t('signIn')}
                    </a>
                  )}
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
