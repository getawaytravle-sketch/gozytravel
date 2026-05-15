'use client';

import { useEffect, useState } from 'react';
import { Users, Search, UserCheck, UserX, Shield, ChevronDown } from 'lucide-react';
import type { AdminUser, SectionProps } from '../adminTypes';
import { apiFetch, fmtShort, cardCls, inputCls, selectCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

const ROLES = [
  { value: 'customer',   label: 'Customer' },
  { value: 'moderator',  label: 'Moderator' },
  { value: 'admin',      label: 'Admin' },
  { value: 'super_admin', label: 'Super Admin' },
] as const;

export default function UsersSection({ onNavigate: _ }: SectionProps) {
  const [users, setUsers]           = useState<AdminUser[]>([]);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [updating, setUpdating]     = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ users: AdminUser[]; total: number }>('/api/admin/users?limit=200')
      .then(d => { setUsers(d.users); setTotal(d.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function changeRole(id: number, role: string) {
    setUpdating(id);
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    } catch { /* ignore */ } finally { setUpdating(null); }
  }

  async function toggleDisable(id: number, disabled: boolean) {
    setUpdating(id);
    try {
      await apiFetch(`/api/admin/users/${id}/disable`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disabled }),
      });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, disabled } : u));
    } catch { /* ignore */ } finally { setUpdating(null); }
  }

  const filtered = users.filter(u =>
    (!roleFilter || u.role === roleFilter) &&
    (!search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const roleBadge = (role: string) => {
    if (role === 'super_admin') return badge.red;
    if (role === 'admin')       return badge.purple;
    if (role === 'moderator')   return badge.blue;
    if (role === 'customer')    return badge.slate;
    return badge.slate;
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="User Management"
        subtitle={`${total.toLocaleString()} registered users`}
      />

      {/* Filters */}
      <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className={`${inputCls} ps-9`}
          />
        </div>
        <div className="relative">
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className={selectCls}>
            <option value="">All roles</option>
            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <ChevronDown className="absolute end-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        </div>
        <span className="text-xs text-slate-500">{filtered.length} of {total}</span>
      </div>

      {/* Table */}
      <div className={`${cardCls} overflow-hidden`}>
        {loading ? (
          <SectionLoader />
        ) : filtered.length === 0 ? (
          <SectionEmpty icon={Users} title="No users found" description="Try changing the search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2030]">
                  {['User', 'Role', 'Status', 'Verified', 'Last Login', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-start text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => (
                  <tr key={user.id} className={`border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors ${user.disabled ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
                          {(user.name || user.email)[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-200 truncate">{user.name || '—'}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={roleBadge(user.role)}>
                        {ROLES.find(r => r.value === user.role)?.label ?? user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={user.disabled ? badge.red : badge.green}>
                        {user.disabled ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={user.emailVerified ? badge.green : badge.amber}>
                        {user.emailVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {user.lastLogin ? fmtShort(user.lastLogin) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {fmtShort(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <select
                          value={user.role}
                          onChange={e => void changeRole(user.id, e.target.value)}
                          disabled={updating === user.id}
                          className={`${selectCls} py-1 text-xs`}
                        >
                          {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                        <button
                          onClick={() => void toggleDisable(user.id, !user.disabled)}
                          disabled={updating === user.id}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                            user.disabled
                              ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                          }`}
                        >
                          {user.disabled ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                          {user.disabled ? 'Enable' : 'Disable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role legend */}
      <div className={`${cardCls} p-4 flex flex-wrap gap-4`}>
        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider w-full">Role Reference</p>
        {[
          { label: 'Customer — Standard user access',        cls: badge.slate },
          { label: 'Moderator — Content moderation',         cls: badge.blue },
          { label: 'Admin — Full admin panel access',        cls: badge.purple },
          { label: 'Super Admin — Unrestricted system access', cls: badge.red },
        ].map(({ label, cls }) => (
          <div key={label} className="flex items-center gap-2">
            <Shield className="w-3 h-3 text-slate-600" />
            <span className={`${cls} cursor-default`}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
