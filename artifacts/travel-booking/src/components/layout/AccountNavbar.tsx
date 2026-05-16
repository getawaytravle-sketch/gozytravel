'use client';

import { useState } from 'react';
import { LogOut, Menu, X, Plane, Building2, MapPin, Home } from 'lucide-react';
import { GozyLogo } from '@/components/GozyLogo';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { accountMessages, type AccountMessages } from '@/lib/accountMessages';

// ── Inline nav-link labels for all 8 locales ─────────────────────────────────

const NAV_LABELS: Record<string, { home: string; flights: string; hotels: string; destinations: string }> = {
  ar: { home: 'الرئيسية', flights: 'الرحلات',   hotels: 'الفنادق', destinations: 'الوجهات'     },
  en: { home: 'Home',      flights: 'Flights',    hotels: 'Hotels',  destinations: 'Destinations' },
  tr: { home: 'Ana Sayfa', flights: 'Uçuşlar',   hotels: 'Oteller', destinations: 'Destinasyonlar' },
  fr: { home: 'Accueil',   flights: 'Vols',       hotels: 'Hôtels',  destinations: 'Destinations' },
  de: { home: 'Startseite',flights: 'Flüge',      hotels: 'Hotels',  destinations: 'Reiseziele'   },
  es: { home: 'Inicio',    flights: 'Vuelos',     hotels: 'Hoteles', destinations: 'Destinos'     },
  ru: { home: 'Главная',   flights: 'Рейсы',      hotels: 'Отели',   destinations: 'Направления'  },
  zh: { home: '首页',       flights: '航班',        hotels: '酒店',    destinations: '目的地'        },
};

const FALLBACK = NAV_LABELS['en']!;

// ── Props ─────────────────────────────────────────────────────────────────────

interface User { name: string; email: string; }

interface AccountNavbarProps {
  user: User | null;
  onLogout: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AccountNavbar({ user, onLogout }: AccountNavbarProps) {
  const { locale } = useAuthLocale();
  const at   = { ...accountMessages['en']!, ...(accountMessages[locale] ?? {}) } as AccountMessages;
  const nav  = NAV_LABELS[locale] ?? FALLBACK;

  const homeUrl = locale === 'ar' ? '/' : `/${locale}`;

  const navLinks = [
    { href: homeUrl,                       label: nav.home,         icon: Home      },
    { href: `${homeUrl}/flights`,          label: nav.flights,      icon: Plane     },
    { href: `${homeUrl}/hotels`,           label: nav.hotels,       icon: Building2 },
    { href: `${homeUrl}/destinations`,     label: nav.destinations, icon: MapPin    },
  ];

  const [open, setOpen] = useState(false);
  const initials = user ? (user.name || user.email).slice(0, 2).toUpperCase() : '';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center gap-4">

        {/* ── Logo ── */}
        <a href={homeUrl} aria-label="Gozy Travel — Home" className="flex items-center shrink-0">
          {/* Desktop 56 px / Mobile 44 px — matches homepage GozyLogoLink */}
          <span className="hidden md:block"><GozyLogo height={56} priority /></span>
          <span className="md:hidden"><GozyLogo height={44} priority /></span>
        </a>

        {/* ── Desktop nav links ── */}
        <nav className="hidden md:flex items-center gap-0.5 flex-1 ms-2">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href}
              className="px-3 py-2 text-sm font-medium rounded-md text-slate-600 hover:text-[#0057B8] hover:bg-blue-50 transition-colors">
              {label}
            </a>
          ))}
        </nav>

        {/* ── Right side ── */}
        <div className="flex items-center gap-2 ms-auto">
          {user && (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#0057B8] flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {initials}
                </div>
                <span className="hidden lg:block text-sm font-medium text-slate-700 max-w-[140px] truncate">
                  {user.name || user.email}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="hidden sm:flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors px-3 py-1.5 rounded-lg"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="hidden lg:block">{at.signOut}</span>
              </button>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(o => !o)}
            className="md:hidden p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile slide-down menu ── */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <a key={href} href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:text-[#0057B8] hover:bg-blue-50 transition-colors">
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </a>
          ))}

          {user && (
            <div className="pt-3 mt-2 border-t border-slate-200 space-y-1">
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="w-8 h-8 rounded-full bg-[#0057B8] flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {initials}
                </div>
                <span className="text-sm font-medium text-slate-700 truncate">{user.name || user.email}</span>
              </div>
              <button
                onClick={() => { setOpen(false); onLogout(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                {at.signOut}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
