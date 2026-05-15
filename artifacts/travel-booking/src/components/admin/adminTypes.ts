// ── Shared types ────────────────────────────────────────────────────────────────

export interface Stats {
  subscribers: number; messages: number; destinations: number; hotels: number;
  reviews: number; pendingReviews: number;
  visitorsToday: number; visitorsWeek: number; visitorsMonth: number; visitorsTotal: number;
}

export interface Subscriber { email: string; subscribedAt: string; locale: string; }

export interface ContactMessage {
  id: string; firstName: string; lastName: string; email: string;
  subject: string; message: string; createdAt: string;
}

export interface Analytics {
  today: number; week: number; month: number; total: number; growth: number;
  dailyVisitors: { date: string; count: number }[];
  topPages: { path: string; count: number }[];
  locales: { locale: string; count: number }[];
  devices: { device: string; count: number }[];
  topDestinations: { slug: string; count: number }[];
  topHotels: { hotelId: string; count: number }[];
  topSearchRoutes: { route: string; count: number }[];
}

export interface Destination {
  id: string; name: string; slug: string; country: string; flightPrice: number; currency: string;
}

export interface HotelItem {
  id: string; name: string; city: string; country: string;
  stars: number; rating: number; price: number;
}

export interface Review {
  id: string; type: 'hotel' | 'destination'; targetId: string;
  userName: string; rating: number; title: string; text: string;
  locale: string; helpful: number; status: 'approved' | 'pending' | 'rejected'; createdAt: string;
}

export interface AuditEntry {
  ts: string; email: string; action: string; ip: string; userAgent: string;
}

export interface SecurityData {
  auditLog: AuditEntry[];
  stats: { todayLogins: number; todayFailed: number; totalEvents: number; suspiciousIps: number; };
  suspiciousIps: { ip: string; count: number; lastTs: string }[];
}

export interface AdminUser {
  id: number; name: string; email: string; role: string;
  locale: string; emailVerified: boolean; disabled: boolean;
  lastLogin: string | null; createdAt: string;
}

export interface AffiliateAnalytics {
  stats: {
    totalClicks: number; clicksToday: number; clicksThisMonth: number;
    estimatedRevenue: number; monthlyRevenue: number; conversionRate: string;
  };
  byType: { type: string; count: number }[];
  topEntities: { entityId: string | null; type: string; count: number }[];
}

export type AdminSection =
  | 'dashboard' | 'analytics'
  | 'users' | 'roles' | 'reviews' | 'loyalty'
  | 'destinations' | 'hotels' | 'deals' | 'blog' | 'homepage'
  | 'affiliate' | 'revenue' | 'newsletter' | 'messages' | 'notifications'
  | 'media' | 'seo'
  | 'localization' | 'security' | 'settings' | 'integrations' | 'logs' | 'backup' | 'branding';

export interface SectionProps {
  onNavigate: (section: AdminSection) => void;
}

// ── Utilities ────────────────────────────────────────────────────────────────────

export function apiFetch<T>(url: string, opts?: RequestInit): Promise<T> {
  return fetch(url, { credentials: 'include', ...opts }).then(r => {
    if (!r.ok) throw Object.assign(new Error('API error'), { status: r.status });
    return r.json() as Promise<T>;
  });
}

export function fmt(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function fmtShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const PIE_COLORS = ['#3b82f6','#f97316','#10b981','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#6366f1'];

export const LOCALE_NAMES: Record<string, string> = {
  ar: '🇸🇦 Arabic', en: '🇬🇧 English', tr: '🇹🇷 Turkish',
  fr: '🇫🇷 French', de: '🇩🇪 German', es: '🇪🇸 Spanish',
  ru: '🇷🇺 Russian', zh: '🇨🇳 Chinese',
};

// ── Chart tooltip style ──────────────────────────────────────────────────────────
export const chartTooltipStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 8,
  color: '#1e293b',
  fontSize: 12,
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
};

// ── Shared class names ──────────────────────────────────────────────────────────

export const cardCls   = 'bg-white border border-slate-200 rounded-xl shadow-sm';
export const inputCls  = 'bg-white border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors w-full';
export const selectCls = 'bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors';
export const btnPrimary = 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50';
export const btnGhost  = 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2';
export const btnDanger = 'bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2';

export const badge = {
  green:  'bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium',
  red:    'bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-medium',
  amber:  'bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium',
  blue:   'bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium',
  purple: 'bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full font-medium',
  slate:  'bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full font-medium',
};

// ── Shared UI components (re-exported from adminComponents.tsx) ─────────────────
export { SectionHeader, SectionEmpty, SectionLoader, StatCard } from './adminComponents';
