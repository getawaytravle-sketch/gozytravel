'use client';

import React, { useEffect, useState } from 'react';
import { Trophy, Star, Users, TrendingUp, Plus, Minus, Search, RefreshCw, Settings, ToggleLeft, ToggleRight, Gift, DollarSign, Clock, Shield } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { apiFetch, fmtShort, cardCls, inputCls, btnPrimary, btnGhost, btnDanger, badge, StatCard, SectionHeader, SectionEmpty, SectionLoader } from '../adminTypes';

interface LoyaltyUser {
  id: number; name: string; email: string; tier: string;
  pointsBalance: number; activityScore: number; searchesCount: number;
  hotelClicks: number; flightClicks: number; bookingCount: number; updatedAt: string;
}

interface LoyaltyStats {
  totalUsers: number; bronze: number; silver: number; gold: number; platinum: number; totalPoints: number;
}

interface LoyaltyData { stats: LoyaltyStats; users: LoyaltyUser[]; }

interface LoyaltySettings {
  enabled: boolean; hotelEarnRate: number; flightEarnRate: number; destinationEarnRate: number;
  welcomeBonus: number; redemptionRate: number; pointsExpiration: boolean;
  expirationDays: number; minRedemption: number;
}

const TIER_COLORS: Record<string, string> = {
  bronze:   'bg-amber-100 text-amber-700',
  silver:   'bg-slate-100 text-slate-600',
  gold:     'bg-yellow-100 text-yellow-700',
  platinum: 'bg-cyan-100 text-cyan-700',
};

const TIER_BAR: Record<string, string> = {
  platinum: 'bg-cyan-500', gold: 'bg-yellow-500', silver: 'bg-slate-400', bronze: 'bg-amber-600',
};

const TIER_ORDER = ['platinum', 'gold', 'silver', 'bronze'];

type Tab = 'members' | 'settings';

export default function LoyaltySection({ onNavigate: _ }: SectionProps) {
  const [tab, setTab]             = useState<Tab>('members');
  const [data, setData]           = useState<LoyaltyData | null>(null);
  const [loyaltySettings, setLoyaltySettings] = useState<LoyaltySettings | null>(null);
  const [loading, setLoading]     = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);
  const [search, setSearch]       = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [adjustUserId, setAdjustUserId] = useState<number | null>(null);
  const [adjustDelta, setAdjustDelta]   = useState('');
  const [adjustNote, setAdjustNote]     = useState('');
  const [adjusting, setAdjusting]       = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await apiFetch<LoyaltyData>('/api/admin/loyalty');
      setData(d);
    } catch { /* ignore */ } finally { setLoading(false); }
  }

  async function loadSettings() {
    setSettingsLoading(true);
    try {
      const s = await apiFetch<LoyaltySettings>('/api/admin/loyalty/settings');
      setLoyaltySettings(s);
    } catch { /* ignore */ } finally { setSettingsLoading(false); }
  }

  useEffect(() => { void load(); void loadSettings(); }, []);

  async function handleAdjust(userId: number) {
    const delta = parseInt(adjustDelta, 10);
    if (!delta || isNaN(delta)) return;
    setAdjusting(true);
    try {
      await apiFetch(`/api/admin/loyalty/${userId}/adjust`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta, note: adjustNote }),
      });
      setAdjustUserId(null); setAdjustDelta(''); setAdjustNote('');
      await load();
    } catch { /* ignore */ } finally { setAdjusting(false); }
  }

  async function handleSaveSettings() {
    if (!loyaltySettings) return;
    setSaving(true);
    try {
      await apiFetch('/api/admin/loyalty/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loyaltySettings),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { /* ignore */ } finally { setSaving(false); }
  }

  const filtered = (data?.users ?? []).filter(u => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchTier   = !tierFilter || u.tier === tierFilter;
    return matchSearch && matchTier;
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Loyalty Management"
        subtitle="Manage user tiers, points, and loyalty program settings"
        action={
          <div className="flex items-center gap-2">
            <button onClick={() => void load()} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {(['members', 'settings'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t === 'members' ? <Users className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
            {t}
          </button>
        ))}
      </div>

      {/* ── Members Tab ── */}
      {tab === 'members' && (
        <>
          {loading ? <SectionLoader /> : !data ? (
            <SectionEmpty icon={Trophy} title="No loyalty data" description="Loyalty data will appear once users start engaging with the platform." />
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <StatCard icon={Users}     label="Total Members" value={data.stats.totalUsers}  color="bg-blue-600" />
                <StatCard icon={TrendingUp} label="Total Points" value={data.stats.totalPoints} color="bg-purple-600" />
                <StatCard icon={Trophy}    label="Platinum"      value={data.stats.platinum}    color="bg-cyan-600" />
                <StatCard icon={Star}      label="Gold"          value={data.stats.gold}        color="bg-yellow-600" />
                <StatCard icon={Star}      label="Silver"        value={data.stats.silver}      color="bg-slate-500" />
                <StatCard icon={Star}      label="Bronze"        value={data.stats.bronze}      color="bg-amber-700" />
              </div>

              {/* Tier distribution */}
              {data.stats.totalUsers > 0 && (
                <div className={`${cardCls} p-5`}>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Tier Distribution</p>
                  <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
                    {TIER_ORDER.map(tier => {
                      const cnt = data.stats[tier as keyof LoyaltyStats] as number;
                      const pct = (cnt / data.stats.totalUsers) * 100;
                      if (pct === 0) return null;
                      return <div key={tier} className={`${TIER_BAR[tier]} transition-all`} style={{ width: `${pct}%` }} title={`${tier}: ${cnt}`} />;
                    })}
                  </div>
                  <div className="flex gap-4 mt-3 flex-wrap">
                    {TIER_ORDER.map(tier => {
                      const cnt = data.stats[tier as keyof LoyaltyStats] as number;
                      return (
                        <div key={tier} className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span className={`w-2.5 h-2.5 rounded-full ${TIER_BAR[tier]}`} />
                          <span className="capitalize">{tier}</span>
                          <span className="text-slate-400">({cnt})</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search members…" className={`${inputCls} ps-9`} />
                </div>
                <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors">
                  <option value="">All Tiers</option>
                  <option value="platinum">Platinum</option>
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                  <option value="bronze">Bronze</option>
                </select>
              </div>

              {/* Users table */}
              {filtered.length === 0 ? (
                <SectionEmpty icon={Users} title="No members found" />
              ) : (
                <div className={`${cardCls} overflow-hidden`}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          {['Member', 'Tier', 'Points', 'Activity Score', 'Searches', 'Hotel Clicks', 'Bookings', 'Last Updated', 'Actions'].map(h => (
                            <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-widest px-4 py-3">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(u => (
                          <React.Fragment key={u.id}>
                            <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3">
                                <div>
                                  <p className="text-slate-900 font-semibold text-sm">{u.name || '—'}</p>
                                  <p className="text-xs text-slate-500">{u.email}</p>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${TIER_COLORS[u.tier] ?? badge.slate}`}>
                                  {u.tier}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-900 font-mono font-semibold">{u.pointsBalance.toLocaleString()}</td>
                              <td className="px-4 py-3 text-slate-700 font-mono">{u.activityScore.toLocaleString()}</td>
                              <td className="px-4 py-3 text-slate-500">{u.searchesCount}</td>
                              <td className="px-4 py-3 text-slate-500">{u.hotelClicks}</td>
                              <td className="px-4 py-3 text-slate-500">{u.bookingCount}</td>
                              <td className="px-4 py-3 text-slate-400 text-xs">{fmtShort(u.updatedAt)}</td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => setAdjustUserId(adjustUserId === u.id ? null : u.id)}
                                  className="text-xs px-2.5 py-1.5 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors font-medium"
                                >
                                  Adjust Points
                                </button>
                              </td>
                            </tr>
                            {adjustUserId === u.id && (
                              <tr key={`adj-${u.id}`} className="bg-blue-50 border-b border-slate-100">
                                <td colSpan={9} className="px-4 py-4">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <p className="text-sm text-slate-700 font-medium shrink-0">
                                      Adjust points for <span className="text-slate-900 font-semibold">{u.name || u.email}</span>:
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <button onClick={() => setAdjustDelta(v => v.startsWith('-') ? v.slice(1) : '-' + (v || '0'))}
                                        className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${adjustDelta.startsWith('-') ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}>
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <input
                                        type="number" value={adjustDelta.replace('-', '')}
                                        onChange={e => setAdjustDelta((adjustDelta.startsWith('-') ? '-' : '') + e.target.value)}
                                        placeholder="Points"
                                        className="w-24 bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                      />
                                      <button onClick={() => setAdjustDelta(v => v.startsWith('-') ? v.slice(1) : v)}
                                        className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${!adjustDelta.startsWith('-') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}>
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                    <input value={adjustNote} onChange={e => setAdjustNote(e.target.value)}
                                      placeholder="Note (optional)"
                                      className="flex-1 min-w-[160px] bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 placeholder-slate-400"
                                    />
                                    <button onClick={() => void handleAdjust(u.id)} disabled={adjusting || !adjustDelta} className={btnPrimary}>
                                      {adjusting ? <div className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" /> : 'Apply'}
                                    </button>
                                    <button onClick={() => setAdjustUserId(null)} className="text-xs text-slate-500 hover:text-slate-700 transition-colors">Cancel</button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ── Settings Tab ── */}
      {tab === 'settings' && (
        <>
          {settingsLoading || !loyaltySettings ? <SectionLoader /> : (
            <div className="space-y-6 max-w-3xl">

              {/* Enable/Disable */}
              <div className={`${cardCls} p-6`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${loyaltySettings.enabled ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                      <Shield className={`w-5 h-5 ${loyaltySettings.enabled ? 'text-emerald-600' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Loyalty Program</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {loyaltySettings.enabled ? 'Program is active — users earn and redeem points' : 'Program is disabled — loyalty features hidden from users'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setLoyaltySettings(s => s ? { ...s, enabled: !s.enabled } : s)}
                    className="flex items-center gap-2 transition-colors"
                  >
                    {loyaltySettings.enabled ? (
                      <ToggleRight className="w-10 h-6 text-emerald-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-6 text-slate-300" />
                    )}
                    <span className={`text-sm font-semibold ${loyaltySettings.enabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {loyaltySettings.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </button>
                </div>
                {!loyaltySettings.enabled && (
                  <div className="mt-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-xs text-amber-700">
                      When disabled, the loyalty tab will be hidden from user dashboards, earning messages will not appear, and loyalty badges will be removed from all pages.
                    </p>
                  </div>
                )}
              </div>

              {/* Earn Rates */}
              <div className={`${cardCls} p-6`}>
                <div className="flex items-center gap-2 mb-5">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Points Earn Rates</h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { key: 'hotelEarnRate', label: 'Hotel Clicks', desc: 'Points per 100 clicks', icon: '🏨' },
                    { key: 'flightEarnRate', label: 'Flight Clicks', desc: 'Points per 100 clicks', icon: '✈️' },
                    { key: 'destinationEarnRate', label: 'Destination Views', desc: 'Points per 100 clicks', icon: '📍' },
                  ].map(({ key, label, desc, icon }) => (
                    <div key={key} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">{icon}</span>
                        <div>
                          <p className="text-xs font-semibold text-slate-700">{label}</p>
                          <p className="text-[10px] text-slate-400">{desc}</p>
                        </div>
                      </div>
                      <input
                        type="number" min="0" max="1000"
                        value={loyaltySettings[key as keyof LoyaltySettings] as number}
                        onChange={e => setLoyaltySettings(s => s ? { ...s, [key]: Number(e.target.value) } : s)}
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Welcome Bonus & Redemption */}
              <div className={`${cardCls} p-6`}>
                <div className="flex items-center gap-2 mb-5">
                  <Gift className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Bonuses & Redemption</h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-2">Welcome Bonus (pts)</label>
                    <input type="number" min="0" max="10000"
                      value={loyaltySettings.welcomeBonus}
                      onChange={e => setLoyaltySettings(s => s ? { ...s, welcomeBonus: Number(e.target.value) } : s)}
                      className={inputCls}
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Points awarded on first registration</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-2">Redemption Rate (pts/$1)</label>
                    <input type="number" min="1" max="10000"
                      value={loyaltySettings.redemptionRate}
                      onChange={e => setLoyaltySettings(s => s ? { ...s, redemptionRate: Number(e.target.value) } : s)}
                      className={inputCls}
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Points required per $1 discount</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-2">Min. Redemption (pts)</label>
                    <input type="number" min="0" max="100000"
                      value={loyaltySettings.minRedemption}
                      onChange={e => setLoyaltySettings(s => s ? { ...s, minRedemption: Number(e.target.value) } : s)}
                      className={inputCls}
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Minimum points to redeem</p>
                  </div>
                </div>
              </div>

              {/* Points Expiration */}
              <div className={`${cardCls} p-6`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Points Expiration</h3>
                  </div>
                  <button
                    onClick={() => setLoyaltySettings(s => s ? { ...s, pointsExpiration: !s.pointsExpiration } : s)}
                    className="flex items-center gap-2"
                  >
                    {loyaltySettings.pointsExpiration ? (
                      <ToggleRight className="w-9 h-5 text-amber-500" />
                    ) : (
                      <ToggleLeft className="w-9 h-5 text-slate-300" />
                    )}
                    <span className={`text-sm font-medium ${loyaltySettings.pointsExpiration ? 'text-amber-600' : 'text-slate-400'}`}>
                      {loyaltySettings.pointsExpiration ? 'Active' : 'Off'}
                    </span>
                  </button>
                </div>
                {loyaltySettings.pointsExpiration && (
                  <div className="max-w-xs">
                    <label className="text-xs font-semibold text-slate-600 block mb-2">Expire after (days of inactivity)</label>
                    <input type="number" min="30" max="3650"
                      value={loyaltySettings.expirationDays}
                      onChange={e => setLoyaltySettings(s => s ? { ...s, expirationDays: Number(e.target.value) } : s)}
                      className={inputCls}
                    />
                  </div>
                )}
              </div>

              {/* Save */}
              <div className="flex items-center gap-3">
                <button onClick={() => void handleSaveSettings()} disabled={saving} className={btnPrimary}>
                  {saving ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <DollarSign className="w-4 h-4" />}
                  {saving ? 'Saving…' : 'Save Settings'}
                </button>
                {saved && <span className="text-sm text-emerald-600 font-medium">✓ Settings saved successfully</span>}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
