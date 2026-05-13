'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Mail, MapPin, Hotel, LogOut, Lock,
  Plane, RefreshCw, ChevronDown, ChevronUp, TrendingUp,
  MessageSquare, Bell, BarChart2, Settings, Globe, ExternalLink,
  Monitor, Smartphone, Tablet, Menu, X, Star, CheckCircle, XCircle,
  ShieldCheck, Clock, Download, ShieldAlert, AlertTriangle, Activity,
  Users, DollarSign, UserX, UserCheck, Link2, Search,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';

// ── Types ──────────────────────────────────────────────────────────────────────
interface Stats {
  subscribers: number; messages: number; destinations: number; hotels: number;
  reviews: number; pendingReviews: number;
  visitorsToday: number; visitorsWeek: number; visitorsMonth: number; visitorsTotal: number;
}
interface Subscriber { email: string; subscribedAt: string; locale: string; }
interface ContactMessage { id: string; firstName: string; lastName: string; email: string; subject: string; message: string; createdAt: string; }
interface Analytics {
  today: number; week: number; month: number; total: number;
  growth: number;
  dailyVisitors: { date: string; count: number }[];
  topPages: { path: string; count: number }[];
  locales: { locale: string; count: number }[];
  devices: { device: string; count: number }[];
  topDestinations: { slug: string; count: number }[];
  topHotels: { hotelId: string; count: number }[];
  topSearchRoutes: { route: string; count: number }[];
}
interface Destination { id: string; name: string; slug: string; country: string; flightPrice: number; currency: string; }
interface HotelItem { id: string; name: string; city: string; country: string; stars: number; rating: number; price: number; }
interface Review {
  id: string; type: 'hotel' | 'destination'; targetId: string;
  userName: string; rating: number; title: string; text: string;
  locale: string; helpful: number; status: 'approved' | 'pending' | 'rejected'; createdAt: string;
}
interface AuditEntry { ts: string; email: string; action: string; ip: string; userAgent: string; }
interface SecurityData {
  auditLog: AuditEntry[];
  stats: { todayLogins: number; todayFailed: number; totalEvents: number; suspiciousIps: number; };
  suspiciousIps: { ip: string; count: number; lastTs: string }[];
}

type Tab = 'overview' | 'analytics' | 'subscribers' | 'messages' | 'reviews' | 'destinations' | 'hotels' | 'security' | 'users' | 'affiliate' | 'settings';

interface AdminUser {
  id: number; name: string; email: string; role: string;
  locale: string; emailVerified: boolean; disabled: boolean;
  lastLogin: string | null; createdAt: string;
}
interface AffiliateAnalytics {
  stats: {
    totalClicks: number; clicksToday: number; clicksThisMonth: number;
    estimatedRevenue: number; monthlyRevenue: number; conversionRate: string;
  };
  byType: { type: string; count: number }[];
  topEntities: { entityId: string | null; type: string; count: number }[];
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function fmt(iso: string) {
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function fmtShort(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
const LOCALE_NAMES: Record<string, string> = {
  ar: '🇸🇦 Arabic', en: '🇬🇧 English', tr: '🇹🇷 Turkish',
  fr: '🇫🇷 French', de: '🇩🇪 German', es: '🇪🇸 Spanish',
  ru: '🇷🇺 Russian', zh: '🇨🇳 Chinese',
};
const PIE_COLORS = ['#0057B8', '#f97316', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1'];
const INACTIVITY_MS = 30 * 60 * 1000;

function apiFetch<T>(url: string, opts?: RequestInit): Promise<T> {
  return fetch(url, { credentials: 'include', ...opts }).then(r => {
    if (!r.ok) throw Object.assign(new Error('API error'), { status: r.status });
    return r.json() as Promise<T>;
  });
}

function auditActionLabel(action: string): { label: string; color: string } {
  if (action === 'login_success') return { label: 'Login success', color: 'text-emerald-600 bg-emerald-50' };
  if (action === 'login_failed')  return { label: 'Login failed',  color: 'text-red-600 bg-red-50' };
  if (action === 'logout')        return { label: 'Logout',        color: 'text-slate-500 bg-slate-100' };
  if (action.startsWith('review_')) return { label: `Review ${action.split('_')[1]}`, color: 'text-blue-600 bg-blue-50' };
  if (action === 'subscribers_export') return { label: 'CSV export', color: 'text-purple-600 bg-purple-50' };
  return { label: action.replace(/_/g, ' '), color: 'text-slate-500 bg-slate-100' };
}

// ── Sub-components ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: number | string; sub?: string; color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
          <Icon className="w-4.5 h-4.5 text-white" />
        </div>
      </div>
    </div>
  );
}

function SectionEmpty({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <div className="py-16 text-center">
      <Icon className="w-10 h-10 text-slate-200 mx-auto mb-3" />
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`w-3 h-3 ${i <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
      ))}
    </span>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [hotels, setHotels] = useState<HotelItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [security, setSecurity]         = useState<SecurityData | null>(null);
  const [adminUsers, setAdminUsers]     = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal]     = useState(0);
  const [affiliate, setAffiliate]       = useState<AffiliateAnalytics | null>(null);
  const [userSearch, setUserSearch]     = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [updatingUser, setUpdatingUser] = useState<number | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('overview');
  const [expandedMsg, setExpandedMsg] = useState<string | null>(null);
  const [readMsgIds, setReadMsgIds] = useState<Set<string>>(new Set());
  const [mobileMenu, setMobileMenu] = useState(false);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Settings / security forms ──────────────────────────────────────────────
  const [pwCurrent, setPwCurrent]   = useState('');
  const [pwNew, setPwNew]           = useState('');
  const [pwConfirm, setPwConfirm]   = useState('');
  const [pwLoading, setPwLoading]   = useState(false);
  const [pwMsg, setPwMsg]           = useState<{ ok: boolean; text: string } | null>(null);
  const [emPassword, setEmPassword] = useState('');
  const [emNew, setEmNew]           = useState('');
  const [emLoading, setEmLoading]   = useState(false);
  const [emMsg, setEmMsg]           = useState<{ ok: boolean; text: string } | null>(null);
  const [loginHistory, setLoginHistory] = useState<{ email: string; action: string; ip: string; ts: string }[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // ── Auth helpers ──────────────────────────────────────────────────────────────
  const logout = useCallback(async (reason?: string) => {
    try { await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }); } catch { /* ignore */ }
    router.push(reason ? `/admin/login?reason=${reason}` : '/admin/login?reason=logout');
  }, [router]);

  // ── Inactivity auto-logout ────────────────────────────────────────────────────
  useEffect(() => {
    const reset = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      inactivityTimer.current = setTimeout(() => void logout('timeout'), INACTIVITY_MS);
    };
    reset();
    const evts = ['mousemove', 'keydown', 'click', 'touchstart'];
    evts.forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      evts.forEach(ev => window.removeEventListener(ev, reset));
    };
  }, [logout]);

  // ── Load data ─────────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, subs, msgs, ana, dests, htls, revs, sec, usersResp, aff] = await Promise.all([
        apiFetch<Stats>('/api/admin/stats'),
        apiFetch<Subscriber[]>('/api/admin/subscribers'),
        apiFetch<ContactMessage[]>('/api/admin/messages'),
        apiFetch<Analytics>('/api/admin/analytics'),
        fetch('/api/destinations/popular', { credentials: 'include' }).then(r => r.json()) as Promise<Destination[]>,
        fetch('/api/hotels/trending', { credentials: 'include' }).then(r => r.json()) as Promise<HotelItem[]>,
        apiFetch<Review[]>('/api/admin/reviews'),
        apiFetch<SecurityData>('/api/admin/security'),
        apiFetch<{ users: AdminUser[]; total: number }>('/api/admin/users?limit=200'),
        apiFetch<AffiliateAnalytics>('/api/admin/affiliate'),
      ]);
      setStats(s); setSubscribers(subs); setMessages(msgs);
      setAnalytics(ana); setDestinations(dests); setHotels(htls);
      setReviews(revs); setSecurity(sec);
      setAdminUsers(usersResp.users); setUsersTotal(usersResp.total);
      setAffiliate(aff);
    } catch (err) {
      if ((err as { status?: number }).status === 401) {
        void logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  // ── Auth check on mount ───────────────────────────────────────────────────────
  useEffect(() => {
    apiFetch<{ ok: boolean; email: string }>('/api/admin/verify')
      .then(data => {
        setAdminEmail(data.email ?? '');
        void loadData();
      })
      .catch(() => router.push('/admin/login'));
  }, [router, loadData]);

  // ── Review moderation ─────────────────────────────────────────────────────────
  async function moderateReview(id: string, status: 'approved' | 'rejected') {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      setStats(prev => prev ? {
        ...prev,
        reviews: status === 'approved' ? prev.reviews + 1 : prev.reviews,
        pendingReviews: Math.max(0, prev.pendingReviews - 1),
      } : prev);
    } catch { /* ignore */ }
  }

  // ── Load login history when settings tab activates ───────────────────────────
  useEffect(() => {
    if (tab !== 'settings') return;
    setHistoryLoading(true);
    fetch('/api/admin/me/login-history', { credentials: 'include' })
      .then(r => r.ok ? r.json() : { history: [] })
      .then((data: { history?: { email: string; action: string; ip: string; ts: string }[] }) => {
        setLoginHistory(data.history ?? []);
      })
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, [tab]);

  // ── Change password ───────────────────────────────────────────────────────────
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwNew !== pwConfirm) { setPwMsg({ ok: false, text: 'New passwords do not match.' }); return; }
    setPwLoading(true);
    setPwMsg(null);
    try {
      const res  = await fetch('/api/admin/me/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (res.ok) {
        setPwMsg({ ok: true, text: 'Password updated successfully.' });
        setPwCurrent(''); setPwNew(''); setPwConfirm('');
      } else {
        setPwMsg({ ok: false, text: data.error ?? 'Failed to update password.' });
      }
    } catch {
      setPwMsg({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setPwLoading(false);
    }
  }

  // ── Change email ──────────────────────────────────────────────────────────────
  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmLoading(true);
    setEmMsg(null);
    try {
      const res  = await fetch('/api/admin/me/email', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: emPassword, newEmail: emNew }),
      });
      const data = await res.json() as { ok?: boolean; email?: string; error?: string };
      if (res.ok) {
        setAdminEmail(data.email ?? emNew);
        setEmMsg({ ok: true, text: `Email updated to ${data.email ?? emNew}.` });
        setEmPassword(''); setEmNew('');
      } else {
        setEmMsg({ ok: false, text: data.error ?? 'Failed to update email.' });
      }
    } catch {
      setEmMsg({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setEmLoading(false);
    }
  }

  // ── CSV export (server-side) ──────────────────────────────────────────────────
  function exportSubscribersCSV() {
    const a = document.createElement('a');
    a.href = '/api/admin/subscribers/export';
    a.download = '';
    a.click();
  }

  // ── Message read tracking ─────────────────────────────────────────────────────
  function toggleMsg(id: string) {
    setExpandedMsg(prev => prev === id ? null : id);
    setReadMsgIds(prev => new Set([...prev, id]));
  }

  const unreadCount = messages.filter(m => !readMsgIds.has(m.id)).length;

  // ── Sidebar nav config ────────────────────────────────────────────────────────
  const navItems: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview',      label: 'Overview',      icon: LayoutDashboard },
    { id: 'analytics',     label: 'Analytics',     icon: BarChart2 },
    { id: 'subscribers',   label: 'Subscribers',   icon: Bell,          badge: stats?.subscribers },
    { id: 'messages',      label: 'Messages',      icon: MessageSquare, badge: unreadCount > 0 ? unreadCount : stats?.messages },
    { id: 'reviews',       label: 'Reviews',       icon: Star,          badge: stats?.pendingReviews },
    { id: 'destinations',  label: 'Destinations',  icon: MapPin,        badge: stats?.destinations },
    { id: 'hotels',        label: 'Hotels',        icon: Hotel,         badge: stats?.hotels },
    { id: 'security',      label: 'Security',      icon: ShieldAlert,   badge: security?.stats.suspiciousIps },
    { id: 'users',         label: 'Users',          icon: Users,         badge: usersTotal },
    { id: 'affiliate',     label: 'Affiliate',      icon: DollarSign },
    { id: 'settings',      label: 'Settings',       icon: Settings },
  ];

  function NavList() {
    return (
      <>
        {navItems.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              tab === id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
            {badge !== undefined && badge > 0 && (
              <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                tab === id ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
              } ${id === 'reviews' && badge > 0 ? '!bg-amber-100 !text-amber-700' : ''}
              ${id === 'security' && badge > 0 ? '!bg-red-100 !text-red-600' : ''}
              ${id === 'messages' && unreadCount > 0 ? '!bg-orange-100 !text-orange-600' : ''}`}>{badge}</span>
            )}
          </button>
        ))}
      </>
    );
  }

  const tabTitle: Record<Tab, string> = {
    overview: 'Dashboard Overview', analytics: 'Visitor Analytics',
    subscribers: 'Newsletter Subscribers', messages: 'Contact Messages',
    reviews: 'User Reviews', destinations: 'Destinations', hotels: 'Hotels',
    security: 'Security Center', users: 'User Management', affiliate: 'Affiliate Analytics',
    settings: 'Settings',
  };

  async function changeUserRole(id: number, role: string) {
    setUpdatingUser(id);
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      setAdminUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    } catch { /* ignore */ } finally { setUpdatingUser(null); }
  }

  async function toggleDisableUser(id: number, disabled: boolean) {
    setUpdatingUser(id);
    try {
      await apiFetch(`/api/admin/users/${id}/disable`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disabled }),
      });
      setAdminUsers(prev => prev.map(u => u.id === id ? { ...u, disabled } : u));
    } catch { /* ignore */ } finally { setUpdatingUser(null); }
  }

  const filteredUsers = adminUsers.filter(u =>
    (!userRoleFilter || u.role === userRoleFilter) &&
    (!userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()))
  );

  const filteredReviews = reviewFilter === 'all' ? reviews : reviews.filter(r => r.status === reviewFilter);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-56 bg-white border-r border-slate-100 flex-col shrink-0">
        <div className="px-4 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#0057B8' }}>
              <svg width="18" height="18" viewBox="0 0 36 36" fill="none"><path d="M8 24 L28 8 L19 28 L15 19 Z" fill="white"/><path d="M15 19 L19 28 L21 23 Z" fill="white" fillOpacity="0.5"/></svg>
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm leading-tight">Gozy Travel</p>
              <p className="text-[11px] text-slate-400">Admin Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <NavList />
        </nav>
        <div className="p-3 border-t border-slate-100 space-y-0.5">
          {adminEmail && (
            <div className="px-3 py-2 mb-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <p className="text-[11px] text-slate-500 truncate">{adminEmail}</p>
              </div>
            </div>
          )}
          <button onClick={() => void loadData()} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <RefreshCw className="w-4 h-4 shrink-0" />Refresh
          </button>
          <a href="/" target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <ExternalLink className="w-4 h-4 shrink-0" />View site
          </a>
          <button onClick={() => void logout()} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4 shrink-0" />Sign out
          </button>
        </div>
      </aside>

      {/* Mobile menu overlay */}
      {mobileMenu && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileMenu(false)} />
          <aside className="relative w-64 bg-white flex flex-col h-full shadow-xl">
            <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#0057B8' }}>
                  <svg width="18" height="18" viewBox="0 0 36 36" fill="none"><path d="M8 24 L28 8 L19 28 L15 19 Z" fill="white"/><path d="M15 19 L19 28 L21 23 Z" fill="white" fillOpacity="0.5"/></svg>
                </div>
                <p className="font-bold text-slate-900 text-sm">Gozy Travel</p>
              </div>
              <button onClick={() => setMobileMenu(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto"><NavList /></nav>
            <div className="p-3 border-t border-slate-100 space-y-0.5">
              <button onClick={() => void logout()} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                <LogOut className="w-4 h-4" />Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 overflow-auto min-w-0">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-100 px-5 lg:px-7 py-3.5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden text-slate-600 hover:text-slate-900 p-1">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900">{tabTitle[tab]}</h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => void loadData()} className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />Refresh
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
              View site →
            </a>
          </div>
        </div>

        <div className="p-5 lg:p-7 space-y-6">

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={TrendingUp} label="Visitors Today" value={stats?.visitorsToday ?? 0} color="bg-blue-600" sub="Page views today" />
                <StatCard icon={BarChart2} label="This Week" value={stats?.visitorsWeek ?? 0} color="bg-indigo-600" sub="Last 7 days" />
                <StatCard icon={Bell} label="Subscribers" value={stats?.subscribers ?? 0} color="bg-emerald-600" sub="Newsletter signups" />
                <StatCard icon={MessageSquare} label="Messages" value={stats?.messages ?? 0} color="bg-orange-500" sub="Contact form" />
              </div>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={Globe} label="Total Visitors" value={stats?.visitorsTotal ?? 0} color="bg-slate-600" sub="All time" />
                <StatCard icon={TrendingUp} label="This Month" value={stats?.visitorsMonth ?? 0} color="bg-purple-600" sub="Last 30 days" />
                <StatCard icon={Star} label="Live Reviews" value={stats?.reviews ?? 0} color="bg-amber-500" sub={`${stats?.pendingReviews ?? 0} pending`} />
                <StatCard icon={Hotel} label="Hotels" value={stats?.hotels ?? 0} color="bg-rose-600" sub="Listed properties" />
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                {/* Recent subscribers */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">Recent Subscribers</h3>
                    <button onClick={() => setTab('subscribers')} className="text-xs text-blue-600 hover:underline font-medium">View all</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {subscribers.length === 0 ? <SectionEmpty icon={Bell} text="No subscribers yet" /> :
                      subscribers.slice(0, 5).map((s, i) => (
                        <div key={i} className="flex items-center justify-between px-5 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-blue-700">
                              {s.email[0]?.toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">{s.email}</p>
                              <p className="text-xs text-slate-400">{LOCALE_NAMES[s.locale] ?? s.locale}</p>
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 shrink-0 ml-2">{fmtShort(s.subscribedAt)}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Recent messages */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">Recent Messages</h3>
                    <button onClick={() => setTab('messages')} className="text-xs text-blue-600 hover:underline font-medium">View all</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {messages.length === 0 ? <SectionEmpty icon={MessageSquare} text="No messages yet" /> :
                      messages.slice(0, 5).map((m) => (
                        <div key={m.id} className="flex items-center justify-between px-5 py-3 gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-orange-600">
                              {m.firstName[0]}{m.lastName[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate flex items-center gap-1.5">
                                {!readMsgIds.has(m.id) && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block shrink-0" />}
                                {m.firstName} {m.lastName}
                              </p>
                              <p className="text-xs text-slate-400 truncate">{m.subject}</p>
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 shrink-0">{fmtShort(m.createdAt)}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Platform stats */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-4">Platform Overview</h3>
                <div className="grid sm:grid-cols-3 gap-5">
                  {[
                    { icon: Globe, color: 'text-blue-600', label: 'Languages active', val: '8 (AR, EN, TR, FR, DE, ES, RU, ZH)' },
                    { icon: MapPin, color: 'text-emerald-600', label: 'Countries covered', val: '12 destinations worldwide' },
                    { icon: Plane, color: 'text-orange-500', label: 'Affiliate ready', val: 'Travelpayouts integration' },
                  ].map(({ icon: Icon, color, label, val }) => (
                    <div key={label} className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 ${color} shrink-0 mt-0.5`} />
                      <div>
                        <p className="text-xs text-slate-500">{label}</p>
                        <p className="text-sm font-medium text-slate-900">{val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── ANALYTICS ── */}
          {tab === 'analytics' && (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={TrendingUp} label="Today" value={analytics?.today ?? 0} color="bg-blue-600" sub="Page views" />
                <StatCard icon={BarChart2} label="This Week" value={analytics?.week ?? 0} color="bg-indigo-600" sub="Last 7 days" />
                <StatCard icon={TrendingUp} label="This Month" value={analytics?.month ?? 0} color="bg-purple-600" sub={analytics?.growth !== undefined ? `${analytics.growth >= 0 ? '+' : ''}${analytics.growth}% vs prev month` : 'Last 30 days'} />
                <StatCard icon={Globe} label="All Time" value={analytics?.total ?? 0} color="bg-slate-600" sub="Total page views" />
              </div>

              {/* Visitor chart */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-5">Visitors — Last 30 Days</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics?.dailyVisitors ?? []} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} interval={4} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} itemStyle={{ color: '#93c5fd' }} labelStyle={{ color: '#94a3b8' }} />
                      <Line type="monotone" dataKey="count" stroke="#0057B8" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#0057B8' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                {/* Top pages */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="font-semibold text-slate-900 text-sm mb-5">Top Pages</h3>
                  {(analytics?.topPages?.length ?? 0) === 0 ? (
                    <SectionEmpty icon={BarChart2} text="No data yet" />
                  ) : (
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics!.topPages} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 4 }}>
                          <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                          <YAxis dataKey="path" type="category" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} width={80} />
                          <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} />
                          <Bar dataKey="count" fill="#0057B8" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Locale + device */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="font-semibold text-slate-900 text-sm mb-5">Language & Device</h3>
                  {(analytics?.locales?.length ?? 0) === 0 ? <SectionEmpty icon={Globe} text="No data yet" /> : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-500 font-medium mb-3 uppercase tracking-wide">Language</p>
                        <div className="h-36">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={analytics!.locales} dataKey="count" nameKey="locale" cx="50%" cy="50%" outerRadius={55} innerRadius={28}>
                                {analytics!.locales.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                              </Pie>
                              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} formatter={(v, n) => [v, LOCALE_NAMES[n as string] ?? n]} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="space-y-1 mt-1">
                          {analytics!.locales.map((l, i) => (
                            <div key={l.locale} className="flex items-center gap-2 text-xs text-slate-600">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                              <span className="truncate">{LOCALE_NAMES[l.locale] ?? l.locale}</span>
                              <span className="ml-auto font-medium text-slate-900">{l.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium mb-3 uppercase tracking-wide">Device</p>
                        <div className="h-36">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={analytics!.devices} dataKey="count" nameKey="device" cx="50%" cy="50%" outerRadius={55} innerRadius={28}>
                                {analytics!.devices.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                              </Pie>
                              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="space-y-1 mt-1">
                          {analytics!.devices.map((d, i) => (
                            <div key={d.device} className="flex items-center gap-2 text-xs text-slate-600">
                              {d.device === 'mobile' ? <Smartphone className="w-3 h-3 shrink-0" style={{ color: PIE_COLORS[i % PIE_COLORS.length] }} /> :
                               d.device === 'tablet' ? <Tablet className="w-3 h-3 shrink-0" style={{ color: PIE_COLORS[i % PIE_COLORS.length] }} /> :
                               <Monitor className="w-3 h-3 shrink-0" style={{ color: PIE_COLORS[i % PIE_COLORS.length] }} />}
                              <span className="capitalize">{d.device}</span>
                              <span className="ml-auto font-medium text-slate-900">{d.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Top Destinations & Search Routes ── */}
              <div className="grid lg:grid-cols-2 gap-5">
                {/* Top Destinations */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-500" />Top Destinations
                    </h3>
                    <span className="text-xs text-slate-400">Last 30 days</span>
                  </div>
                  {(analytics?.topDestinations?.length ?? 0) === 0 ? (
                    <SectionEmpty icon={MapPin} text="No destination views yet — will fill as users browse" />
                  ) : (
                    <div className="space-y-3">
                      {analytics!.topDestinations.map((d, i) => {
                        const max = analytics!.topDestinations[0]?.count ?? 1;
                        const pct = Math.round((d.count / max) * 100);
                        return (
                          <div key={d.slug} className="flex items-center gap-3">
                            <span className="w-5 text-xs font-bold text-slate-400 shrink-0 text-right">{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-slate-800 capitalize truncate">{d.slug.replace(/-/g, ' ')}</span>
                                <span className="text-xs font-semibold text-slate-600 ml-2 shrink-0 tabular-nums">{d.count}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Top Search Routes */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                      <Plane className="w-4 h-4 text-orange-500" />Top Search Routes
                    </h3>
                    <span className="text-xs text-slate-400">Last 30 days</span>
                  </div>
                  {(analytics?.topSearchRoutes?.length ?? 0) === 0 ? (
                    <SectionEmpty icon={Plane} text="No searches tracked yet — will fill as users search" />
                  ) : (
                    <div className="space-y-3">
                      {analytics!.topSearchRoutes.map((r, i) => {
                        const max = analytics!.topSearchRoutes[0]?.count ?? 1;
                        const pct = Math.round((r.count / max) * 100);
                        return (
                          <div key={r.route} className="flex items-center gap-3">
                            <span className="w-5 text-xs font-bold text-slate-400 shrink-0 text-right">{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-slate-800 truncate font-mono text-xs">{r.route}</span>
                                <span className="text-xs font-semibold text-slate-600 ml-2 shrink-0 tabular-nums">{r.count}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-orange-400 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Hotel Search Activity ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <Hotel className="w-4 h-4 text-emerald-500" />Hotel Search Activity
                  </h3>
                  <span className="text-xs text-slate-400">Last 30 days · by hotel ID</span>
                </div>
                {(analytics?.topHotels?.length ?? 0) === 0 ? (
                  <SectionEmpty icon={Hotel} text="No hotel searches tracked yet — will fill as users browse hotels" />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {analytics!.topHotels.slice(0, 8).map((h, i) => {
                      const max = analytics!.topHotels[0]?.count ?? 1;
                      const pct = Math.round((h.count / max) * 100);
                      return (
                        <div key={h.hotelId} className="flex items-center gap-3">
                          <span className="w-5 text-xs font-bold text-slate-400 shrink-0 text-right">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-slate-800 truncate">{h.hotelId}</span>
                              <span className="text-xs font-semibold text-slate-600 ml-1 shrink-0 tabular-nums">{h.count}</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── SUBSCRIBERS ── */}
          {tab === 'subscribers' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">Newsletter Subscribers</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{subscribers.length} total</p>
                </div>
                <button
                  onClick={exportSubscribersCSV}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />Export CSV
                </button>
              </div>
              {subscribers.length === 0 ? <SectionEmpty icon={Bell} text="No subscribers yet" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['#', 'Email', 'Language', 'Subscribed'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {subscribers.map((s, i) => (
                        <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 text-slate-400 font-mono text-xs">{subscribers.length - i}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 shrink-0">{s.email[0]?.toUpperCase()}</div>
                              <span className="font-medium text-slate-900">{s.email}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{LOCALE_NAMES[s.locale] ?? s.locale.toUpperCase()}</td>
                          <td className="px-5 py-3.5 text-slate-400 text-xs">{fmt(s.subscribedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── MESSAGES ── */}
          {tab === 'messages' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{messages.length} message{messages.length !== 1 ? 's' : ''}</p>
                {unreadCount > 0 && (
                  <span className="text-xs font-semibold bg-orange-100 text-orange-600 px-2.5 py-1 rounded-full">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {messages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm"><SectionEmpty icon={MessageSquare} text="No contact messages yet" /></div>
              ) : messages.map((m) => {
                const isRead = readMsgIds.has(m.id);
                return (
                  <div key={m.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${isRead ? 'border-slate-100' : 'border-blue-100'}`}>
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50/50 transition-colors"
                      onClick={() => toggleMsg(m.id)}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${isRead ? 'bg-slate-100 text-slate-500' : 'bg-orange-100 text-orange-600'}`}>
                          {m.firstName[0]}{m.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm ${isRead ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'} flex items-center gap-1.5`}>
                            {!isRead && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block shrink-0" />}
                            {m.firstName} {m.lastName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{m.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        {!isRead && <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full hidden sm:block">New</span>}
                        <span className="text-xs text-slate-400 hidden sm:block">{fmt(m.createdAt)}</span>
                        {expandedMsg === m.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>
                    {expandedMsg === m.id && (
                      <div className="px-5 pb-5 border-t border-slate-100">
                        <div className="grid sm:grid-cols-2 gap-4 mt-4 mb-4">
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">From</p>
                            <p className="text-sm font-medium text-slate-900">{m.firstName} {m.lastName}</p>
                            <a href={`mailto:${m.email}`} className="text-sm text-blue-600 hover:underline">{m.email}</a>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Received</p>
                            <p className="text-sm text-slate-600">{fmt(m.createdAt)}</p>
                          </div>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Message</p>
                        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{m.message}</div>
                        <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                          className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                          <Mail className="w-3.5 h-3.5" />Reply by email
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── REVIEWS ── */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              {/* Filter bar */}
              <div className="flex items-center gap-2 flex-wrap">
                {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-colors ${
                      reviewFilter === f
                        ? f === 'pending' ? 'bg-amber-100 text-amber-700' : f === 'approved' ? 'bg-emerald-100 text-emerald-700' : f === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-700'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {f === 'all' ? `All (${reviews.length})` :
                     f === 'pending' ? `Pending (${reviews.filter(r => r.status === 'pending').length})` :
                     f === 'approved' ? `Approved (${reviews.filter(r => r.status === 'approved').length})` :
                     `Rejected (${reviews.filter(r => r.status === 'rejected').length})`}
                  </button>
                ))}
              </div>

              {filteredReviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                  <SectionEmpty icon={Star} text={`No ${reviewFilter === 'all' ? '' : reviewFilter} reviews yet`} />
                </div>
              ) : filteredReviews.map(r => (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center shrink-0 text-sm font-bold text-slate-600">
                        {r.userName[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-slate-900 text-sm">{r.userName}</p>
                          <StarRow rating={r.rating} />
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                            r.status === 'pending'  ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-600'
                          }`}>{r.status}</span>
                          <span className="text-[11px] text-slate-400 capitalize">{r.type}: {r.targetId}</span>
                        </div>
                        <p className="font-semibold text-slate-800 mt-1.5">{r.title}</p>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{r.text}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span>{fmtShort(r.createdAt)}</span>
                          <span>{LOCALE_NAMES[r.locale] ?? r.locale}</span>
                          <span>{r.helpful} helpful votes</span>
                        </div>
                      </div>
                    </div>

                    {/* Moderation actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {r.status !== 'approved' && (
                        <button
                          onClick={() => void moderateReview(r.id, 'approved')}
                          className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />Approve
                        </button>
                      )}
                      {r.status !== 'rejected' && (
                        <button
                          onClick={() => void moderateReview(r.id, 'rejected')}
                          className="flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── DESTINATIONS ── */}
          {tab === 'destinations' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Destinations</h3>
                <p className="text-xs text-slate-400 mt-0.5">{destinations.length} active listings</p>
              </div>
              {destinations.length === 0 ? <SectionEmpty icon={MapPin} text="No destinations found" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Name', 'Country', 'Slug', 'From price'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {destinations.map(d => (
                        <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-slate-900">{d.name}</td>
                          <td className="px-5 py-3.5 text-slate-600">{d.country}</td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400">{d.slug}</td>
                          <td className="px-5 py-3.5 font-semibold text-blue-700">{d.currency} {d.flightPrice.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── HOTELS ── */}
          {tab === 'hotels' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Hotels</h3>
                <p className="text-xs text-slate-400 mt-0.5">{hotels.length} listed properties</p>
              </div>
              {hotels.length === 0 ? <SectionEmpty icon={Hotel} text="No hotels found" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Hotel', 'Location', 'Stars', 'Rating', 'Price/night'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {hotels.map(h => (
                        <tr key={h.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-slate-900">{h.name}</td>
                          <td className="px-5 py-3.5 text-slate-600">{h.city}, {h.country}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex gap-0.5">
                              {Array.from({ length: h.stars }).map((_, i) => <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />)}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{h.rating}</span>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-blue-700">${h.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── SECURITY CENTER ── */}
          {tab === 'security' && (
            <div className="space-y-5">
              {/* Stat cards */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={ShieldCheck} label="Logins Today" value={security?.stats.todayLogins ?? 0} color="bg-emerald-600" sub="Successful authentications" />
                <StatCard icon={AlertTriangle} label="Failed Today" value={security?.stats.todayFailed ?? 0} color="bg-amber-500" sub="Last 24 hours" />
                <StatCard icon={ShieldAlert} label="Suspicious IPs" value={security?.stats.suspiciousIps ?? 0} color="bg-red-600" sub="3+ failed attempts" />
                <StatCard icon={Activity} label="Audit Events" value={security?.stats.totalEvents ?? 0} color="bg-slate-600" sub="All-time log entries" />
              </div>

              {/* Suspicious IPs */}
              {(security?.suspiciousIps?.length ?? 0) > 0 && (
                <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-red-100 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    <h3 className="font-semibold text-slate-900 text-sm">Suspicious IP Addresses</h3>
                    <span className="ml-auto text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      {security!.suspiciousIps.length} flagged
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-red-50/50 border-b border-red-100">
                          {['IP Address', 'Failed Attempts', 'Last Seen'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {security!.suspiciousIps.map(({ ip, count, lastTs }) => (
                          <tr key={ip} className="hover:bg-red-50/30 transition-colors">
                            <td className="px-5 py-3.5 font-mono text-sm text-slate-900">{ip}</td>
                            <td className="px-5 py-3.5">
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${count >= 10 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                {count} attempts
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-400">{fmt(lastTs)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {(security?.suspiciousIps?.length ?? 0) === 0 && (
                <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">No suspicious activity detected</p>
                    <p className="text-xs text-slate-500 mt-0.5">All IPs have fewer than 3 failed login attempts.</p>
                  </div>
                </div>
              )}

              {/* Audit log */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-slate-500" />
                  <h3 className="font-semibold text-slate-900 text-sm">Audit Log</h3>
                  <span className="ml-auto text-[11px] text-slate-400">Last {security?.auditLog?.length ?? 0} events</span>
                </div>
                {(security?.auditLog?.length ?? 0) === 0 ? (
                  <SectionEmpty icon={Activity} text="No audit events yet. Log in and out to generate entries." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          {['Time', 'Action', 'User', 'IP Address', 'User Agent'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {security!.auditLog.map((entry, i) => {
                          const { label, color } = auditActionLabel(entry.action);
                          return (
                            <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-5 py-3 text-xs text-slate-400 whitespace-nowrap">{fmt(entry.ts)}</td>
                              <td className="px-5 py-3">
                                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${color}`}>{label}</span>
                              </td>
                              <td className="px-5 py-3 text-xs text-slate-600 max-w-[140px] truncate">{entry.email || '—'}</td>
                              <td className="px-5 py-3 font-mono text-xs text-slate-600">{entry.ip}</td>
                              <td className="px-5 py-3 text-xs text-slate-400 max-w-[200px] truncate">{entry.userAgent}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Rate limiter info */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-500" />Rate Limiting Configuration
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Admin Login', val: '5 attempts / 15 min', store: 'PostgreSQL' },
                    { label: 'Contact Form', val: '5 messages / 15 min', store: 'PostgreSQL' },
                    { label: 'Newsletter', val: '3 attempts / 10 min', store: 'PostgreSQL' },
                    { label: 'Global API', val: '120 req / 1 min', store: 'PostgreSQL' },
                  ].map(({ label, val, store }) => (
                    <div key={label} className="bg-slate-50 rounded-xl p-3.5">
                      <p className="text-xs font-semibold text-slate-500 mb-1">{label}</p>
                      <p className="text-sm font-semibold text-slate-900">{val}</p>
                      <p className="text-[11px] text-emerald-600 font-medium mt-1">{store} · sliding window</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── USERS ── */}
          {tab === 'users' && (
            <div className="space-y-5">
              {/* Stat row */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={Users}     label="Total Users"    value={usersTotal}                                                            color="bg-blue-600"   sub="Registered accounts" />
                <StatCard icon={CheckCircle} label="Verified"    value={adminUsers.filter(u => u.emailVerified).length}                         color="bg-emerald-600" sub="Email confirmed" />
                <StatCard icon={UserX}     label="Disabled"       value={adminUsers.filter(u => u.disabled).length}                             color="bg-red-600"    sub="Locked accounts" />
                <StatCard icon={UserCheck} label="Admins"         value={adminUsers.filter(u => ['admin','super_admin','moderator'].includes(u.role)).length} color="bg-purple-600" sub="Staff accounts" />
              </div>

              {/* Filters */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
                  <h3 className="font-semibold text-slate-900 text-sm flex-1">All Users</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                      placeholder="Search name or email…"
                      className="pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-48"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={e => setUserRoleFilter(e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none bg-white">
                    <option value="">All roles</option>
                    {['customer','moderator','admin','super_admin'].map(r => (
                      <option key={r} value={r}>{r.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['User', 'Role', 'Status', 'Joined', 'Last Login', 'Actions'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredUsers.length === 0 ? (
                        <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">No users found</td></tr>
                      ) : filteredUsers.map(u => (
                        <tr key={u.id} className={`hover:bg-slate-50 transition-colors ${u.disabled ? 'opacity-60' : ''}`}>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                                {(u.name || u.email)[0]!.toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 text-xs truncate max-w-[140px]">{u.name || '(no name)'}</p>
                                <p className="text-[11px] text-slate-400 truncate max-w-[140px]">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={u.role}
                              onChange={e => void changeUserRole(u.id, e.target.value)}
                              disabled={updatingUser === u.id}
                              className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none disabled:opacity-50">
                              {['customer','moderator','admin','super_admin'].map(r => (
                                <option key={r} value={r}>{r.replace('_', ' ')}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-col gap-1">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${u.emailVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                {u.emailVerified ? <CheckCircle className="w-2.5 h-2.5" /> : null}{u.emailVerified ? 'Verified' : 'Unverified'}
                              </span>
                              {u.disabled && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600">Disabled</span>}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-400">{fmtShort(u.createdAt)}</td>
                          <td className="px-5 py-3.5 text-xs text-slate-400">{u.lastLogin ? fmtShort(u.lastLogin) : '—'}</td>
                          <td className="px-5 py-3.5">
                            <button
                              onClick={() => void toggleDisableUser(u.id, !u.disabled)}
                              disabled={updatingUser === u.id}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                                u.disabled
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-red-50 text-red-600 hover:bg-red-100'
                              }`}>
                              {updatingUser === u.id ? '…' : u.disabled ? 'Enable' : 'Disable'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── AFFILIATE ── */}
          {tab === 'affiliate' && affiliate && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
                <StatCard icon={Link2}      label="Total Clicks"       value={affiliate.stats.totalClicks}                      color="bg-blue-600"   sub="All time" />
                <StatCard icon={TrendingUp} label="Clicks Today"       value={affiliate.stats.clicksToday}                      color="bg-emerald-600" sub="Last 24 hours" />
                <StatCard icon={Activity}   label="This Month"         value={affiliate.stats.clicksThisMonth}                  color="bg-purple-600" sub="Current period" />
                <StatCard icon={DollarSign} label="Est. Revenue"       value={`$${affiliate.stats.estimatedRevenue}`}           color="bg-amber-600"  sub="Estimated commissions" />
                <StatCard icon={DollarSign} label="Monthly Revenue"    value={`$${affiliate.stats.monthlyRevenue}`}             color="bg-orange-600" sub="This month estimate" />
                <StatCard icon={CheckCircle} label="Conversion Rate"   value={affiliate.stats.conversionRate}                   color="bg-teal-600"   sub="Click-to-booking est." />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Clicks by type */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="font-semibold text-slate-900 text-sm mb-4">Clicks by Type</h3>
                  <div className="space-y-3">
                    {affiliate.byType.map(({ type, count }) => {
                      const max = Math.max(...affiliate.byType.map(t => t.count), 1);
                      return (
                        <div key={type}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-slate-600 capitalize">{type}</span>
                            <span className="text-xs font-bold text-slate-900 tabular-nums">{count.toLocaleString()}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full bg-blue-500 transition-all duration-700"
                              style={{ width: `${(count / max) * 100}%` }} />
                          </div>
                        </div>
                      );
                    })}
                    {affiliate.byType.length === 0 && (
                      <p className="text-sm text-slate-400 text-center py-4">No clicks recorded yet</p>
                    )}
                  </div>
                </div>

                {/* Top entities */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">Top Performing Entities</h3>
                  </div>
                  <ul className="divide-y divide-slate-50">
                    {affiliate.topEntities.length === 0 ? (
                      <li className="px-5 py-10 text-center text-sm text-slate-400">No data yet</li>
                    ) : affiliate.topEntities.slice(0, 8).map((e, i) => (
                      <li key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                        <span className="text-xs font-bold text-slate-400 tabular-nums w-4">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">{e.entityId ?? '(unknown)'}</p>
                          <p className="text-[10px] text-slate-400 capitalize">{e.type}</p>
                        </div>
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                          {e.count} clicks
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-900 mb-1">Affiliate Integration</h4>
                    <p className="text-xs text-amber-700 leading-relaxed">
                      Ready for Travelpayouts integration. Each "Book Now" click is tracked via <code className="bg-amber-100 px-1 rounded">POST /api/affiliate/click</code>.
                      Connect your Travelpayouts account to replace estimated rates with real commission data.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {tab === 'settings' && (
            <div className="space-y-5 max-w-2xl">

              {/* ── Current session ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />Session
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-3 border-b border-slate-50">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Signed in as</p>
                      <p className="text-xs text-slate-500 mt-0.5">{adminEmail || '—'}</p>
                    </div>
                    <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">Active</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-slate-50">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Authentication</p>
                      <p className="text-xs text-slate-500 mt-0.5">Email + bcrypt (cost 12) · httpOnly · SameSite=Strict</p>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Auto-logout</p>
                      <p className="text-xs text-slate-500 mt-0.5">30 minutes of inactivity</p>
                    </div>
                    <Clock className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
                <button
                  onClick={() => void logout()}
                  className="mt-4 flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />Sign out of admin panel
                </button>
              </div>

              {/* ── Change password ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-1 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-500" />Change Password
                </h3>
                <p className="text-xs text-slate-400 mb-4">Must be 12+ chars with uppercase, lowercase, number, and special character.</p>
                <form onSubmit={e => void handleChangePassword(e)} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Current Password</label>
                    <input
                      type="password"
                      value={pwCurrent}
                      onChange={e => setPwCurrent(e.target.value)}
                      required
                      autoComplete="current-password"
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">New Password</label>
                      <input
                        type="password"
                        value={pwNew}
                        onChange={e => setPwNew(e.target.value)}
                        required
                        minLength={12}
                        autoComplete="new-password"
                        placeholder="Min. 12 characters"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Confirm New</label>
                      <input
                        type="password"
                        value={pwConfirm}
                        onChange={e => setPwConfirm(e.target.value)}
                        required
                        autoComplete="new-password"
                        placeholder="Repeat new password"
                        className={`w-full rounded-xl border px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all ${
                          pwConfirm && pwNew !== pwConfirm ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-blue-400'
                        }`}
                      />
                    </div>
                  </div>
                  {pwMsg && (
                    <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl ${pwMsg.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                      {pwMsg.ok ? <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                      {pwMsg.text}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={pwLoading || !pwCurrent || !pwNew || !pwConfirm}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2.5 rounded-xl transition-colors shadow-sm shadow-blue-600/25"
                  >
                    {pwLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    {pwLoading ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              </div>

              {/* ── Change email ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-1 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500" />Change Email Address
                </h3>
                <p className="text-xs text-slate-400 mb-4">Confirm your password to change the admin email. This affects your login credentials.</p>
                <form onSubmit={e => void handleChangeEmail(e)} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Confirm Password</label>
                    <input
                      type="password"
                      value={emPassword}
                      onChange={e => setEmPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your current password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">New Email Address</label>
                    <input
                      type="email"
                      value={emNew}
                      onChange={e => setEmNew(e.target.value)}
                      required
                      autoComplete="email"
                      placeholder="new@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                  </div>
                  {emMsg && (
                    <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl ${emMsg.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                      {emMsg.ok ? <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                      {emMsg.text}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={emLoading || !emPassword || !emNew}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2.5 rounded-xl transition-colors shadow-sm shadow-blue-600/25"
                  >
                    {emLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Mail className="w-4 h-4" />}
                    {emLoading ? 'Updating…' : 'Update Email'}
                  </button>
                </form>
              </div>

              {/* ── Login history ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-slate-500" />Login History
                  </h3>
                  <span className="text-xs text-slate-400">Last {loginHistory.length} events</span>
                </div>
                {historyLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : loginHistory.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No login events recorded yet.</p>
                ) : (
                  <div className="space-y-1">
                    {loginHistory.slice(0, 30).map((entry, i) => {
                      const isOk  = entry.action === 'login_success' || entry.action === 'password_changed' || entry.action.startsWith('email_changed') || entry.action === 'logout' || entry.action === 'password_reset_success';
                      const isBad = entry.action === 'login_failed';
                      const actionLabel: Record<string, string> = {
                        login_success: '✓ Login success',
                        login_failed:  '✗ Login failed',
                        logout:        '↩ Logout',
                        password_changed: '🔑 Password changed',
                        password_reset_requested: '📧 Reset requested',
                        password_reset_success:   '✓ Password reset',
                      };
                      const label = actionLabel[entry.action] ?? entry.action;
                      return (
                        <div key={i} className="flex items-center justify-between py-2 px-3 rounded-xl text-xs hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`font-medium ${isBad ? 'text-red-600' : isOk ? 'text-slate-700' : 'text-slate-500'}`}>{label}</span>
                            <span className="text-slate-400 font-mono truncate">{entry.ip}</span>
                          </div>
                          <span className="text-slate-400 shrink-0 ml-2">
                            {new Date(entry.ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ── Platform info ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-slate-900 text-sm mb-4">Platform Information</h3>
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  {[
                    ['Brand', 'Gozy Travel'], ['Domain', 'gozytravel.com'],
                    ['Email', 'support@gozytravel.com'], ['Languages', '8 (AR default, RTL)'],
                    ['Affiliate', 'Travelpayouts ready'], ['Reviews', `${stats?.reviews ?? 0} approved, ${stats?.pendingReviews ?? 0} pending`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-col">
                      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{k}</p>
                      <p className="text-slate-900 font-medium mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Data storage ── */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900 text-sm">Data Storage</h3>
                  <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />PostgreSQL
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  {[
                    { label: 'Newsletter subscribers', value: stats?.subscribers ?? 0, table: 'newsletter_subscribers' },
                    { label: 'Contact messages', value: stats?.messages ?? 0, table: 'contact_messages' },
                    { label: 'Page view events', value: stats?.visitorsTotal ?? 0, table: 'analytics_events' },
                    { label: 'Destination views', value: analytics?.topDestinations?.reduce((s, d) => s + d.count, 0) ?? '—', table: 'destination_views' },
                    { label: 'Hotel search views', value: analytics?.topHotels?.reduce((s, h) => s + h.count, 0) ?? '—', table: 'hotel_views' },
                    { label: 'Search events', value: analytics?.topSearchRoutes?.reduce((s, r) => s + r.count, 0) ?? '—', table: 'searches' },
                    { label: 'Approved reviews', value: stats?.reviews ?? 0, table: 'reviews' },
                    { label: 'Pending reviews', value: stats?.pendingReviews ?? 0, table: 'reviews' },
                  ].map(({ label, value, table }) => (
                    <div key={label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                      <div>
                        <p className="font-medium text-slate-900">{label}</p>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{table}</p>
                      </div>
                      <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full tabular-nums">
                        {typeof value === 'number' ? value.toLocaleString() : value} records
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
