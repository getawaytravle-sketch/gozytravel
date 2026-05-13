'use client';

import { ShieldCheck, Users, Eye, Edit3, Trash2, Lock } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

const ROLES = [
  {
    name: 'customer',
    label: 'Customer',
    color: badge.blue,
    description: 'Standard registered user with booking and search capabilities.',
    permissions: {
      'View public content': true, 'Search flights & hotels': true, 'Save favorites': true,
      'View own bookings': true, 'Submit reviews': true, 'Access admin panel': false,
      'Moderate content': false, 'Manage users': false, 'View analytics': false,
      'Edit destinations': false, 'Manage hotels': false, 'Export data': false,
    },
  },
  {
    name: 'moderator',
    label: 'Moderator',
    color: badge.purple,
    description: 'Content moderator with access to reviews and messages.',
    permissions: {
      'View public content': true, 'Search flights & hotels': true, 'Save favorites': true,
      'View own bookings': true, 'Submit reviews': true, 'Access admin panel': true,
      'Moderate content': true, 'Manage users': false, 'View analytics': true,
      'Edit destinations': false, 'Manage hotels': false, 'Export data': false,
    },
  },
  {
    name: 'admin',
    label: 'Admin',
    color: badge.red,
    description: 'Full platform administrator with complete access to all features.',
    permissions: {
      'View public content': true, 'Search flights & hotels': true, 'Save favorites': true,
      'View own bookings': true, 'Submit reviews': true, 'Access admin panel': true,
      'Moderate content': true, 'Manage users': true, 'View analytics': true,
      'Edit destinations': true, 'Manage hotels': true, 'Export data': true,
    },
  },
];

const ALL_PERMS = [
  'View public content', 'Search flights & hotels', 'Save favorites', 'View own bookings',
  'Submit reviews', 'Access admin panel', 'Moderate content', 'Manage users', 'View analytics',
  'Edit destinations', 'Manage hotels', 'Export data',
];

export default function RolesSection({ onNavigate: _ }: SectionProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Roles & Permissions"
        subtitle="Platform role definitions and permission matrix"
        action={
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-medium">
            <Lock className="w-3 h-3" />Role editing — Enterprise plan
          </div>
        }
      />

      {/* Role cards */}
      <div className="grid lg:grid-cols-3 gap-4">
        {ROLES.map(role => (
          <div key={role.name} className={`${cardCls} p-5`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span className={role.color}>{role.label}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{role.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Permission matrix */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-[#1e2030]">
          <h3 className="text-sm font-semibold text-white">Permission Matrix</h3>
          <p className="text-xs text-slate-500 mt-0.5">Read-only — contact system administrator to modify roles</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e2030]">
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest w-52">Permission</th>
                {ROLES.map(r => (
                  <th key={r.name} className="px-4 py-3 text-center text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                    <span className={r.color}>{r.label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_PERMS.map((perm, i) => (
                <tr key={perm} className={`border-b border-[#1a1d28] hover:bg-white/[0.02] ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      {perm.includes('admin') || perm.includes('Manage') || perm.includes('Edit') || perm.includes('Export')
                        ? <Lock className="w-3 h-3 text-slate-600" />
                        : <Eye className="w-3 h-3 text-slate-600" />}
                      <span className="text-xs text-slate-300">{perm}</span>
                    </div>
                  </td>
                  {ROLES.map(r => (
                    <td key={r.name} className="px-4 py-3 text-center">
                      {r.permissions[perm as keyof typeof r.permissions] ? (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#1e2030] text-slate-700">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><path d="M3 9l6-6M9 9L3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role summary */}
      <div className={`${cardCls} p-4 flex flex-wrap gap-3`}>
        {ROLES.map(r => (
          <div key={r.name} className="flex items-center gap-2 bg-[#080a0f] border border-[#1e2030] rounded-lg px-3 py-2">
            <Users className="w-3.5 h-3.5 text-slate-600" />
            <span className={r.color}>{r.label}</span>
            <span className="text-xs text-slate-500">
              — {Object.values(r.permissions).filter(Boolean).length} permissions
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
