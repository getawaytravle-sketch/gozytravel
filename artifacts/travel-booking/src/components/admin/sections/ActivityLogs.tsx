'use client';

import { useEffect, useState } from 'react';
import { Activity, Filter, Download, Search, Clock, User, Globe } from 'lucide-react';
import type { SecurityData, SectionProps } from '../adminTypes';
import { apiFetch, fmt, cardCls, inputCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

const ACTION_FILTERS = ['All', 'login_success', 'login_failed', 'logout', 'review_approved', 'review_rejected', 'subscribers_export'];

function actionStyle(action: string): { label: string; cls: string } {
  if (action === 'login_success')      return { label: 'Login',          cls: badge.green };
  if (action === 'login_failed')       return { label: 'Failed Login',   cls: badge.red };
  if (action === 'logout')             return { label: 'Logout',         cls: badge.slate };
  if (action === 'review_approved')    return { label: 'Review Approved', cls: badge.blue };
  if (action === 'review_rejected')    return { label: 'Review Rejected', cls: badge.amber };
  if (action === 'subscribers_export') return { label: 'CSV Export',     cls: badge.purple };
  return { label: action.replace(/_/g, ' '), cls: badge.slate };
}

export default function ActivityLogs({ onNavigate: _ }: SectionProps) {
  const [data, setData]     = useState<SecurityData | null>(null);
  const [loading, setLoad]  = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch<SecurityData>('/api/admin/security')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoad(false));
  }, []);

  const logs = data?.auditLog ?? [];
  const filtered = logs.filter(l =>
    (filter === 'All' || l.action === filter) &&
    (!search || l.email.includes(search) || l.ip.includes(search) || l.action.includes(search))
  );

  function exportCSV() {
    const rows = ['Time,Action,Admin,IP,Browser'];
    filtered.forEach(l => rows.push(`"${l.ts}","${l.action}","${l.email}","${l.ip}","${l.userAgent.slice(0,60)}"`));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `audit-log-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Activity Logs"
        subtitle={`${logs.length} total admin events`}
        action={
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-[#1e2030] hover:bg-[#2a2d40] text-slate-300 rounded-lg text-sm font-medium transition-colors">
            <Download className="w-4 h-4" />Export CSV
          </button>
        }
      />

      {/* Filters */}
      <div className={`${cardCls} p-4 flex flex-wrap gap-3`}>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search email, IP, action…" className={`${inputCls} pl-9`} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ACTION_FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === f ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300 bg-[#0c0d12] border border-[#1e2030]'
              }`}>
              {f === 'All' ? 'All Events' : actionStyle(f).label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Events',  value: data.stats.totalEvents, color: 'text-blue-400' },
            { label: 'Today Logins',  value: data.stats.todayLogins, color: 'text-emerald-400' },
            { label: 'Failed Today',  value: data.stats.todayFailed, color: 'text-red-400' },
            { label: 'Suspicious IPs', value: data.stats.suspiciousIps, color: 'text-amber-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className={`${cardCls} p-3 text-center`}>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-[10px] text-slate-600 mt-0.5 uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Log table */}
      <div className={`${cardCls} overflow-hidden`}>
        {loading ? <SectionLoader /> : filtered.length === 0 ? (
          <SectionEmpty icon={Activity} title="No log entries" description={filter !== 'All' ? 'No events match this filter.' : 'Admin activity will appear here.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2030]">
                  {['Time', 'Action', 'Admin', 'IP Address', 'Browser'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry, i) => {
                  const { label, cls } = actionStyle(entry.action);
                  return (
                    <tr key={i} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />{fmt(entry.ts)}
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className={cls}>{label}</span></td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <User className="w-3 h-3 text-slate-600" />{entry.email}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                          <Globe className="w-3 h-3 text-slate-600" />{entry.ip}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 truncate max-w-[200px]">
                        {entry.userAgent.split(' ').slice(0, 4).join(' ')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
