'use client';

import { useEffect, useState } from 'react';
import { Users, TrendingUp, DollarSign, Star, Bell, MessageSquare, Link2, MapPin, Activity, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Stats, Analytics, AffiliateAnalytics, AuditEntry, SectionProps } from '../adminTypes';
import { apiFetch, fmt, fmtShort, StatCard, cardCls, SectionLoader } from '../adminTypes';

interface DashboardData {
  stats: Stats;
  analytics: Analytics;
  affiliate: AffiliateAnalytics;
  auditLog: AuditEntry[];
  usersTotal: number;
}

export default function DashboardOverview({ onNavigate }: SectionProps) {
  const [data, setData]   = useState<DashboardData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<Stats>('/api/admin/stats'),
      apiFetch<Analytics>('/api/admin/analytics'),
      apiFetch<AffiliateAnalytics>('/api/admin/affiliate'),
      apiFetch<{ auditLog: AuditEntry[] }>('/api/admin/security').then(s => s.auditLog ?? []),
      apiFetch<{ total: number }>('/api/admin/users?limit=1').then(u => u.total ?? 0),
    ])
      .then(([stats, analytics, affiliate, auditLog, usersTotal]) =>
        setData({ stats, analytics, affiliate, auditLog, usersTotal }))
      .catch(() => setError(true));
  }, []);

  if (!data && !error) return <SectionLoader />;
  if (error) return <div className="p-6 text-red-400 text-sm">Failed to load dashboard data.</div>;
  if (!data) return null;

  const { stats, analytics, affiliate, auditLog, usersTotal } = data;

  const chartData = analytics.dailyVisitors.slice(-14).map(d => ({
    date: d.date.slice(5), count: d.count,
  }));

  return (
    <div className="space-y-6">
      {/* Top metrics — row 1 */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}     label="Total Users"       value={usersTotal}                         color="bg-blue-600"   sub="Registered accounts" trend={{ value: 12 }} />
        <StatCard icon={TrendingUp} label="Visitors Today"   value={stats.visitorsToday}                color="bg-indigo-600" sub="Page views today" />
        <StatCard icon={DollarSign} label="Est. Monthly Rev" value={`$${affiliate.stats.monthlyRevenue.toFixed(0)}`} color="bg-emerald-600" sub="Affiliate estimate" trend={{ value: 8 }} />
        <StatCard icon={Star}       label="Pending Reviews"  value={stats.pendingReviews}               color="bg-amber-500"  sub="Awaiting moderation" />
      </div>

      {/* Top metrics — row 2 */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Bell}        label="Newsletter Subs"  value={stats.subscribers}     color="bg-purple-600" sub="Total subscribers" />
        <StatCard icon={MessageSquare} label="Contact Messages" value={stats.messages}      color="bg-orange-500" sub="Contact form" />
        <StatCard icon={Link2}       label="Affiliate Clicks" value={affiliate.stats.clicksToday} color="bg-cyan-600" sub="Clicks today" />
        <StatCard icon={MapPin}      label="Destinations"     value={stats.destinations}    color="bg-rose-600"   sub="Active worldwide" />
      </div>

      {/* Chart + Activity */}
      <div className="grid xl:grid-cols-3 gap-6">
        {/* Visitor trend */}
        <div className={`xl:col-span-2 ${cardCls} p-5`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Visitor Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Last 14 days · {analytics.month.toLocaleString()} this month</p>
            </div>
            <span className={`text-xs font-medium ${analytics.growth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {analytics.growth >= 0 ? '↑' : '↓'} {Math.abs(analytics.growth)}% vs prev month
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 12 }}
                  itemStyle={{ color: '#60a5fa' }} labelStyle={{ color: '#94a3b8' }}
                />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent activity */}
        <div className={`${cardCls} overflow-hidden`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-slate-500" />Recent Activity
            </h3>
          </div>
          <div className="divide-y divide-slate-200">
            {auditLog.slice(0, 7).map((entry, i) => (
              <div key={i} className="px-4 py-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{entry.action.replace(/_/g, ' ')}</p>
                    <p className="text-[10px] text-slate-600 truncate">{entry.email}</p>
                  </div>
                  <span className="text-[10px] text-slate-600 shrink-0 mt-0.5">{fmtShort(entry.ts)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-slate-200">
            <button onClick={() => onNavigate('logs')} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
              View all logs <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Clicks (All Time)', value: affiliate.stats.totalClicks, onClick: () => onNavigate('affiliate') },
          { label: 'Conversion Rate', value: affiliate.stats.conversionRate, onClick: () => onNavigate('affiliate') },
          { label: 'Estimated Revenue', value: `$${affiliate.stats.estimatedRevenue.toFixed(2)}`, onClick: () => onNavigate('revenue') },
          { label: 'Hotels Listed', value: stats.hotels, onClick: () => onNavigate('hotels') },
        ].map(({ label, value, onClick }) => (
          <button key={label} onClick={onClick}
            className={`${cardCls} p-4 text-left group hover:border-slate-300 transition-colors`}>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">{label}</p>
            <p className="text-xl font-bold text-slate-900 mt-2">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            <p className="text-[10px] text-blue-500 mt-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              View details <ArrowRight className="w-2.5 h-2.5" />
            </p>
          </button>
        ))}
      </div>

      {/* Platform info */}
      <div className={`${cardCls} p-5`}>
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Platform Overview</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Languages', value: '8 (AR, EN, TR, FR, DE, ES, RU, ZH)', color: 'text-blue-400' },
            { label: 'Total Visitors', value: `${(analytics.total ?? 0).toLocaleString()} all time`, color: 'text-emerald-400' },
            { label: 'This Week', value: `${(stats.visitorsWeek ?? 0).toLocaleString()} visitors`, color: 'text-purple-400' },
            { label: 'Affiliate Program', value: 'Travelpayouts ready', color: 'text-amber-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-50 rounded-lg p-3">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
              <p className={`text-sm font-semibold ${color} mt-1`}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Today's date */}
      <p className="text-xs text-slate-700 text-center">
        {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
    </div>
  );
}
