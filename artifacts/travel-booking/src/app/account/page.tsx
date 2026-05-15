'use client';

import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, Heart, Search, Trophy, Shield, LogOut,
  Mail, Globe, Calendar, CheckCircle, AlertCircle,
  Trash2, Star, Send, Edit3, Lock, Eye, EyeOff,
  Loader2, ChevronRight, ChevronLeft, MapPin, Plane,
  BookOpen, Hotel, Package, X,
} from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { accountMessages, type AccountMessages } from '@/lib/accountMessages';
import { localeNames } from '@/i18n/routing';

// ── Types ─────────────────────────────────────────────────────────────────────
interface UserProfile {
  id: number; name: string; email: string; role: string;
  locale: string; emailVerified: boolean; createdAt: string; lastLogin: string | null;
}
interface Loyalty {
  tier: string; pointsBalance: number; searchesCount: number;
  hotelClicks: number; flightClicks: number; bookingCount: number;
}
interface SavedSearch { id: number; type: string; label: string; params: Record<string, unknown>; createdAt: string; }
interface Favorite { id: number; destinationSlug: string; createdAt: string; }
interface Booking {
  id: number; userId: number; bookingType: string; provider: string;
  bookingReference: string; origin: string | null; destination: string;
  departureDate: string | null; returnDate: string | null;
  amount: string | null; currency: string; status: string;
  passengerCount: number | null; cabinClass: string | null;
  hotelName: string | null; nights: number | null;
  metadata: string | null; createdAt: string; updatedAt: string;
}
interface BookingStats { total: number; upcoming: number; completed: number; canceled: number; }

type Tab = 'profile' | 'bookings' | 'loyalty' | 'searches' | 'favorites' | 'security';

const ROLE_BADGE: Record<string, string> = {
  customer:    'bg-slate-100 text-slate-600',
  moderator:   'bg-blue-100 text-blue-700',
  admin:       'bg-purple-100 text-purple-700',
  super_admin: 'bg-amber-100 text-amber-700',
};
const TIER_COLORS: Record<string, string> = {
  bronze:   'from-amber-600 to-amber-800',
  silver:   'from-slate-400 to-slate-600',
  gold:     'from-yellow-400 to-yellow-600',
  platinum: 'from-cyan-400 to-blue-600',
};
const TIER_NEXT: Record<string, { next: string; at: number }> = {
  bronze:   { next: 'Silver',   at: 200  },
  silver:   { next: 'Gold',     at: 500  },
  gold:     { next: 'Platinum', at: 1000 },
  platinum: { next: 'Platinum', at: 1000 },
};

function apiFetch<T>(url: string, opts?: RequestInit): Promise<T> {
  return fetch(url, { credentials: 'include', ...opts }).then(r => {
    if (!r.ok) throw Object.assign(new Error(), { status: r.status });
    return r.json() as Promise<T>;
  });
}

function fmt(iso: string, locale: string) {
  const lc = locale === 'zh' ? 'zh-CN' : locale === 'ar' ? 'ar-SA' : locale;
  try {
    return new Date(iso).toLocaleDateString(lc, { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function AccountPage() {
  const router = useRouter();
  const { locale, isRTL, dir } = useAuthLocale();
  const at = { ...accountMessages['en']!, ...(accountMessages[locale] ?? {}) } as AccountMessages;
  const homeUrl = locale === 'ar' ? '/' : `/${locale}`;
  const flightsPath = locale === 'ar' ? '/flights' : `/${locale}/flights`;
  const destsPath   = locale === 'ar' ? '/destinations' : `/${locale}/destinations`;

  const [tab, setTab]           = useState<Tab>('profile');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingStats, setBookingStats] = useState<BookingStats>({ total: 0, upcoming: 0, completed: 0, canceled: 0 });
  const [bookingFilter, setBookingFilter] = useState<'all' | 'upcoming' | 'past' | 'canceled'>('all');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [user, setUser]         = useState<UserProfile | null>(null);
  const [loyalty, setLoyalty]   = useState<Loyalty | null>(null);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading]   = useState(true);

  const [editName, setEditName]     = useState('');
  const [editLocale, setEditLocale] = useState('');
  const [saving, setSaving]         = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [curPw, setCurPw]   = useState('');
  const [newPw, setNewPw]   = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg]   = useState('');
  const [pwErr, setPwErr]   = useState('');

  const [verifyMsg, setVerifyMsg]         = useState('');
  const [verifySending, setVerifySending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const me = await apiFetch<UserProfile>('/api/auth/me');
      setUser(me);
      setEditName(me.name);
      setEditLocale(me.locale);
    } catch {
      const accountPath = locale === 'ar' ? '/account' : `/${locale}/account`;
      router.replace(`/auth/login?redirect=${encodeURIComponent(accountPath)}`);
      return;
    }
    await Promise.allSettled([
      apiFetch<Loyalty>('/api/user/loyalty').then(setLoyalty),
      apiFetch<SavedSearch[]>('/api/user/saved-searches').then(setSearches),
      apiFetch<Favorite[]>('/api/user/favorites').then(setFavorites),
      apiFetch<{ bookings: Booking[]; stats: BookingStats }>('/api/bookings').then(d => {
        setBookings(d.bookings); setBookingStats(d.stats);
      }),
    ]);
    setLoading(false);
  }, [router, locale]);

  useEffect(() => { void loadData(); }, [loadData]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const t = new URLSearchParams(window.location.search).get('tab') as Tab;
    const valid: Tab[] = ['profile', 'bookings', 'loyalty', 'searches', 'favorites', 'security'];
    if (t && valid.includes(t)) setTab(t);
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    router.push(homeUrl);
  }

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true); setProfileMsg('');
    try {
      const updated = await apiFetch<UserProfile>('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, locale: editLocale }),
      });
      setUser(u => u ? { ...u, ...updated } : u);
      setProfileMsg(at.profileSaved);
    } catch { setProfileMsg(at.failedSave); }
    finally { setSaving(false); }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (newPw.length < 8) { setPwErr(at.pwTooShort); return; }
    setPwSaving(true); setPwMsg(''); setPwErr('');
    try {
      await apiFetch('/api/user/security', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      setPwMsg(at.pwChanged);
      setCurPw(''); setNewPw('');
    } catch (err: unknown) {
      const e = err as { status?: number };
      setPwErr(e.status === 401 ? at.wrongPw : at.failedPw);
    } finally { setPwSaving(false); }
  }

  async function handleResendVerify() {
    setVerifySending(true); setVerifyMsg('');
    try {
      await apiFetch('/api/auth/resend-verification', { method: 'POST' });
      setVerifyMsg(at.verifSent);
    } catch { setVerifyMsg(at.failedSend); }
    finally { setVerifySending(false); }
  }

  async function handleCancelBooking(id: number) {
    if (!confirm(at.cancelConfirm)) return;
    try {
      await apiFetch(`/api/bookings/${id}/cancel`, { method: 'PATCH' });
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'canceled' } : b));
      setBookingStats(prev => ({ ...prev, canceled: prev.canceled + 1, upcoming: Math.max(0, prev.upcoming - 1) }));
    } catch { /* ignore */ }
  }

  async function deleteSearch(id: number) {
    await apiFetch(`/api/user/saved-searches/${id}`, { method: 'DELETE' }).catch(() => {});
    setSearches(s => s.filter(x => x.id !== id));
  }

  async function deleteFavorite(slug: string) {
    await apiFetch(`/api/user/favorites/${slug}`, { method: 'DELETE' }).catch(() => {});
    setFavorites(f => f.filter(x => x.destinationSlug !== slug));
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'profile',   label: at.profile,       icon: User     },
    { id: 'bookings',  label: at.bookings,      icon: BookOpen },
    { id: 'loyalty',   label: at.loyalty,       icon: Trophy },
    { id: 'searches',  label: at.savedSearches, icon: Search },
    { id: 'favorites', label: at.favorites,      icon: Heart  },
    { id: 'security',  label: at.security,       icon: Shield },
  ];

  const todayStr = new Date().toISOString().split('T')[0]!;
  const filteredBookings = bookings.filter(b => {
    if (bookingFilter === 'upcoming') return b.status !== 'canceled' && (!b.departureDate || b.departureDate >= todayStr);
    if (bookingFilter === 'past')     return b.status !== 'canceled' && !!b.departureDate && b.departureDate < todayStr;
    if (bookingFilter === 'canceled') return b.status === 'canceled';
    return true;
  });

  const tier     = loyalty?.tier ?? 'bronze';
  const tierNext = TIER_NEXT[tier] ?? TIER_NEXT['bronze']!;
  const progress = Math.min(100, ((loyalty?.searchesCount ?? 0) + (loyalty?.hotelClicks ?? 0) + (loyalty?.flightClicks ?? 0)) / (tierNext.at / 100));
  const progressLabel = tier !== 'platinum'
    ? at.atPts.replace('{next}', tierNext.next).replace('{pts}', String(tierNext.at))
    : at.maxTier;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <a href={homeUrl} className="flex items-center gap-2 shrink-0" aria-label="Gozy Travel">
              <div className="w-8 h-8 rounded-[22%] bg-[#0057B8] flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <path d="M 14 76 L 78 16 L 86 82 L 44 52 Z" fill="white" />
                  <path d="M 14 76 L 44 52" stroke="white" strokeWidth="3.5" strokeOpacity="0.35" strokeLinecap="round" />
                  <path d="M 44 52 L 65 68 L 86 82 Z" fill="white" fillOpacity="0.45" />
                </svg>
              </div>
              <div className="flex items-baseline leading-none gap-0.5">
                <span className="font-extrabold text-[1.1rem] tracking-tight text-slate-900">Gozy</span>
                <span className="font-medium text-[0.7rem] tracking-widest uppercase text-slate-400 ms-0.5">Travel</span>
              </div>
            </a>
            {/* Back to Home */}
            <a href={homeUrl}
              className="hidden sm:flex items-center gap-1.5 text-sm text-slate-400 hover:text-blue-600 border border-slate-200 hover:border-blue-200 bg-slate-50 hover:bg-blue-50 rounded-lg px-3 py-1.5 transition-all">
              <ChevronLeft className={`w-3.5 h-3.5 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
              {at.backToHome}
            </a>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {user.name ? user.name[0]!.toUpperCase() : user.email[0]!.toUpperCase()}
                </div>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[140px] truncate">{user.name || user.email}</span>
              </div>
            )}
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">{at.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto w-full px-4 py-8 flex gap-6 flex-1">

        {/* ── Sidebar ── */}
        <aside className="w-52 shrink-0 hidden md:block">
          <nav className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-blue-50 text-blue-700 border-e-2 border-blue-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}>
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            ))}
          </nav>

          {user && (
            <div className="mt-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-medium">{at.memberSince}</p>
              <p className="text-sm font-semibold text-slate-700">{fmt(user.createdAt, locale)}</p>
              <div className="mt-3">
                <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${ROLE_BADGE[user.role] ?? ROLE_BADGE['customer']}`}>
                  {user.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          )}
        </aside>

        {/* ── Mobile tab bar ── */}
        <div className="md:hidden flex gap-1 mb-4 overflow-x-auto pb-1 w-full">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}>
              <Icon className="w-3.5 h-3.5 shrink-0" />{label}
            </button>
          ))}
        </div>

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0 space-y-4">

          {/* ── Profile ── */}
          {tab === 'profile' && user && (
            <>
              {!user.emailVerified && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <div className="flex-1">
                    <span className="font-semibold text-amber-800">{at.verifyEmail}</span>
                    <span className="text-amber-700"> {at.checkInboxOr} </span>
                    <button onClick={handleResendVerify} disabled={verifySending}
                      className="text-amber-800 font-semibold hover:underline underline-offset-2">
                      {verifySending ? at.sending : at.resendVerif}
                    </button>
                    {verifyMsg && <span className="text-emerald-700 ms-2">{verifyMsg}</span>}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-base font-bold text-slate-900 mb-5">{at.profileInfo}</h2>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{at.fullName}</label>
                      <input
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{at.preferredLang}</label>
                      <select
                        value={editLocale}
                        onChange={e => setEditLocale(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all bg-white">
                        {Object.entries(localeNames).map(([k, v]) => (
                          <option key={k} value={k}>{v.flag} {v.nativeName}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{at.emailAddress}</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-500 bg-slate-50">
                        {user.email}
                      </div>
                      {user.emailVerified
                        ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold shrink-0"><CheckCircle className="w-4 h-4" />{at.verified}</span>
                        : <span className="text-xs text-amber-500 font-semibold shrink-0">{at.unverified}</span>
                      }
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button type="submit" disabled={saving}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-60">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Edit3 className="w-4 h-4" />}
                      {saving ? at.saving : at.saveChanges}
                    </button>
                    {profileMsg && <span className="text-sm text-emerald-600 font-medium">{profileMsg}</span>}
                  </div>
                </form>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { icon: Mail,     label: at.emailCard, value: user.emailVerified ? at.verified : at.unverified },
                  { icon: Globe,    label: at.langCard,  value: localeNames[user.locale]?.nativeName ?? user.locale },
                  { icon: Calendar, label: at.lastLogin, value: user.lastLogin ? fmt(user.lastLogin, locale) : at.firstTime },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">{label}</p>
                      <p className="text-sm font-semibold text-slate-800">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── Loyalty ── */}
          {tab === 'loyalty' && loyalty && (
            <>
              <div className={`rounded-2xl p-6 bg-gradient-to-br ${TIER_COLORS[tier] ?? TIER_COLORS['bronze']} shadow-lg text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">{at.yourTier}</p>
                    <h2 className="text-3xl font-black tracking-tight capitalize">{tier}</h2>
                  </div>
                  <Trophy className="w-12 h-12 text-white/30" />
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-white/70 mb-1.5">
                    <span>{at.activityScore}</span>
                    <span>{progressLabel}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                    <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <p className="text-white/70 text-xs">{at.keepSearching}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: at.savedSearches, value: loyalty.searchesCount },
                  { label: at.hotelClicks,   value: loyalty.hotelClicks   },
                  { label: at.flightClicks,  value: loyalty.flightClicks  },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 text-center">
                    <p className="text-3xl font-black text-slate-900 mb-1">{value}</p>
                    <p className="text-xs text-slate-400 font-medium">{label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-3">{at.howToEarn}</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {[at.earnR1, at.earnR2, at.earnR3, at.earnR4].map(rule => (
                    <li key={rule} className="flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* ── Saved Searches ── */}
          {tab === 'searches' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{at.savedTitle}</h2>
                <span className="text-sm text-slate-400">{at.nSaved.replace('{n}', String(searches.length))}</span>
              </div>
              {searches.length === 0 ? (
                <div className="py-16 text-center">
                  <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium text-sm">{at.noSaved}</p>
                  <p className="text-slate-400 text-xs mt-1">{at.savedDesc}</p>
                  <Link href={flightsPath}
                    className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-500 transition-all">
                    <Plane className="w-4 h-4" /> {at.searchFlights}
                  </Link>
                </div>
              ) : (
                <ul>
                  {searches.map(s => (
                    <li key={s.id} className="flex items-center gap-4 px-6 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        {s.type === 'flight' ? <Plane className="w-4 h-4 text-blue-600" /> : <MapPin className="w-4 h-4 text-blue-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{s.label || `${s.type} ${at.searchType}`}</p>
                        <p className="text-xs text-slate-400">{fmt(s.createdAt, locale)}</p>
                      </div>
                      <button onClick={() => deleteSearch(s.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ── Favorites ── */}
          {tab === 'favorites' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{at.favoriteTitle}</h2>
                <span className="text-sm text-slate-400">{at.nSaved.replace('{n}', String(favorites.length))}</span>
              </div>
              {favorites.length === 0 ? (
                <div className="py-16 text-center">
                  <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium text-sm">{at.noFavs}</p>
                  <p className="text-slate-400 text-xs mt-1">{at.favsDesc}</p>
                  <Link href={destsPath}
                    className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-500 transition-all">
                    <MapPin className="w-4 h-4" /> {at.browseDests}
                  </Link>
                </div>
              ) : (
                <ul>
                  {favorites.map(f => (
                    <li key={f.id} className="flex items-center gap-4 px-6 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
                        <Heart className="w-4 h-4 text-rose-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 capitalize">{f.destinationSlug.replace(/-/g, ' ')}</p>
                        <p className="text-xs text-slate-400">{at.savedDate.replace('{date}', fmt(f.createdAt, locale))}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Link
                          href={locale === 'ar' ? `/destinations/${f.destinationSlug}` : `/${locale}/destinations/${f.destinationSlug}`}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                        </Link>
                        <button onClick={() => deleteFavorite(f.destinationSlug)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ── Bookings ── */}
          {tab === 'bookings' && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: at.totalBookings,  value: bookingStats.total,     cls: 'text-slate-900'   },
                  { label: at.upcomingTrips,  value: bookingStats.upcoming,  cls: 'text-blue-600'    },
                  { label: at.completedTrips, value: bookingStats.completed, cls: 'text-emerald-600' },
                  { label: at.canceledTrips,  value: bookingStats.canceled,  cls: 'text-red-500'     },
                ].map(s => (
                  <div key={s.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
                    <p className={`text-2xl font-black tabular-nums ${s.cls}`}>{s.value}</p>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Filter pills */}
              <div className="flex gap-2 flex-wrap">
                {(['all', 'upcoming', 'past', 'canceled'] as const).map(f => (
                  <button key={f} onClick={() => setBookingFilter(f)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      bookingFilter === f ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}>
                    {f === 'all' ? at.allTrips : f === 'upcoming' ? at.upcoming : f === 'past' ? at.past : at.canceled}
                  </button>
                ))}
              </div>

              {/* List */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {filteredBookings.length === 0 ? (
                  <div className="py-16 text-center">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium text-sm">{at.noBookings}</p>
                    <p className="text-slate-400 text-xs mt-1">{at.noBookingsDesc}</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {filteredBookings.map(b => {
                      const TypeIcon = b.bookingType === 'hotel' ? Hotel : b.bookingType === 'package' ? Package : Plane;
                      const statusLabel = ({ confirmed: at.statusConfirmed, pending: at.statusPending, canceled: at.statusCanceled, completed: at.statusCompleted } as Record<string, string>)[b.status] ?? b.status;
                      const statusCls   = ({ confirmed: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700', canceled: 'bg-red-100 text-red-600', completed: 'bg-slate-100 text-slate-600' } as Record<string, string>)[b.status] ?? 'bg-slate-100 text-slate-500';
                      const isUpcoming  = b.status !== 'canceled' && (!b.departureDate || b.departureDate >= todayStr);
                      return (
                        <li key={b.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${b.bookingType === 'hotel' ? 'bg-amber-50' : 'bg-blue-50'}`}>
                            <TypeIcon className={`w-5 h-5 ${b.bookingType === 'hotel' ? 'text-amber-600' : 'text-blue-600'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-slate-800 truncate">
                                {b.bookingType === 'hotel' ? (b.hotelName ?? b.destination) : `${b.origin ?? ''}${b.origin ? ' → ' : ''}${b.destination}`}
                              </p>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ${statusCls}`}>{statusLabel}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400 flex-wrap">
                              <span className="font-mono">#{b.bookingReference}</span>
                              {b.departureDate && <span>{b.departureDate}</span>}
                              {b.amount && <span className="font-semibold text-slate-600">{b.currency} {Number(b.amount).toLocaleString()}</span>}
                              <span className="capitalize">{b.provider}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => setDetailBooking(b)} title={at.bookingDetails}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                              <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                            </button>
                            {isUpcoming && (
                              <button onClick={() => void handleCancelBooking(b.id)} title={at.cancelBooking}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Detail modal */}
              {detailBooking && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                  onClick={e => { if (e.target === e.currentTarget) setDetailBooking(null); }}>
                  <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto" dir={dir}>
                    <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
                      <h3 className="text-base font-bold text-slate-900">{at.bookingDetails}</h3>
                      <button onClick={() => setDetailBooking(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-5 space-y-0">
                      {(() => {
                        const bk = detailBooking;
                        const DIcon = bk.bookingType === 'hotel' ? Hotel : bk.bookingType === 'package' ? Package : Plane;
                        const dSL  = ({ confirmed: at.statusConfirmed, pending: at.statusPending, canceled: at.statusCanceled, completed: at.statusCompleted } as Record<string, string>)[bk.status] ?? bk.status;
                        const dSC  = ({ confirmed: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700', canceled: 'bg-red-100 text-red-600', completed: 'bg-slate-100 text-slate-600' } as Record<string, string>)[bk.status] ?? 'bg-slate-100 text-slate-500';
                        const rows: [string, string][] = [
                          [at.bookingRef, `#${bk.bookingReference}`],
                          [at.provider, bk.provider],
                          ...(bk.origin ? [['Route', `${bk.origin} → ${bk.destination}`] as [string, string]] : [['Destination', bk.destination] as [string, string]]),
                          ...(bk.hotelName ? [[at.hotelType, bk.hotelName] as [string, string]] : []),
                          ...(bk.departureDate ? [['Departure', bk.departureDate] as [string, string]] : []),
                          ...(bk.returnDate ? [['Return', bk.returnDate] as [string, string]] : []),
                          ...(bk.nights ? [[at.nightsStay.replace('{n}', String(bk.nights)), ''] as [string, string]] : []),
                          ...(bk.passengerCount && bk.passengerCount > 1 ? [[at.passengers, String(bk.passengerCount)] as [string, string]] : []),
                          ...(bk.cabinClass ? [['Cabin', bk.cabinClass] as [string, string]] : []),
                          ...(bk.amount ? [[at.totalSpent, `${bk.currency} ${Number(bk.amount).toLocaleString()}`] as [string, string]] : []),
                          ['Booked on', fmt(bk.createdAt, locale)],
                        ];
                        return (
                          <>
                            <div className="flex items-center gap-3 pb-4 mb-1 border-b border-slate-100">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${bk.bookingType === 'hotel' ? 'bg-amber-50' : 'bg-blue-50'}`}>
                                <DIcon className={`w-6 h-6 ${bk.bookingType === 'hotel' ? 'text-amber-600' : 'text-blue-600'}`} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 capitalize">{bk.bookingType}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${dSC}`}>{dSL}</span>
                              </div>
                            </div>
                            {rows.map(([label, value]) => (
                              <div key={label} className="flex justify-between text-sm py-2.5 border-b border-slate-50 last:border-0">
                                <span className="text-slate-500">{label}</span>
                                <span className="font-semibold text-slate-800 text-end ms-4">{value || '—'}</span>
                              </div>
                            ))}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── Security ── */}
          {tab === 'security' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-base font-bold text-slate-900 mb-5 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-slate-500" /> {at.changePw}
                </h2>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{at.currentPw}</label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={curPw}
                        onChange={e => setCurPw(e.target.value)}
                        required
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pe-10 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                      />
                      <button type="button" onClick={() => setShowPw(p => !p)} tabIndex={-1}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{at.newPw}</label>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={newPw}
                      onChange={e => setNewPw(e.target.value)}
                      required minLength={8}
                      placeholder={at.minChars}
                      className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                  {pwErr && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 shrink-0" />{pwErr}
                    </div>
                  )}
                  {pwMsg && (
                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                      <CheckCircle className="w-4 h-4 shrink-0" />{pwMsg}
                    </div>
                  )}
                  <button type="submit" disabled={pwSaving}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-60">
                    {pwSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {pwSaving ? at.updatingPw : at.updatePw}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" /> {at.accountSec}
                </h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-3">
                    {user?.emailVerified
                      ? <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      : <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    }
                    {user?.emailVerified ? at.emailVerifOk : at.emailVerifNo}
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    {at.pwProtected}
                  </li>
                </ul>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
