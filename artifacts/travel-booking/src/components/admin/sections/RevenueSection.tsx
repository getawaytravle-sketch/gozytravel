'use client';

import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, BarChart2, Link2, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import type { AffiliateAnalytics, SectionProps } from '../adminTypes';
import { apiFetch, cardCls, StatCard, SectionLoader, SectionHeader, badge } from '../adminTypes';

const MOCK_MONTHLY = [
  { month: 'Nov', revenue: 42 }, { month: 'Dec', revenue: 68 },
  { month: 'Jan', revenue: 55 }, { month: 'Feb', revenue: 73 },
  { month: 'Mar', revenue: 91 }, { month: 'Apr', revenue: 118 },
  { month: 'May', revenue: 0 },
];

export default function RevenueSection({ onNavigate }: SectionProps) {
  const [data, setData]   = useState<AffiliateAnalytics | null>(null);

  useEffect(() => {
    apiFetch<AffiliateAnalytics>('/api/admin/affiliate').then(setData).catch(() => {});
  }, []);

  if (!data) return <SectionLoader />;

  const breakdown = [
    { label: 'Hotel Bookings',    rate: '$4.50/100 clicks', pct: 60, color: '#3b82f6' },
    { label: 'Flight Bookings',   rate: '$1.80/100 clicks', pct: 30, color: '#f97316' },
    { label: 'Destination Views', rate: '$2.00/100 clicks', pct: 10, color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Revenue & Commissions"
        subtitle="Affiliate earnings breakdown and projection"
      />

      {/* Key metrics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={DollarSign}  label="All-Time Revenue" value={`$${data.stats.estimatedRevenue.toFixed(2)}`}  color="bg-emerald-600" trend={{ value: 23 }} />
        <StatCard icon={TrendingUp}  label="This Month"       value={`$${data.stats.monthlyRevenue.toFixed(2)}`}    color="bg-blue-600"   trend={{ value: 8 }} />
        <StatCard icon={Link2}       label="Total Clicks"     value={data.stats.totalClicks}                         color="bg-indigo-600" />
        <StatCard icon={BarChart2}   label="Conversion Rate"  value={data.stats.conversionRate}                      color="bg-purple-600" />
      </div>

      {/* Monthly chart */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-white">Monthly Revenue Trend</h3>
          <span className="text-xs text-slate-500">Estimated earnings · USD</span>
        </div>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_MONTHLY} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2030" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ background: '#0f1117', border: '1px solid #1e2030', borderRadius: 8, color: '#e2e8f0', fontSize: 12 }}
                formatter={(v) => [`$${v}`, 'Revenue']} labelStyle={{ color: '#64748b' }} />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#10b981', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue breakdown + click chart side by side */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-white mb-5">Revenue by Source</h3>
          <div className="space-y-4">
            {breakdown.map(({ label, rate, pct, color }) => (
              <div key={label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-300">{label}</span>
                  <span className="text-xs text-slate-500">{rate}</span>
                </div>
                <div className="h-2 bg-[#1e2030] rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
                <p className="text-[10px] text-slate-600 mt-1">{pct}% of revenue</p>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-[#1e2030]">
            <p className="text-xs text-slate-500 mb-1">Powered by</p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-orange-500/10 flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <span className="text-sm font-medium text-slate-300">Travelpayouts Affiliate Network</span>
            </div>
          </div>
        </div>

        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-white mb-5">Clicks by Type</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byType.map(d => ({ ...d, fill: d.type === 'hotel' ? '#3b82f6' : d.type === 'flight' ? '#f97316' : '#10b981' }))} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2030" />
                <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f1117', border: '1px solid #1e2030', borderRadius: 8, color: '#e2e8f0', fontSize: 12 }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CTA to affiliate */}
      <div className={`${cardCls} p-4 flex items-center justify-between gap-4`}>
        <div>
          <p className="text-sm font-medium text-white">View Full Affiliate Analytics</p>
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
