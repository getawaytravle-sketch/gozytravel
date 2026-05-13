'use client';

import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, Heart, Search, Trophy, Shield, LogOut,
  Mail, Globe, Calendar, CheckCircle, AlertCircle,
  Trash2, Star, Send, Edit3, Lock, Eye, EyeOff,
  Plane, Loader2, ChevronRight, MapPin,
} from 'lucide-react';
import Link from 'next/link';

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

type Tab = 'profile' | 'loyalty' | 'searches' | 'favorites' | 'security';

const LOCALE_NAMES: Record<string, string> = {
  ar: 'Arabic', en: 'English', tr: 'Turkish', fr: 'French',
  de: 'German', es: 'Spanish', ru: 'Russian', zh: 'Chinese',
};
const ROLE_BADGE: Record<string, string> = {
  customer:    'bg-slate-100 text-slate-600',
  moderator:   'bg-blue-100 text-blue-700',
  admin:       'bg-purple-100 text-purple-700',
  super_admin: 'bg-amber-100 text-amber-700',
};
const TIER_COLORS: Record<string, string> = {
  bronze: 'from-amber-600 to-amber-800',
  silver: 'from-slate-400 to-slate-600',
  gold:   'from-yellow-400 to-yellow-600',
  platinum: 'from-cyan-400 to-blue-600',
};
const TIER_NEXT: Record<string, { next: string; at: number }> = {
  bronze: { next: 'Silver', at: 200 },
  silver: { next: 'Gold',   at: 500 },
  gold:   { next: 'Platinum', at: 1000 },
  platinum: { next: 'Platinum', at: 1000 },
};

function apiFetch<T>(url: string, opts?: RequestInit): Promise<T> {
  return fetch(url, { credentials: 'include', ...opts }).then(r => {
    if (!r.ok) throw Object.assign(new Error(), { status: r.status });
    return r.json() as Promise<T>;
  });
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function AccountPage() {
  const router = useRouter();
  const [tab, setTab]         = useState<Tab>('profile');
  const [user, setUser]       = useState<UserProfile | null>(null);
  const [loyalty, setLoyalty] = useState<Loyalty | null>(null);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile edit
  const [editName, setEditName] = useState('');
  const [editLocale, setEditLocale] = useState('');
  const [saving, setSaving]     = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // Security
  const [curPw, setCurPw]     = useState('');
  const [newPw, setNewPw]     = useState('');
  const [showPw, setShowPw]   = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg]     = useState('');
  const [pwErr, setPwErr]     = useState('');

  // Verify email
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifySending, setVerifySending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const me = await apiFetch<UserProfile>('/api/auth/me');
      setUser(me);
      setEditName(me.name);
      setEditLocale(me.locale);
    } catch {
      router.replace('/auth/login?redirect=/account');
      return;
    }
    await Promise.allSettled([
      apiFetch<Loyalty>('/api/user/loyalty').then(setLoyalty),
      apiFetch<SavedSearch[]>('/api/user/saved-searches').then(setSearches),
      apiFetch<Favorite[]>('/api/user/favorites').then(setFavorites),
    ]);
    setLoading(false);
  }, [router]);

  useEffect(() => { void loadData(); }, [loadData]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    router.push('/');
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
      setProfileMsg('Profile saved.');
    } catch { setProfileMsg('Failed to save.'); }
    finally { setSaving(false); }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (newPw.length < 8) { setPwErr('Password must be at least 8 characters.'); return; }
    setPwSaving(true); setPwMsg(''); setPwErr('');
    try {
      await apiFetch('/api/user/security', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      setPwMsg('Password changed successfully.');
      setCurPw(''); setNewPw('');
    } catch (err: unknown) {
      const e = err as { status?: number };
      setPwErr(e.status === 401 ? 'Current password is incorrect.' : 'Failed to update password.');
    } finally { setPwSaving(false); }
  }

  async function handleResendVerify() {
    setVerifySending(true); setVerifyMsg('');
    try {
      await apiFetch('/api/auth/resend-verification', { method: 'POST' });
      setVerifyMsg('Verification email sent!');
    } catch { setVerifyMsg('Failed to send.'); }
    finally { setVerifySending(false); }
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
    { id: 'profile',   label: 'Profile',        icon: User },
    { id: 'loyalty',   label: 'Loyalty',         icon: Trophy },
    { id: 'searches',  label: 'Saved Searches',  icon: Search },
    { id: 'favorites', label: 'Favorites',        icon: Heart },
    { id: 'security',  label: 'Security',         icon: Shield },
  ];

  const tier = loyalty?.tier ?? 'bronze';
  const tierNext = TIER_NEXT[tier] ?? TIER_NEXT['bronze']!;
  const progress = Math.min(100, ((loyalty?.searchesCount ?? 0) + (loyalty?.hotelClicks ?? 0) + (loyalty?.flightClicks ?? 0)) / (tierNext.at / 100));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">Gozy Travel</span>
          </Link>
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
                  {user.name ? user.name[0]!.toUpperCase() : user.email[0]!.toUpperCase()}
                </div>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[140px] truncate">{user.name || user.email}</span>
              </div>
            )}
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100">
              <LogOut className="w-4 h-4" /> <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto w-full px-4 py-8 flex gap-6 flex-1">
        {/* Sidebar */}
        <aside className="w-52 shrink-0 hidden md:block">
          <nav className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left ${
                  tab === id
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}>
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          {user && (
            <div className="mt-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-medium">Member since</p>
              <p className="text-sm font-semibold text-slate-700">{fmt(user.createdAt)}</p>
              <div className="mt-3">
                <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${ROLE_BADGE[user.role] ?? ROLE_BADGE['customer']}`}>
                  {user.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          )}
        </aside>

        {/* Mobile tab bar */}
        <div className="md:hidden flex gap-1 mb-4 overflow-x-auto pb-1 w-full">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}>
              <Icon className="w-3.5 h-3.5" />{label}
            </button>
          ))}
        </div>

        {/* Main content */}
        <main className="flex-1 min-w-0 space-y-4">

          {/* ── Profile ── */}
          {tab === 'profile' && user && (
            <>
              {/* Email verification banner */}
              {!user.emailVerified && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <div className="flex-1">
                    <span className="font-semibold text-amber-800">Verify your email</span>
                    <span className="text-amber-700"> — check your inbox or </span>
                    <button onClick={handleResendVerify} disabled={verifySending}
                      className="text-amber-800 font-semibold hover:underline underline-offset-2">
                      {verifySending ? 'Sending…' : 'resend verification'}
                    </button>
                    {verifyMsg && <span className="text-emerald-700 ml-2">{verifyMsg}</span>}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-base font-bold text-slate-900 mb-5">Profile Information</h2>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Full Name</label>
                      <input
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Preferred Language</label>
                      <select
                        value={editLocale}
                        onChange={e => setEditLocale(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all bg-white">
                        {Object.entries(LOCALE_NAMES).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Email Address</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-500 bg-slate-50">
                        {user.email}
                      </div>
                      {user.emailVerified
                        ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold shrink-0"><CheckCircle className="w-4 h-4" />Verified</span>
                        : <span className="text-xs text-amber-500 font-semibold shrink-0">Unverified</span>
                      }
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button type="submit" disabled={saving}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-60">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Edit3 className="w-4 h-4" />}
                      {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                    {profileMsg && <span className="text-sm text-emerald-600 font-medium">{profileMsg}</span>}
                  </div>
                </form>
              </div>

              {/* Info cards row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { icon: Mail, label: 'Email', value: user.emailVerified ? 'Verified' : 'Pending' },
                  { icon: Globe, label: 'Language', value: LOCALE_NAMES[user.locale] ?? user.locale },
                  { icon: Calendar, label: 'Last login', value: user.lastLogin ? fmt(user.lastLogin) : 'First time!' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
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
              <div className={`rounded-2xl p-6 bg-gradient-to-br ${TIER_COLORS[tier]} shadow-lg text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">Your Tier</p>
                    <h2 className="text-3xl font-black tracking-tight capitalize">{tier}</h2>
                  </div>
                  <Trophy className="w-12 h-12 text-white/30" />
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-white/70 mb-1.5">
                    <span>Activity Score</span>
                    <span>{tier !== 'platinum' ? `${tierNext.next} at ${tierNext.at} pts` : 'Max tier!'}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                    <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <p className="text-white/70 text-xs">Keep searching and exploring to climb tiers and unlock exclusive deals.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Saved Searches', value: loyalty.searchesCount },
                  { label: 'Hotel Clicks',   value: loyalty.hotelClicks },
                  { label: 'Flight Clicks',  value: loyalty.flightClicks },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 text-center">
                    <p className="text-3xl font-black text-slate-900 mb-1">{value}</p>
                    <p className="text-xs text-slate-400 font-medium">{label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-3">How to earn points</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {[
                    'Save a flight or hotel search — +5 pts',
                    'Click a hotel deal — +2 pts',
                    'Click a flight deal — +1 pt',
                    'Complete a booking (via affiliate link) — +50 pts',
                  ].map(i => (
                    <li key={i} className="flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                      {i}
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
                <h2 className="text-base font-bold text-slate-900">Saved Searches</h2>
                <span className="text-sm text-slate-400">{searches.length} saved</span>
              </div>
              {searches.length === 0 ? (
                <div className="py-16 text-center">
                  <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium text-sm">No saved searches yet</p>
                  <p className="text-slate-400 text-xs mt-1">Search for flights or hotels and save your criteria.</p>
                  <Link href="/flights" className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-500 transition-all">
                    <Plane className="w-4 h-4" /> Search Flights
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
                        <p className="text-sm font-semibold text-slate-800 truncate">{s.label || `${s.type} search`}</p>
                        <p className="text-xs text-slate-400">{fmt(s.createdAt)}</p>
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
                <h2 className="text-base font-bold text-slate-900">Favorite Destinations</h2>
                <span className="text-sm text-slate-400">{favorites.length} saved</span>
              </div>
              {favorites.length === 0 ? (
                <div className="py-16 text-center">
                  <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium text-sm">No favorites yet</p>
                  <p className="text-slate-400 text-xs mt-1">Explore destinations and heart your favorites.</p>
                  <Link href="/destinations" className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-500 transition-all">
                    <MapPin className="w-4 h-4" /> Browse Destinations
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
                        <p className="text-xs text-slate-400">Saved {fmt(f.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Link href={`/destinations/${f.destinationSlug}`}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <ChevronRight className="w-4 h-4" />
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

          {/* ── Security ── */}
          {tab === 'security' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-base font-bold text-slate-900 mb-5 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-slate-500" /> Change Password
                </h2>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={curPw}
                        onChange={e => setCurPw(e.target.value)}
                        required
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                      />
                      <button type="button" onClick={() => setShowPw(p => !p)} tabIndex={-1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">New Password</label>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={newPw}
                      onChange={e => setNewPw(e.target.value)}
                      required minLength={8}
                      placeholder="Min. 8 characters"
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
                    {pwSaving ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" /> Account Security
                </h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-3">
                    {user?.emailVerified
                      ? <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      : <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    }
                    Email address {user?.emailVerified ? 'verified' : 'not yet verified'}
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    Password protected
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
