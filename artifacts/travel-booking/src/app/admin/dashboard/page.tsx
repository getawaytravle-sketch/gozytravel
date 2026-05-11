'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Mail, MapPin, Hotel, LogOut,
  Plane, RefreshCw, ChevronDown, ChevronUp, TrendingUp,
  MessageSquare, Bell, BarChart2, Settings, Globe, ExternalLink,
  Monitor, Smartphone, Tablet, Menu, X,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';

// ── Types ──────────────────────────────────────────────────────────────────────
interface Stats {
  subscribers: number; messages: number; destinations: number; hotels: number;
  visitorsToday: number; visitorsWeek: number; visitorsMonth: number; visitorsTotal: number;
}
interface Subscriber { email: string; subscribedAt: string; locale: string; }
interface ContactMessage { id: string; firstName: string; lastName: string; email: string; subject: string; message: string; createdAt: string; }
interface Analytics {
  today: number; week: number; month: number; total: number;
  dailyVisitors: { date: string; count: number }[];
  topPages: { path: string; count: number }[];
  locales: { locale: string; count: number }[];
  devices: { device: string; count: number }[];
}
interface Destination { id: string; name: string; slug: string; country: string; flightPrice: number; currency: string; }
interface HotelItem { id: string; name: string; city: string; country: string; stars: number; rating: number; price: number; }

type Tab = 'overview' | 'analytics' | 'subscribers' | 'messages' | 'destinations' | 'hotels' | 'settings';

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

// ── Sub-components ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: number | string; sub?: string; color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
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

// ── Main ───────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [hotels, setHotels] = useState<HotelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('overview');
  const [expandedMsg, setExpandedMsg] = useState<string | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Auth helpers ──
  const logout = useCallback((reason?: string) => {
    sessionStorage.removeItem('admin_token');
    localStorage.removeItem('admin_token');
    router.push(reason ? `/admin/login?reason=${reason}` : '/admin/login');
  }, [router]);

  const apiFetch = useCallback(async <T,>(url: string, tok: string): Promise<T> => {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${tok}` } });
    if (res.status === 401) { logout(); throw new Error('Unauthorized'); }
    return res.json() as Promise<T>;
  }, [logout]);

  // ── Inactivity auto-logout ──
  useEffect(() => {
    const reset = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      inactivityTimer.current = setTimeout(() => logout('timeout'), INACTIVITY_MS);
    };
    reset();
    const events = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      events.forEach(ev => window.removeEventListener(ev, reset));
    };
  }, [logout]);

  // ── Load data ──
  const loadData = useCallback(async (tok: string) => {
    setLoading(true);
    try {
      const [s, subs, msgs, ana, dests, htls] = await Promise.all([
        apiFetch<Stats>('/api/admin/stats', tok),
        apiFetch<Subscriber[]>('/api/admin/subscribers', tok),
        apiFetch<ContactMessage[]>('/api/admin/messages', tok),
        apiFetch<Analytics>('/api/admin/analytics', tok),
        fetch('/api/destinations/popular').then(r => r.json()) as Promise<Destination[]>,
        fetch('/api/hotels/trending').then(r => r.json()) as Promise<HotelItem[]>,
      ]);
      setStats(s); setSubscribers(subs); setMessages(msgs);
      setAnalytics(ana); setDestinations(dests); setHotels(htls);
    } catch { /* handled */ } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    const tok = sessionStorage.getItem('admin_token') ?? localStorage.getItem('admin_token');
    if (!tok) { router.push('/admin/login'); return; }
    setToken(tok);
    void loadData(tok);
  }, [router, loadData]);

  // ── Sidebar nav config ──
  const navItems: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'subscribers', label: 'Subscribers', icon: Bell, badge: stats?.subscribers },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: stats?.messages },
    { id: 'destinations', label: 'Destinations', icon: MapPin, badge: stats?.destinations },
    { id: 'hotels', label: 'Hotels', icon: Hotel, badge: stats?.hotels },
    { id: 'settings', label: 'Settings', icon: Settings },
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
              }`}>{badge}</span>
            )}
          </button>
        ))}
      </>
    );
  }

  // ── Tab title ──
  const tabTitle: Record<Tab, string> = {
    overview: 'Dashboard Overview', analytics: 'Visitor Analytics',
    subscribers: 'Newsletter Subscribers', messages: 'Contact Messages',
    destinations: 'Destinations', hotels: 'Hotels', settings: 'Settings',
  };

  if (!token || loading) {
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
          <button onClick={() => token && void loadData(token)} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <RefreshCw className="w-4 h-4 shrink-0" />Refresh
          </button>
          <a href="/" target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <ExternalLink className="w-4 h-4 shrink-0" />View site
          </a>
          <button onClick={() => logout()} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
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
              <button onClick={() => logout()} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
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
            <button onClick={() => token && void loadData(token)} className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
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
                <StatCard icon={MapPin} label="Destinations" value={stats?.destinations ?? 0} color="bg-teal-600" sub="Active listings" />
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
                              <p className="text-sm font-medium text-slate-900 truncate">{m.firstName} {m.lastName}</p>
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
                <StatCard icon={TrendingUp} label="This Month" value={analytics?.month ?? 0} color="bg-purple-600" sub="Last 30 days" />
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
                      <Tooltip
                        contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 10, color: '#f8fafc', fontSize: 12 }}
                        itemStyle={{ color: '#93c5fd' }}
                        labelStyle={{ color: '#94a3b8' }}
                      />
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
                    <SectionEmpty icon={BarChart2} text="No data yet — visitors will appear here" />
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

                {/* Locale + device breakdown */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="font-semibold text-slate-900 text-sm mb-5">Language & Device</h3>
                  {(analytics?.locales?.length ?? 0) === 0 ? (
                    <SectionEmpty icon={Globe} text="No data yet" />
                  ) : (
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
                          {analytics!.locales.slice(0, 4).map((l, i) => (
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
            </>
          )}

          {/* ── SUBSCRIBERS ── */}
          {tab === 'subscribers' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Newsletter Subscribers</h3>
                <p className="text-xs text-slate-400 mt-0.5">{subscribers.length} total</p>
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
              <p className="text-sm text-slate-500">{messages.length} message{messages.length !== 1 ? 's' : ''}</p>
              {messages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm"><SectionEmpty icon={MessageSquare} text="No contact messages yet" /></div>
              ) : messages.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <button
                    type="button"
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50/50 transition-colors"
                    onClick={() => setExpandedMsg(expandedMsg === m.id ? null : m.id)}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center shrink-0 text-sm font-bold text-orange-600">
                        {m.firstName[0]}{m.lastName[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 text-sm">{m.firstName} {m.lastName}</p>
                        <p className="text-xs text-slate-500 truncate">{m.subject}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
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
                      <div className="mt-4">
                        <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
                          <Mail className="w-3.5 h-3.5" />Reply by email
                        </a>
                      </div>
                    </div>
                  )}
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
              {destinations.length === 0 ? <SectionEmpty icon={MapPin} text="No destinations loaded" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Destination', 'Slug', 'Country', 'From price'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {destinations.map((d) => (
                        <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-teal-100 rounded-lg flex items-center justify-center shrink-0"><MapPin className="w-3.5 h-3.5 text-teal-600" /></div>
                              <span className="font-medium text-slate-900">{d.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{d.slug}</td>
                          <td className="px-5 py-3.5 text-slate-600">{d.country}</td>
                          <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                            {d.currency} {d.flightPrice?.toLocaleString()}
                          </td>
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
              {hotels.length === 0 ? <SectionEmpty icon={Hotel} text="No hotels loaded" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Hotel', 'City', 'Stars', 'Rating', 'Price / night'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {hotels.map((h) => (
                        <tr key={h.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-rose-100 rounded-lg flex items-center justify-center shrink-0"><Hotel className="w-3.5 h-3.5 text-rose-600" /></div>
                              <span className="font-medium text-slate-900">{h.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{h.city}</td>
                          <td className="px-5 py-3.5 text-amber-500">{'★'.repeat(h.stars)}</td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                              ★ {h.rating?.toFixed(1)}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                            USD {h.price?.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── SETTINGS ── */}
          {tab === 'settings' && (
            <div className="space-y-5 max-w-2xl">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-4">Authentication</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Admin Password</p>
                    <p className="text-sm text-slate-700">Set via <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">ADMIN_PASSWORD</code> env var</p>
                    <p className="text-xs text-slate-400 mt-1">Default: REDACTED</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Session Secret</p>
                    <p className="text-sm text-slate-700">Set via <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">SESSION_SECRET</code> env var</p>
                    <p className="text-xs text-slate-400 mt-1">Used for HMAC token signing</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Token TTL</p>
                    <p className="text-sm text-slate-700">24 hours</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Auto-logout</p>
                    <p className="text-sm text-slate-700">30 min inactivity</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-4">Platform</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ['Brand', 'Gozy Travel'], ['Domain', 'gozytravel.com'],
                    ['Email', 'support@gozytravel.com'], ['Languages', '8 (AR default)'],
                    ['Primary color', '#0057B8 (Ocean Blue)'], ['Font', 'Plus Jakarta Sans'],
                    ['Affiliate', 'Travelpayouts ready'], ['API', 'Express 5 / Port 8080'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-0.5">{k}</p>
                      <p className="text-sm text-slate-800 font-medium">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-4 mb-4">Data Storage</h3>
                <div className="space-y-3">
                  {[
                    { file: 'subscribers.json', desc: 'Newsletter signups', count: stats?.subscribers ?? 0, color: 'bg-blue-100 text-blue-700' },
                    { file: 'messages.json', desc: 'Contact form submissions', count: stats?.messages ?? 0, color: 'bg-orange-100 text-orange-700' },
                    { file: 'analytics.json', desc: 'Page view events', count: analytics?.total ?? 0, color: 'bg-purple-100 text-purple-700' },
                  ].map(({ file, desc, count, color }) => (
                    <div key={file} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900 font-mono">{file}</p>
                        <p className="text-xs text-slate-400">{desc}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{count} records</span>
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
