'use client';

import { useEffect, useState } from 'react';
import { Trophy, Star, Users, TrendingUp, Plus, Minus, Search, RefreshCw } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { apiFetch, fmtShort, cardCls, inputCls, btnPrimary, btnDanger, badge, StatCard, SectionHeader, SectionEmpty, SectionLoader } from '../adminTypes';

interface LoyaltyUser {
  id: number;
  name: string;
  email: string;
  tier: string;
  pointsBalance: number;
  activityScore: number;
  searchesCount: number;
  hotelClicks: number;
  flightClicks: number;
  bookingCount: number;
  updatedAt: string;
}

interface LoyaltyStats {
  totalUsers: number;
  bronze: number;
  silver: number;
  gold: number;
  platinum: number;
  totalPoints: number;
}

interface LoyaltyData {
  stats: LoyaltyStats;
  users: LoyaltyUser[];
}

const TIER_COLORS: Record<string, string> = {
  bronze:   'bg-amber-500/10 text-amber-400',
  silver:   'bg-slate-400/10 text-slate-300',
  gold:     'bg-yellow-500/10 text-yellow-400',
  platinum: 'bg-cyan-500/10 text-cyan-400',
};

const TIER_ORDER = ['platinum', 'gold', 'silver', 'bronze'];

export default function LoyaltySection({ onNavigate: _ }: SectionProps) {
  const [data, setData]       = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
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

  useEffect(() => { void load(); }, []);

  async function handleAdjust(userId: number) {
    const delta = parseInt(adjustDelta, 10);
    if (!delta || isNaN(delta)) return;
    setAdjusting(true);
    try {
      await apiFetch(`/api/admin/loyalty/${userId}/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta, note: adjustNote }),
      });
      setAdjustUserId(null);
      setAdjustDelta('');
      setAdjustNote('');
      await load();
    } catch { /* ignore */ } finally { setAdjusting(false); }
  }

  const filtered = (data?.users ?? []).filter(u => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchTier   = !tierFilter || u.tier === tierFilter;
    return matchSearch && matchTier;
  });

  if (loading) return <SectionLoader />;

  if (!data) return (
    <SectionEmpty icon={Trophy} title="No loyalty data" description="Loyalty data will appear once users start engaging with the platform." />
  );

  const { stats } = data;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Loyalty Management"
        subtitle="Manage user tiers, points, and loyalty program settings"
        action={
          <button onClick={() => void load()} className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Users}     label="Total Members"   value={stats.totalUsers}  color="bg-blue-600" />
        <StatCard icon={TrendingUp} label="Total Points"   value={stats.totalPoints} color="bg-purple-600" />
        <StatCard icon={Trophy}    label="Platinum"        value={stats.platinum}    color="bg-cyan-600" />
        <StatCard icon={Star}      label="Gold"            value={stats.gold}        color="bg-yellow-600" />
        <StatCard icon={Star}      label="Silver"          value={stats.silver}      color="bg-slate-500" />
        <StatCard icon={Star}      label="Bronze"          value={stats.bronze}      color="bg-amber-700" />
      </div>

      {/* Tier distribution bar */}
      {stats.totalUsers > 0 && (
        <div className={`${cardCls} p-5`}>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Tier Distribution</p>
          <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
            {TIER_ORDER.map(tier => {
              const count = stats[tier as keyof LoyaltyStats] as number;
              const pct   = (count / stats.totalUsers) * 100;
              if (pct === 0) return null;
              const colors: Record<string, string> = {
                platinum: 'bg-cyan-500', gold: 'bg-yellow-500',
                silver: 'bg-slate-400', bronze: 'bg-amber-600',
              };
              return (
                <div key={tier} className={`${colors[tier]} transition-all`} style={{ width: `${pct}%` }} title={`${tier}: ${count} (${pct.toFixed(1)}%)`} />
              );
            })}
          </div>
          <div className="flex gap-4 mt-3 flex-wrap">
            {TIER_ORDER.map(tier => {
              const count = stats[tier as keyof LoyaltyStats] as number;
              const colors: Record<string, string> = {
                platinum: 'bg-cyan-500', gold: 'bg-yellow-500',
                silver: 'bg-slate-400', bronze: 'bg-amber-600',
              };
              return (
                <div key={tier} className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className={`w-2.5 h-2.5 rounded-full ${colors[tier]}`} />
                  <span className="capitalize">{tier}</span>
                  <span className="text-slate-600">({count})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search members…" className={`${inputCls} ps-9`} />
        </div>
        <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}
          className="bg-[#080a0f] border border-[#1e2030] text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 transition-colors">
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
                <tr className="border-b border-[#1e2030]">
                  {['Member', 'Tier', 'Points', 'Activity Score', 'Searches', 'Hotel Clicks', 'Bookings', 'Last Updated', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-widest px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <>
                    <tr key={u.id} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-white font-medium text-sm">{u.name || '—'}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${TIER_COLORS[u.tier] ?? 'bg-slate-500/10 text-slate-400'}`}>
                          {u.tier}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white font-mono font-semibold">{u.pointsBalance.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-300 font-mono">{u.activityScore.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-400">{u.searchesCount}</td>
                      <td className="px-4 py-3 text-slate-400">{u.hotelClicks}</td>
                      <td className="px-4 py-3 text-slate-400">{u.bookingCount}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{fmtShort(u.updatedAt)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setAdjustUserId(adjustUserId === u.id ? null : u.id)}
                          className="text-xs px-2.5 py-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors font-medium"
                        >
                          Adjust Points
                        </button>
                      </td>
                    </tr>
                    {adjustUserId === u.id && (
                      <tr key={`adj-${u.id}`} className="bg-blue-500/5 border-b border-[#1a1d28]">
                        <td colSpan={9} className="px-4 py-4">
                          <div className="flex items-center gap-3 flex-wrap">
                            <p className="text-sm text-slate-300 font-medium shrink-0">Adjust points for <span className="text-white">{u.name || u.email}</span>:</p>
                            <div className="flex items-center gap-2">
                              <button onClick={() => setAdjustDelta(v => v.startsWith('-') ? v.slice(1) : '-' + (v || '0'))}
                                className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${adjustDelta.startsWith('-') ? 'bg-red-500/20 text-red-400' : 'bg-[#1e2030] text-slate-400 hover:bg-[#252838]'}`}>
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                type="number"
                                value={adjustDelta.replace('-', '')}
                                onChange={e => setAdjustDelta((adjustDelta.startsWith('-') ? '-' : '') + e.target.value)}
                                placeholder="Points"
                                className="w-24 bg-[#080a0f] border border-[#1e2030] text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40"
                              />
                              <button onClick={() => setAdjustDelta(v => v.startsWith('-') ? v.slice(1) : v)}
                                className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${!adjustDelta.startsWith('-') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#1e2030] text-slate-400 hover:bg-[#252838]'}`}>
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <input
                              value={adjustNote}
                              onChange={e => setAdjustNote(e.target.value)}
                              placeholder="Note (optional)"
                              className="flex-1 min-w-[160px] bg-[#080a0f] border border-[#1e2030] text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 placeholder-slate-600"
                            />
                            <button onClick={() => void handleAdjust(u.id)} disabled={adjusting || !adjustDelta}
                              className={btnPrimary}>
                              {adjusting ? <div className="w-3.5 h-3.5 border border-white/40 border-t-white rounded-full animate-spin" /> : 'Apply'}
                            </button>
                            <button onClick={() => setAdjustUserId(null)} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Cancel</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
