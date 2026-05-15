'use client';

import { useState, useEffect } from 'react';
import { Lock, Mail, Eye, EyeOff, CheckCircle, AlertCircle, History, ShieldCheck } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { apiFetch, fmt, cardCls, inputCls, badge, SectionHeader } from '../adminTypes';

interface LoginEntry { email: string; action: string; ip: string; ts: string; }

export default function SettingsSection({ onNavigate: _ }: SectionProps) {
  const [adminEmail, setAdminEmail] = useState('');
  const [showPw1, setShowPw1] = useState(false);
  const [showPw2, setShowPw2] = useState(false);

  // Password change
  const [pwCur, setPwCur]     = useState('');
  const [pwNew, setPwNew]     = useState('');
  const [pwConf, setPwConf]   = useState('');
  const [pwLoading, setPwL]   = useState(false);
  const [pwMsg, setPwMsg]     = useState<{ ok: boolean; text: string } | null>(null);

  // Email change
  const [emPw, setEmPw]       = useState('');
  const [emNew, setEmNew]     = useState('');
  const [emLoading, setEmL]   = useState(false);
  const [emMsg, setEmMsg]     = useState<{ ok: boolean; text: string } | null>(null);

  // Login history
  const [history, setHistory] = useState<LoginEntry[]>([]);
  const [histLoading, setHL]  = useState(false);

  useEffect(() => {
    apiFetch<{ email?: string }>('/api/admin/verify').then(d => setAdminEmail(d.email ?? '')).catch(() => {});
    setHL(true);
    fetch('/api/admin/me/login-history', { credentials: 'include' })
      .then(r => r.ok ? r.json() : { history: [] })
      .then((d: { history?: LoginEntry[] }) => setHistory(d.history ?? []))
      .catch(() => {})
      .finally(() => setHL(false));
  }, []);

  async function handlePwChange(e: React.FormEvent) {
    e.preventDefault();
    if (pwNew !== pwConf) { setPwMsg({ ok: false, text: 'Passwords do not match.' }); return; }
    setPwL(true); setPwMsg(null);
    try {
      const res  = await fetch('/api/admin/me/password', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ currentPassword: pwCur, newPassword: pwNew }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (res.ok) { setPwMsg({ ok: true, text: 'Password updated.' }); setPwCur(''); setPwNew(''); setPwConf(''); }
      else setPwMsg({ ok: false, text: data.error ?? 'Failed.' });
    } catch { setPwMsg({ ok: false, text: 'Network error.' }); } finally { setPwL(false); }
  }

  async function handleEmailChange(e: React.FormEvent) {
    e.preventDefault(); setEmL(true); setEmMsg(null);
    try {
      const res  = await fetch('/api/admin/me/email', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ password: emPw, newEmail: emNew }),
      });
      const data = await res.json() as { ok?: boolean; email?: string; error?: string };
      if (res.ok) { setAdminEmail(data.email ?? emNew); setEmMsg({ ok: true, text: `Email updated to ${data.email ?? emNew}.` }); setEmPw(''); setEmNew(''); }
      else setEmMsg({ ok: false, text: data.error ?? 'Failed.' });
    } catch { setEmMsg({ ok: false, text: 'Network error.' }); } finally { setEmL(false); }
  }

  const PwReqs = [
    { ok: pwNew.length >= 12, label: '12+ characters' },
    { ok: /[A-Z]/.test(pwNew), label: 'Uppercase letter' },
    { ok: /[a-z]/.test(pwNew), label: 'Lowercase letter' },
    { ok: /[0-9]/.test(pwNew), label: 'Number' },
    { ok: /[^A-Za-z0-9]/.test(pwNew), label: 'Special character' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <SectionHeader title="System Settings" subtitle="Admin account and security configuration" />

      {/* Profile info */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-sm font-bold text-blue-400">
            {adminEmail[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{adminEmail}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span className={badge.green}>Super Admin</span>
            </div>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Change Password</h3>
        </div>
        <form onSubmit={e => void handlePwChange(e)} className="space-y-3">
          <input type="password" placeholder="Current password" value={pwCur} onChange={e => setPwCur(e.target.value)}
            className={inputCls} required />
          <div className="relative">
            <input type={showPw1 ? 'text' : 'password'} placeholder="New password" value={pwNew} onChange={e => setPwNew(e.target.value)}
              className={`${inputCls} pr-10`} required />
            <button type="button" onClick={() => setShowPw1(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400">
              {showPw1 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {pwNew && (
            <div className="grid grid-cols-2 gap-1.5">
              {PwReqs.map(({ ok, label }) => (
                <div key={label} className={`text-xs flex items-center gap-1.5 ${ok ? 'text-emerald-400' : 'text-slate-600'}`}>
                  <CheckCircle className={`w-3 h-3 ${ok ? 'text-emerald-400' : 'text-slate-700'}`} />{label}
                </div>
              ))}
            </div>
          )}
          <div className="relative">
            <input type={showPw2 ? 'text' : 'password'} placeholder="Confirm new password" value={pwConf} onChange={e => setPwConf(e.target.value)}
              className={`${inputCls} pr-10`} required />
            <button type="button" onClick={() => setShowPw2(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400">
              {showPw2 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {pwMsg && (
            <div className={`flex items-center gap-2 text-sm ${pwMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>
              {pwMsg.ok ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}{pwMsg.text}
            </div>
          )}
          <button type="submit" disabled={pwLoading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            {pwLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Lock className="w-4 h-4" />}
            Update Password
          </button>
        </form>
      </div>

      {/* Change email */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <Mail className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Change Email</h3>
        </div>
        <form onSubmit={e => void handleEmailChange(e)} className="space-y-3">
          <input type="password" placeholder="Current password to confirm" value={emPw} onChange={e => setEmPw(e.target.value)}
            className={inputCls} required />
          <input type="email" placeholder="New email address" value={emNew} onChange={e => setEmNew(e.target.value)}
            className={inputCls} required />
          {emMsg && (
            <div className={`flex items-center gap-2 text-sm ${emMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>
              {emMsg.ok ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}{emMsg.text}
            </div>
          )}
          <button type="submit" disabled={emLoading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            {emLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Mail className="w-4 h-4" />}
            Update Email
          </button>
        </form>
      </div>

      {/* Login history */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-200">
          <History className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Login History</h3>
        </div>
        {histLoading ? (
          <div className="flex items-center justify-center h-24">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-slate-500">No login history yet.</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {history.slice(0, 10).map((h, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className={h.action === 'login_success' ? badge.green : badge.red}>
                    {h.action === 'login_success' ? 'Success' : 'Failed'}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">{h.ip}</span>
                </div>
                <span className="text-xs text-slate-600">{fmt(h.ts)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
