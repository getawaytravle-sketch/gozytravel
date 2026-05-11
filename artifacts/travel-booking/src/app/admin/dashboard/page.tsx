'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Mail, MapPin, Hotel,
  LogOut, Plane, RefreshCw, ChevronDown, ChevronUp,
  TrendingUp, MessageSquare, Bell
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Stats {
  subscribers: number;
  messages: number;
  destinations: number;
  hotels: number;
}

interface Subscriber {
  email: string;
  subscribedAt: string;
  locale: string;
}

interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function localeName(code: string) {
  const names: Record<string, string> = {
    ar: '🇸🇦 Arabic', en: '🇬🇧 English', tr: '🇹🇷 Turkish',
    fr: '🇫🇷 French', de: '🇩🇪 German', es: '🇪🇸 Spanish',
    ru: '🇷🇺 Russian', zh: '🇨🇳 Chinese',
  };
  return names[code] ?? code.toUpperCase();
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon, label, value, color, sub,
}: {
  icon: React.ElementType; label: string; value: number | string;
  color: string; sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'subscribers' | 'messages'>('overview');
  const [expandedMsg, setExpandedMsg] = useState<string | null>(null);

  const apiFetch = useCallback(async (url: string, tok: string) => {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${tok}` },
    });
    if (res.status === 401) {
      sessionStorage.removeItem('admin_token');
      router.push('/admin/login');
      throw new Error('Unauthorized');
    }
    return res.json() as Promise<unknown>;
  }, [router]);

  const loadData = useCallback(async (tok: string) => {
    setLoading(true);
    try {
      const [s, subs, msgs] = await Promise.all([
        apiFetch('/api/admin/stats', tok) as Promise<Stats>,
        apiFetch('/api/admin/subscribers', tok) as Promise<Subscriber[]>,
        apiFetch('/api/admin/messages', tok) as Promise<ContactMessage[]>,
      ]);
      setStats(s);
      setSubscribers(subs);
      setMessages(msgs);
    } catch { /* handled in apiFetch */ } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    const tok = sessionStorage.getItem('admin_token');
    if (!tok) { router.push('/admin/login'); return; }
    setToken(tok);
    void loadData(tok);
  }, [router, loadData]);

  function handleLogout() {
    sessionStorage.removeItem('admin_token');
    router.push('/admin/login');
  }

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
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-100 flex flex-col shrink-0 shadow-sm">
        {/* Logo */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm leading-none">Gozy Travel</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'subscribers', label: 'Subscribers', icon: Bell },
            { id: 'messages', label: 'Messages', icon: MessageSquare },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {id === 'subscribers' && stats && (
                <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-semibold">
                  {stats.subscribers}
                </span>
              )}
              {id === 'messages' && stats && (
                <span className="ml-auto text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full font-semibold">
                  {stats.messages}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <button
            onClick={() => token && void loadData(token)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            Refresh data
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'subscribers' && 'Newsletter Subscribers'}
              {activeTab === 'messages' && 'Contact Messages'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            View site →
          </a>
        </div>

        <div className="p-8">
          {/* ── Overview ── */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard icon={Bell} label="Newsletter Subscribers" value={stats?.subscribers ?? 0} color="bg-blue-600" sub="Total signups" />
                <StatCard icon={MessageSquare} label="Contact Messages" value={stats?.messages ?? 0} color="bg-orange-500" sub="Form submissions" />
                <StatCard icon={MapPin} label="Destinations" value={stats?.destinations ?? 0} color="bg-emerald-600" sub="Active destinations" />
                <StatCard icon={Hotel} label="Hotels" value={stats?.hotels ?? 0} color="bg-purple-600" sub="Listed properties" />
              </div>

              {/* Recent activity split */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent subscribers */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">Recent Subscribers</h3>
                    <button onClick={() => setActiveTab('subscribers')} className="text-xs text-blue-600 hover:underline font-medium">View all</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {subscribers.slice(0, 5).length === 0 ? (
                      <div className="px-6 py-8 text-center text-sm text-slate-400">No subscribers yet</div>
                    ) : subscribers.slice(0, 5).map((s, i) => (
                      <div key={i} className="flex items-center justify-between px-6 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{s.email}</p>
                            <p className="text-xs text-slate-400">{localeName(s.locale)}</p>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0 ml-2">{formatDate(s.subscribedAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent messages */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">Recent Messages</h3>
                    <button onClick={() => setActiveTab('messages')} className="text-xs text-blue-600 hover:underline font-medium">View all</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {messages.slice(0, 5).length === 0 ? (
                      <div className="px-6 py-8 text-center text-sm text-slate-400">No messages yet</div>
                    ) : messages.slice(0, 5).map((m) => (
                      <div key={m.id} className="flex items-center justify-between px-6 py-3 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                            <Mail className="w-4 h-4 text-orange-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{m.firstName} {m.lastName}</p>
                            <p className="text-xs text-slate-400 truncate">{m.subject}</p>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">{formatDate(m.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-semibold text-slate-900 text-sm mb-4">Platform Stats</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Conversion rate</p>
                      <p className="text-sm font-semibold text-slate-900">—</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Languages active</p>
                      <p className="text-sm font-semibold text-slate-900">8</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-orange-500 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Countries covered</p>
                      <p className="text-sm font-semibold text-slate-900">12</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Subscribers tab ── */}
          {activeTab === 'subscribers' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">All Subscribers</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{subscribers.length} total</p>
                </div>
              </div>
              {subscribers.length === 0 ? (
                <div className="py-16 text-center">
                  <Bell className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">No subscribers yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">#</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Language</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subscribed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {subscribers.map((s, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-3.5 text-slate-400 font-mono text-xs">{subscribers.length - i}</td>
                          <td className="px-6 py-3.5 font-medium text-slate-900">{s.email}</td>
                          <td className="px-6 py-3.5 text-slate-600">{localeName(s.locale)}</td>
                          <td className="px-6 py-3.5 text-slate-400 text-xs">{formatDate(s.subscribedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── Messages tab ── */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{messages.length} message{messages.length !== 1 ? 's' : ''}</p>
              </div>
              {messages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-16 text-center">
                  <MessageSquare className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">No contact messages yet</p>
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50/50 transition-colors"
                      onClick={() => setExpandedMsg(expandedMsg === m.id ? null : m.id)}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-orange-600">
                            {m.firstName[0]}{m.lastName[0]}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-sm">{m.firstName} {m.lastName}</p>
                          <p className="text-xs text-slate-500 truncate">{m.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <span className="text-xs text-slate-400 hidden sm:block">{formatDate(m.createdAt)}</span>
                        {expandedMsg === m.id
                          ? <ChevronUp className="w-4 h-4 text-slate-400" />
                          : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>
                    {expandedMsg === m.id && (
                      <div className="px-6 pb-5 border-t border-slate-100">
                        <div className="grid sm:grid-cols-2 gap-4 mt-4 mb-4">
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">From</p>
                            <p className="text-sm font-medium text-slate-900">{m.firstName} {m.lastName}</p>
                            <a href={`mailto:${m.email}`} className="text-sm text-blue-600 hover:underline">{m.email}</a>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Received</p>
                            <p className="text-sm text-slate-600">{formatDate(m.createdAt)}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Message</p>
                          <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {m.message}
                          </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <a
                            href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" /> Reply by email
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
