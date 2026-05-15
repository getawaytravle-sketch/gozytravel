'use client';

import { useState } from 'react';
import { Database, Download, RefreshCw, CheckCircle, Clock, HardDrive, Shield, AlertTriangle } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface Backup {
  id: string; name: string; size: string; createdAt: string;
  type: 'full' | 'incremental'; status: 'complete' | 'running' | 'failed';
}

const MOCK_BACKUPS: Backup[] = [
  { id: '1', name: 'Full Backup — 2026-05-12', size: '48.3 MB', createdAt: '2026-05-12T02:00:00Z', type: 'full',        status: 'complete' },
  { id: '2', name: 'Incremental — 2026-05-11',  size: '2.1 MB',  createdAt: '2026-05-11T02:00:00Z', type: 'incremental', status: 'complete' },
  { id: '3', name: 'Incremental — 2026-05-10',  size: '1.8 MB',  createdAt: '2026-05-10T02:00:00Z', type: 'incremental', status: 'complete' },
  { id: '4', name: 'Incremental — 2026-05-09',  size: '3.2 MB',  createdAt: '2026-05-09T02:00:00Z', type: 'incremental', status: 'complete' },
  { id: '5', name: 'Full Backup — 2026-05-05',  size: '46.1 MB', createdAt: '2026-05-05T02:00:00Z', type: 'full',        status: 'complete' },
];

function toast(msg: string) {
  const el = document.createElement('div');
  el.className = 'fixed top-4 right-4 z-50 bg-white border border-slate-200 text-slate-900 text-sm px-4 py-2.5 rounded-xl shadow-xl';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

export default function BackupRecovery({ onNavigate: _ }: SectionProps) {
  const [backups, setBackups]     = useState<Backup[]>(MOCK_BACKUPS);
  const [creating, setCreating]   = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [schedule, setSchedule]   = useState('daily');

  async function createBackup() {
    setCreating(true);
    const newBackup: Backup = {
      id: Date.now().toString(),
      name: `Full Backup — ${new Date().toISOString().slice(0,10)}`,
      size: '—',
      createdAt: new Date().toISOString(),
      type: 'full',
      status: 'running',
    };
    setBackups(prev => [newBackup, ...prev]);
    await new Promise(r => setTimeout(r, 2500));
    setBackups(prev => prev.map(b => b.id === newBackup.id ? { ...b, size: '48.9 MB', status: 'complete' } : b));
    setCreating(false);
    toast('Backup completed successfully!');
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Backup & Recovery"
        subtitle="Database backups and disaster recovery management"
        action={
          <button onClick={() => void createBackup()} disabled={creating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {creating ? 'Creating…' : 'Create Backup'}
          </button>
        }
      />

      {/* Status cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={`${cardCls} p-4`}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Backup</p>
          </div>
          <p className="text-sm font-semibold text-slate-900">Today, 02:00 AM</p>
          <p className="text-xs text-slate-500 mt-0.5">Full backup · 48.3 MB</p>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Scheduled</p>
          </div>
          <p className="text-sm font-semibold text-slate-900">Tomorrow, 02:00 AM</p>
          <p className="text-xs text-slate-500 mt-0.5">Automatic full backup</p>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-4 h-4 text-purple-400" />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Storage Used</p>
          </div>
          <p className="text-sm font-semibold text-slate-900">152.6 MB</p>
          <p className="text-xs text-slate-500 mt-0.5">5 backups · 1 GB limit</p>
        </div>
      </div>

      {/* Auto-backup settings */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Automatic Backup Schedule</h3>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <button
              onClick={() => setAutoBackup(!autoBackup)}
              className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${autoBackup ? 'bg-emerald-500' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${autoBackup ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-sm text-slate-700">Enable automatic backups</span>
          </label>
          {autoBackup && (
            <select value={schedule} onChange={e => setSchedule(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40">
              <option value="hourly">Every hour</option>
              <option value="daily">Daily at 2 AM</option>
              <option value="weekly">Weekly on Sunday</option>
            </select>
          )}
        </div>
      </div>

      {/* Backup list */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Backup History</h3>
          <span className="text-xs text-slate-500">{backups.length} backups</span>
        </div>
        <div className="divide-y divide-slate-200">
          {backups.map(b => (
            <div key={b.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${b.type === 'full' ? 'bg-blue-100' : 'bg-slate-100'}`}>
                <Database className={`w-4 h-4 ${b.type === 'full' ? 'text-blue-400' : 'text-slate-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-200 truncate">{b.name}</p>
                  <span className={b.type === 'full' ? badge.blue : badge.slate}>{b.type}</span>
                  {b.status === 'running' && <span className={badge.amber}>In progress…</span>}
                  {b.status === 'failed'  && <span className={badge.red}>Failed</span>}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  {new Date(b.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  {b.size !== '—' && <><span>·</span><HardDrive className="w-3 h-3" />{b.size}</>}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {b.status === 'complete' && (
                  <button onClick={() => toast('Backup download — coming soon')}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                    <Download className="w-3.5 h-3.5" />Download
                  </button>
                )}
                {b.status === 'complete' && (
                  <button onClick={() => toast('Point-in-time restore — contact support')}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors">
                    <AlertTriangle className="w-3.5 h-3.5" />Restore
                  </button>
                )}
                {b.status === 'running' && <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
