'use client';

import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, BarChart2, Link2, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { AffiliateAnalytics, SectionProps } from '../adminTypes';
import { apiFetch, cardCls, chartTooltipStyle, StatCard, SectionLoader, SectionHeader } from '../adminTypes';

export default function RevenueSection({ onNavigate }: SectionProps) {
  const [data, setData] = useState<AffiliateAnalytics | null>(null);

  useEffect(() => {
    apiFetch<AffiliateAnalytics>('/api/admin/affiliate').then(setData).catch(() => {});
  }, []);

  if (!data) return <SectionLoader />;

  const totalClicks = data.stats.totalClicks || 0;
  const breakdown = data.byType.map(d => ({
    label: d.type === 'hotel' ? 'Hotel Bookings' : d.type === 'flight' ? 'Flight Bookings' : 'Destination Views',
    rate: d.type === 'hotel' ? '$4.50/100 clicks' : d.type === 'flight' ? '$1.80/100 clicks' : '$2.00/100 clicks',
    pct: totalClicks > 0 ? Math.round((d.count / totalClicks) * 100) : 0,
    color: d.type === 'hotel' ? '#3b82f6' : d.type === 'flight' ? '#f97316' : '#10b981',
    count: d.count,
  }));

  const chartData = data.byType.map(d => ({
    type: d.type === 'hotel' ? 'Hotels' : d.type === 'flight' ? 'Flights' : 'Destinations',
    count: d.count,
    fill: d.type === 'hotel' ? '#3b82f6' : d.type === 'flight' ? '#f97316' : '#10b981',
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Revenue & Commissions"
        subtitle="Affiliate earnings breakdown and real-time click analytics"
      />

      {/* Key metrics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={DollarSign}  label="All-Time Revenue"   value={`$${data.stats.estimatedRevenue.toFixed(2)}`} color="bg-emerald-600" trend={{ value: 23 }} />
        <StatCard icon={TrendingUp}  label="This Month"         value={`$${data.stats.monthlyRevenue.toFixed(2)}`}   color="bg-blue-600"   trend={{ value: 8 }} />
        <StatCard icon={Link2}       label="Total Clicks"       value={data.stats.totalClicks}                       color="bg-indigo-600" />
        <StatCard icon={BarChart2}   label="Conversion Rate"    value={data.stats.conversionRate}                    color="bg-purple-600" />
      </div>

      {/* Click distribution + breakdown side by side */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Clicks by type — real data */}
        <div className={`${cardCls} p-5`}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-slate-900">Clicks by Type</h3>
            <span className="text-xs text-slate-500">{data.stats.clicksToday} today · {data.stats.clicksThisMonth} this month</span>
          </div>
          {chartData.length === 0 || totalClicks === 0 ? (
            <div className="h-52 flex flex-col items-center justify-center gap-2">
              <BarChart2 className="w-8 h-8 text-slate-300" />
              <p className="text-sm text-slate-500">No click data yet</p>
              <p className="text-xs text-slate-400">Affiliate clicks will appear here once users start browsing</p>
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Revenue breakdown — real proportions from click data */}
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Revenue by Source</h3>
          {breakdown.length === 0 || totalClicks === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <p className="text-sm text-slate-500">No revenue data yet</p>
              <p className="text-xs text-slate-400">Revenue breakdown will appear once affiliate clicks are tracked</p>
            </div>
          ) : (
            <div className="space-y-4">
              {breakdown.map(({ label, rate, pct, color }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-slate-700">{label}</span>
                    <span className="text-xs text-slate-500">{rate}</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{pct}% of clicks</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-5 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 mb-1">Powered by</p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-orange-100 flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-orange-600" />
              </div>
              <span className="text-sm font-medium text-slate-700">Travelpayouts Affiliate Network</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top performing entities */}
      {data.topEntities.length > 0 && (
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Top Performing Entities</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Entity ID', 'Type', 'Clicks'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-widest px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.topEntities.slice(0, 8).map((e, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-700 font-mono text-xs">{e.entityId ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        e.type === 'hotel' ? 'bg-blue-100 text-blue-700' :
                        e.type === 'flight' ? 'bg-orange-100 text-orange-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>{e.type}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-900 font-semibold tabular-nums">{e.count.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CTA to affiliate */}
      <div className={`${cardCls} p-4 flex items-center justify-between gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100`}>
        <div>
          <p className="text-sm font-semibold text-slate-900">View Full Affiliate Analytics</p>
          <p className="text-xs text-slate-500 mt-0.5">Top performing entities, conversion details, and click breakdown.</p>
        </div>
        <button onClick={() => onNavigate('affiliate')}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shrink-0">
          Affiliate <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
