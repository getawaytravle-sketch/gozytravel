'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, BarChart2, Globe, Monitor, Smartphone, Tablet, MapPin, Plane } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';
import type { Analytics, SectionProps } from '../adminTypes';
import { apiFetch, PIE_COLORS, LOCALE_NAMES, StatCard, cardCls, SectionEmpty, SectionLoader } from '../adminTypes';

export default function AnalyticsSection({ onNavigate: _ }: SectionProps) {
  const [data, setData]   = useState<Analytics | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    apiFetch<Analytics>('/api/admin/analytics')
      .then(setData)
      .catch(() => setError(true));
  }, []);

  if (!data && !error) return <SectionLoader />;
  if (error) return <div className="p-6 text-red-400 text-sm">Failed to load analytics.</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Today"      value={data.today}  color="bg-blue-600"   sub="Page views" />
        <StatCard icon={BarChart2}  label="This Week"  value={data.week}   color="bg-indigo-600" sub="Last 7 days" />
        <StatCard icon={TrendingUp} label="This Month" value={data.month}  color="bg-purple-600"
          sub={`${data.growth >= 0 ? '+' : ''}${data.growth}% vs prev`}
          trend={{ value: Math.abs(data.growth), positive: data.growth >= 0 }} />
        <StatCard icon={Globe}      label="All Time"   value={data.total}  color="bg-slate-600"  sub="Total views" />
      </div>

      {/* 30-day line chart */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-slate-900">Visitors — Last 30 Days</h3>
          <span className="text-xs text-slate-500">{data.dailyVisitors.length} data points</span>
        </div>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.dailyVisitors} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 12 }}
                itemStyle={{ color: '#60a5fa' }} labelStyle={{ color: '#94a3b8' }} />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top pages + Language/Device */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Top Pages</h3>
          {data.topPages.length === 0 ? <SectionEmpty icon={BarChart2} title="No page data yet" /> : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topPages.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <YAxis dataKey="path" type="category" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} width={72} />
                  <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Language & Device</h3>
          {data.locales.length === 0 ? <SectionEmpty icon={Globe} title="No language data yet" /> : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3 font-semibold">Language</p>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.locales} dataKey="count" nameKey="locale" cx="50%" cy="50%" outerRadius={52} innerRadius={26}>
                        {data.locales.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 11 }}
                        formatter={(v, n) => [v, LOCALE_NAMES[n as string] ?? n]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 mt-1">
                  {data.locales.slice(0, 4).map((l, i) => (
                    <div key={l.locale} className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-slate-400 truncate">{LOCALE_NAMES[l.locale] ?? l.locale}</span>
                      <span className="ml-auto text-slate-300 font-medium tabular-nums">{l.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3 font-semibold">Device</p>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.devices} dataKey="count" nameKey="device" cx="50%" cy="50%" outerRadius={52} innerRadius={26}>
                        {data.devices.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 mt-1">
                  {data.devices.map((d, i) => (
                    <div key={d.device} className="flex items-center gap-2 text-xs">
                      {d.device === 'mobile' ? <Smartphone className="w-3 h-3" style={{ color: PIE_COLORS[i] }} /> :
                       d.device === 'tablet' ? <Tablet className="w-3 h-3" style={{ color: PIE_COLORS[i] }} /> :
                       <Monitor className="w-3 h-3" style={{ color: PIE_COLORS[i] }} />}
                      <span className="text-slate-400 capitalize">{d.device}</span>
                      <span className="ml-auto text-slate-300 font-medium tabular-nums">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top destinations + search routes */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardCls} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-400" />Top Destinations</h3>
            <span className="text-xs text-slate-600">Last 30 days</span>
          </div>
          {data.topDestinations.length === 0 ? <SectionEmpty icon={MapPin} title="No destination views yet" /> : (
            <div className="space-y-3">
              {data.topDestinations.map((d, i) => {
                const max = data.topDestinations[0]?.count ?? 1;
                return (
                  <div key={d.slug} className="flex items-center gap-3">
                    <span className="w-4 text-xs font-bold text-slate-600 shrink-0 text-right">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-slate-300 capitalize">{d.slug.replace(/-/g, ' ')}</span>
                        <span className="text-xs text-slate-400 tabular-nums">{d.count}</span>
                      </div>
                      <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.round((d.count / max) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`${cardCls} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2"><Plane className="w-4 h-4 text-orange-400" />Top Search Routes</h3>
            <span className="text-xs text-slate-600">Last 30 days</span>
          </div>
          {data.topSearchRoutes.length === 0 ? <SectionEmpty icon={Plane} title="No search routes yet" /> : (
            <div className="space-y-3">
              {data.topSearchRoutes.map((r, i) => {
                const max = data.topSearchRoutes[0]?.count ?? 1;
                return (
                  <div key={r.route} className="flex items-center gap-3">
                    <span className="w-4 text-xs font-bold text-slate-600 shrink-0 text-right">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono text-slate-300 truncate">{r.route}</span>
                        <span className="text-xs text-slate-400 tabular-nums">{r.count}</span>
                      </div>
                      <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: `${Math.round((r.count / max) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
