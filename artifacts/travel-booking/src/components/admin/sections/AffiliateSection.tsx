'use client';

import { useEffect, useState } from 'react';
import { Link2, DollarSign, MousePointerClick, TrendingUp, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { AffiliateAnalytics, SectionProps } from '../adminTypes';
import { apiFetch, cardCls, StatCard, SectionLoader, SectionHeader, SectionEmpty, badge } from '../adminTypes';

const TYPE_COLORS: Record<string, string> = {
  hotel: '#3b82f6', flight: '#f97316', destination: '#10b981', default: '#8b5cf6',
};

export default function AffiliateSection({ onNavigate: _ }: SectionProps) {
  const [data, setData]   = useState<AffiliateAnalytics | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    apiFetch<AffiliateAnalytics>('/api/admin/affiliate')
      .then(setData)
      .catch(() => setError(true));
  }, []);

  if (!data && !error) return <SectionLoader />;
  if (error) return <div className="p-6 text-red-400 text-sm">Failed to load affiliate data.</div>;
  if (!data) return null;

  const chartData = data.byType.map(({ type, count }) => ({ name: type, clicks: count, fill: TYPE_COLORS[type] ?? TYPE_COLORS.default }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Affiliate Tracking"
        subtitle="Travelpayouts click analytics and revenue estimates"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard icon={MousePointerClick} label="Total Clicks"    value={data.stats.totalClicks}   color="bg-blue-600"   sub="All time" />
        <StatCard icon={TrendingUp}        label="Clicks Today"    value={data.stats.clicksToday}   color="bg-indigo-600" sub="Last 24h" />
        <StatCard icon={BarChart2}         label="This Month"      value={data.stats.clicksThisMonth} color="bg-purple-600" sub="Monthly clicks" />
        <StatCard icon={DollarSign}        label="Monthly Revenue" value={`$${data.stats.monthlyRevenue.toFixed(2)}`} color="bg-emerald-600" sub="Estimate" />
        <StatCard icon={DollarSign}        label="All-Time Est."   value={`$${data.stats.estimatedRevenue.toFixed(2)}`} color="bg-cyan-600"   sub="Gross estimate" />
        <StatCard icon={Link2}             label="Conversion Rate" value={data.stats.conversionRate} color="bg-orange-500" sub="Click → booking" />
      </div>

      {/* Chart + breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Clicks by Type</h3>
          {chartData.length === 0 ? <SectionEmpty icon={BarChart2} title="No click data yet" /> : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 12 }} />
                  <Bar dataKey="clicks" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Revenue Breakdown</h3>
          <div className="space-y-3">
            {data.byType.map(({ type, count }) => {
              const rate = type === 'hotel' ? 4.5 : type === 'flight' ? 1.8 : 2.0;
              const revenue = (count * rate / 100).toFixed(2);
              const max = Math.max(...data.byType.map(x => x.count));
              return (
                <div key={type} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: TYPE_COLORS[type] ?? TYPE_COLORS.default }} />
                      <span className="text-sm text-slate-700 capitalize">{type}</span>
                      <span className={badge.slate}>{count} clicks</span>
                    </div>
                    <span className="text-sm font-semibold text-emerald-400">${revenue}</span>
                  </div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${Math.round((count / max) * 100)}%`, background: TYPE_COLORS[type] ?? TYPE_COLORS.default }} />
                  </div>
                  <p className="text-[10px] text-slate-600">~${rate} per 100 clicks</p>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm text-slate-400">Estimated total</span>
            <span className="text-lg font-bold text-emerald-400">${data.stats.estimatedRevenue.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Top entities */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Top Performing Entities</h3>
          <span className="text-xs text-slate-500">By click count</span>
        </div>
        {data.topEntities.length === 0 ? (
          <SectionEmpty icon={Link2} title="No entity data yet" description="Clicks will appear as users interact with affiliate links." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Rank', 'Entity ID', 'Type', 'Clicks', 'Est. Revenue'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.topEntities.map((e, i) => {
                  const rate = e.type === 'hotel' ? 4.5 : e.type === 'flight' ? 1.8 : 2.0;
                  return (
                    <tr key={i} className="border-b border-slate-200 hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-600 font-medium">#{i + 1}</td>
                      <td className="px-4 py-3 text-slate-700 font-mono text-xs">{e.entityId ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className={badge.blue}>{e.type}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-900 font-semibold tabular-nums">{e.count}</td>
                      <td className="px-4 py-3 text-emerald-400 font-semibold">${(e.count * rate / 100).toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Integration note */}
      <div className={`${cardCls} p-4 flex items-center gap-3`}>
        <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center shrink-0">
          <Link2 className="w-4 h-4 text-orange-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900">Travelpayouts Integration</p>
          <p className="text-xs text-slate-500 mt-0.5">Revenue estimates are based on average click rates. Actual payouts depend on your Travelpayouts account and conversion rates.</p>
        </div>
      </div>
    </div>
  );
}
