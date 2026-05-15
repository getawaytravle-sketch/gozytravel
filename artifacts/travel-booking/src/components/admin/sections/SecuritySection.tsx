'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, LogIn, AlertTriangle, Activity, Globe, Clock } from 'lucide-react';
import type { SecurityData, SectionProps } from '../adminTypes';
import { apiFetch, fmt, cardCls, badge, StatCard, SectionLoader, SectionHeader, SectionEmpty } from '../adminTypes';

function actionStyle(action: string): { label: string; cls: string } {
  if (action === 'login_success')    return { label: 'Login success',    cls: badge.green };
  if (action === 'login_failed')     return { label: 'Login failed',     cls: badge.red };
  if (action === 'logout')           return { label: 'Logout',           cls: badge.slate };
  if (action === 'subscribers_export') return { label: 'CSV export',    cls: badge.purple };
  if (action.startsWith('review_'))  return { label: `Review ${action.split('_')[1]}`, cls: badge.blue };
  return { label: action.replace(/_/g, ' '), cls: badge.slate };
}

export default function SecuritySection({ onNavigate: _ }: SectionProps) {
  const [data, setData]   = useState<SecurityData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    apiFetch<SecurityData>('/api/admin/security')
      .then(setData)
      .catch(() => setError(true));
  }, []);

  if (!data && !error) return <SectionLoader />;
  if (error) return <div className="p-6 text-red-400 text-sm">Failed to load security data.</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Security Center"
        subtitle="Authentication audit logs, suspicious activity, and session monitoring"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={LogIn}       label="Logins Today"     value={data.stats.todayLogins}    color="bg-blue-600"   />
        <StatCard icon={AlertTriangle} label="Failed Today"   value={data.stats.todayFailed}    color="bg-red-600"    />
        <StatCard icon={Activity}    label="Total Events"     value={data.stats.totalEvents}    color="bg-slate-600"  />
        <StatCard icon={ShieldAlert} label="Suspicious IPs"  value={data.stats.suspiciousIps}  color="bg-amber-500"  />
      </div>

      {/* Suspicious IPs */}
      {data.suspiciousIps.length > 0 && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-200">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-900">Suspicious IPs</h3>
            <span className={badge.red}>{data.suspiciousIps.length} flagged</span>
          </div>
          <div className="divide-y divide-slate-200">
            {data.suspiciousIps.map((ip, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Globe className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-sm font-mono text-slate-200">{ip.ip}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className={badge.red}>{ip.count} failed attempts</span>
                  <span className="text-xs text-slate-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{fmt(ip.lastTs)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit log */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-900">Admin Audit Log</h3>
          <span className="text-xs text-slate-600 ml-auto">{data.auditLog.length} events</span>
        </div>
        {data.auditLog.length === 0 ? (
          <SectionEmpty icon={Activity} title="No audit events yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Action', 'Admin', 'IP Address', 'Browser', 'Time'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.auditLog.slice(0, 50).map((entry, i) => {
                  const { label, cls } = actionStyle(entry.action);
                  return (
                    <tr key={i} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3"><span className={cls}>{label}</span></td>
                      <td className="px-4 py-3 text-slate-700 text-xs truncate max-w-[160px]">{entry.email}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">{entry.ip}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs truncate max-w-[200px]">
                        {entry.userAgent.split(' ').slice(0, 3).join(' ')}
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{fmt(entry.ts)}</td>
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
