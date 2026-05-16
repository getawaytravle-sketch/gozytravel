'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { adminShellMessages } from '@/lib/adminShellMessages';
import { GozyLogo } from '@/components/GozyLogo';
import dynamic from 'next/dynamic';
import {
  LayoutDashboard, TrendingUp, Users, ShieldCheck, Star, Trophy,
  MapPin, Hotel, Tag, FileText, PanelTop,
  Link2, DollarSign, Mail, MessageSquare, Bell,
  Images, Globe, ShieldAlert, Settings, Plug,
  Activity, Database, Palette, LogOut, ExternalLink,
  RefreshCw, Menu, X, ChevronLeft, ChevronRight, Search,
  CircleDot, Languages, ChevronDown,
} from 'lucide-react';
import type { AdminSection, SectionProps, Stats } from './adminTypes';
import { SectionLoader } from './adminTypes';

// ── Dynamic section imports ────────────────────────────────────────────────────

const SectionMap: Record<AdminSection, ReturnType<typeof dynamic<SectionProps>>> = {
  dashboard:     dynamic(() => import('./sections/DashboardOverview'), { loading: () => <SectionLoader /> }),
  analytics:     dynamic(() => import('./sections/AnalyticsSection'), { loading: () => <SectionLoader /> }),
  users:         dynamic(() => import('./sections/UsersSection'), { loading: () => <SectionLoader /> }),
  roles:         dynamic(() => import('./sections/RolesSection'), { loading: () => <SectionLoader /> }),
  reviews:       dynamic(() => import('./sections/ReviewsSection'), { loading: () => <SectionLoader /> }),
  loyalty:       dynamic(() => import('./sections/LoyaltySection'), { loading: () => <SectionLoader /> }),
  destinations:  dynamic(() => import('./sections/DestinationsSection'), { loading: () => <SectionLoader /> }),
  hotels:        dynamic(() => import('./sections/HotelsSection'), { loading: () => <SectionLoader /> }),
  deals:         dynamic(() => import('./sections/TravelDeals'), { loading: () => <SectionLoader /> }),
  blog:          dynamic(() => import('./sections/BlogSection'), { loading: () => <SectionLoader /> }),
  homepage:      dynamic(() => import('./sections/HomepageBuilder'), { loading: () => <SectionLoader /> }),
  affiliate:     dynamic(() => import('./sections/AffiliateSection'), { loading: () => <SectionLoader /> }),
  revenue:       dynamic(() => import('./sections/RevenueSection'), { loading: () => <SectionLoader /> }),
  newsletter:    dynamic(() => import('./sections/NewsletterSection'), { loading: () => <SectionLoader /> }),
  messages:      dynamic(() => import('./sections/MessagesSection'), { loading: () => <SectionLoader /> }),
  notifications: dynamic(() => import('./sections/NotificationsSection'), { loading: () => <SectionLoader /> }),
  media:         dynamic(() => import('./sections/MediaLibrary'), { loading: () => <SectionLoader /> }),
  seo:           dynamic(() => import('./sections/SeoManager'), { loading: () => <SectionLoader /> }),
  localization:  dynamic(() => import('./sections/LocalizationSection'), { loading: () => <SectionLoader /> }),
  security:      dynamic(() => import('./sections/SecuritySection'), { loading: () => <SectionLoader /> }),
  settings:      dynamic(() => import('./sections/SettingsSection'), { loading: () => <SectionLoader /> }),
  integrations:  dynamic(() => import('./sections/ApiIntegrations'), { loading: () => <SectionLoader /> }),
  logs:          dynamic(() => import('./sections/ActivityLogs'), { loading: () => <SectionLoader /> }),
  backup:        dynamic(() => import('./sections/BackupRecovery'), { loading: () => <SectionLoader /> }),
  branding:      dynamic(() => import('./sections/AppearanceBranding'), { loading: () => <SectionLoader /> }),
};

// ── Locale options ─────────────────────────────────────────────────────────────

const LOCALE_OPTIONS = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
  { code: 'ru', label: 'Русский' },
  { code: 'zh', label: '中文' },
] as const;

// ── Nav config ─────────────────────────────────────────────────────────────────

type NavItem = { id: AdminSection; icon: React.ElementType; badgeKey?: keyof Badges };
type NavGroup = { groupKey: string; items: NavItem[] };

interface Badges {
  users: number; pendingReviews: number; messages: number;
  subscribers: number; suspiciousIps: number; hotels: number; destinations: number;
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupKey: 'Core',
    items: [
      { id: 'dashboard',  icon: LayoutDashboard },
      { id: 'analytics',  icon: TrendingUp },
    ],
  },
  {
    groupKey: 'Platform',
    items: [
      { id: 'users',    icon: Users,       badgeKey: 'users' },
      { id: 'roles',    icon: ShieldCheck },
      { id: 'reviews',  icon: Star,        badgeKey: 'pendingReviews' },
      { id: 'loyalty',  icon: Trophy },
    ],
  },
  {
    groupKey: 'Content',
    items: [
      { id: 'destinations', icon: MapPin,   badgeKey: 'destinations' },
      { id: 'hotels',       icon: Hotel,    badgeKey: 'hotels' },
      { id: 'deals',        icon: Tag },
      { id: 'blog',         icon: FileText },
      { id: 'homepage',     icon: PanelTop },
    ],
  },
  {
    groupKey: 'Marketing',
    items: [
      { id: 'affiliate',     icon: Link2 },
      { id: 'revenue',       icon: DollarSign },
      { id: 'newsletter',    icon: Mail,          badgeKey: 'subscribers' },
      { id: 'messages',      icon: MessageSquare, badgeKey: 'messages' },
      { id: 'notifications', icon: Bell },
    ],
  },
  {
    groupKey: 'Media & SEO',
    items: [
      { id: 'media', icon: Images },
      { id: 'seo',   icon: Globe },
    ],
  },
  {
    groupKey: 'System',
    items: [
      { id: 'localization', icon: Globe },
      { id: 'security',     icon: ShieldAlert, badgeKey: 'suspiciousIps' },
      { id: 'settings',     icon: Settings },
      { id: 'integrations', icon: Plug },
      { id: 'logs',         icon: Activity },
      { id: 'backup',       icon: Database },
      { id: 'branding',     icon: Palette },
    ],
  },
];

// ── Props ──────────────────────────────────────────────────────────────────────

interface AdminShellProps {
  adminEmail: string;
  onLogout: () => void;
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function AdminShell({ adminEmail, onLogout }: AdminShellProps) {
  const { locale, dir, isRTL } = useAuthLocale();
  const adminT = adminShellMessages[locale] ?? adminShellMessages['en']!;
  const [section, setSection]       = useState<AdminSection>('dashboard');
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [badges, setBadges]         = useState<Badges>({ users: 0, pendingReviews: 0, messages: 0, subscribers: 0, suspiciousIps: 0, hotels: 0, destinations: 0 });
  const [search, setSearch]         = useState('');
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/admin/stats', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then((s: { subscribers?: number; messages?: number; pendingReviews?: number; hotels?: number; destinations?: number } | null) => {
        if (!s) return;
        setBadges(prev => ({
          ...prev,
          subscribers: s.subscribers ?? 0,
          messages: s.messages ?? 0,
          pendingReviews: s.pendingReviews ?? 0,
          hotels: s.hotels ?? 0,
          destinations: s.destinations ?? 0,
        }));
      })
      .catch(() => {});
    fetch('/api/admin/users?limit=1', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then((d: { total?: number } | null) => {
        if (d?.total) setBadges(prev => ({ ...prev, users: d.total! }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
    }
    if (showLangMenu) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showLangMenu]);

  function switchLocale(newLocale: string) {
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    setShowLangMenu(false);
    window.location.reload();
  }

  const navigateTo = (s: AdminSection) => { setSection(s); setMobileOpen(false); };
  const SectionComponent = SectionMap[section];

  const CollapseIcon = isRTL
    ? (collapsed ? ChevronLeft : ChevronRight)
    : (collapsed ? ChevronRight : ChevronLeft);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-200 shrink-0 ${collapsed ? 'justify-center' : ''}`}>
        <GozyLogo height={56} priority />
        {!collapsed && (
          <p className="text-[10px] text-slate-400 font-semibold truncate uppercase tracking-widest">{adminT.controlCenter}</p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5 scrollbar-thin">
        {NAV_GROUPS.map(group => (
          <div key={group.groupKey}>
            {!collapsed && (
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1.5">
                {adminT.groups[group.groupKey as keyof typeof adminT.groups] ?? group.groupKey}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map(({ id, icon: Icon, badgeKey }) => {
                const badgeVal = badgeKey ? badges[badgeKey] : 0;
                const isActive = section === id;
                const isCritical = id === 'security' && badgeVal > 0;
                const isPending = id === 'reviews' && badgeVal > 0;
                const label = adminT.sections[id] ?? id;
                return (
                  <button
                    key={id}
                    onClick={() => navigateTo(id)}
                    title={collapsed ? label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : ''} ${isCritical ? 'text-red-500' : ''}`} />
                    {!collapsed && <span className="flex-1 text-start truncate">{label}</span>}
                    {!collapsed && badgeVal > 0 && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ms-auto shrink-0 ${
                        isCritical ? 'bg-red-100 text-red-600' :
                        isPending ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>{badgeVal}</span>
                    )}
                    {collapsed && badgeVal > 0 && (
                      <span className="absolute top-0 end-0 w-1.5 h-1.5 bg-blue-600 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 border-t border-slate-200 space-y-0.5 shrink-0">
        {!collapsed && adminEmail && (
          <div className="flex items-center gap-2 px-2.5 py-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {adminEmail[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-900 font-semibold truncate">{adminEmail}</p>
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <CircleDot className="w-2.5 h-2.5 text-emerald-500" />{adminT.online}
              </p>
            </div>
          </div>
        )}
        <a href={locale === 'ar' ? '/' : `/${locale}`} target="_blank" rel="noopener noreferrer"
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? adminT.viewSite : undefined}
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {!collapsed && <span>{adminT.viewSite}</span>}
        </a>
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? adminT.signOut : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>{adminT.signOut}</span>}
        </button>
        <button
          onClick={() => setCollapsed(c => !c)}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? adminT.expand : adminT.collapse}
        >
          <CollapseIcon className="w-4 h-4 shrink-0" />
          {!collapsed && <span>{adminT.collapse}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex" dir={dir} style={{ fontFamily: 'var(--font-plus-jakarta-sans, sans-serif)' }}>
      {/* Sidebar — desktop */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-e border-slate-200 transition-all duration-200 ${collapsed ? 'w-16' : 'w-[240px]'}`}
        style={{ height: '100vh', position: 'sticky', top: 0 }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-white border-e border-slate-200 flex flex-col h-full shadow-2xl">
            <button onClick={() => setMobileOpen(false)} className="absolute top-3 end-3 text-slate-400 hover:text-slate-700 p-1">
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center gap-3 shrink-0 shadow-sm">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-900 p-1">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 flex items-center gap-3">
            <h1 className="text-sm font-semibold text-slate-900">
              {adminT.sectionTitles[section] ?? adminT.sections[section] ?? section}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative hidden sm:block">
              <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder={adminT.search}
                className="bg-slate-50 border border-slate-200 text-sm text-slate-700 placeholder-slate-400 rounded-lg ps-8 pe-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-44 transition-all focus:w-60"
              />
            </div>

            {/* Language switcher */}
            <div className="relative" ref={langMenuRef}>
              <button
                onClick={() => setShowLangMenu(v => !v)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all"
                title="Switch language"
              >
                <Languages className="w-3.5 h-3.5" />
                <span className="uppercase font-mono tracking-wider">{locale}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showLangMenu ? 'rotate-180' : ''}`} />
              </button>
              {showLangMenu && (
                <div className="absolute end-0 top-full mt-1.5 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden py-1">
                  {LOCALE_OPTIONS.map(({ code, label }) => (
                    <button
                      key={code}
                      onClick={() => switchLocale(code)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                        locale === code
                          ? 'text-blue-700 bg-blue-50'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-slate-400 w-6 shrink-0 uppercase">{code}</span>
                      <span>{label}</span>
                      {locale === code && <span className="ms-auto w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Refresh */}
            <button
              onClick={() => {
                fetch('/api/admin/stats', { credentials: 'include' })
                  .then(r => r.ok ? r.json() : null)
                  .then((s: { subscribers?: number; messages?: number; pendingReviews?: number; hotels?: number; destinations?: number } | null) => {
                    if (s) setBadges(prev => ({ ...prev, subscribers: s.subscribers ?? 0, messages: s.messages ?? 0, pendingReviews: s.pendingReviews ?? 0 }));
                  })
                  .catch(() => {});
                window.location.reload();
              }}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Avatar */}
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-default" title={adminEmail}>
              {adminEmail[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Section content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 lg:p-6 max-w-[1600px] mx-auto">
            <SectionComponent onNavigate={navigateTo} />
          </div>
        </main>
      </div>
    </div>
  );
}
