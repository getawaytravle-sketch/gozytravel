'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthLocale } from '@/hooks/useAuthLocale';

function PasswordStrength({ password, t }: {
  password: string;
  t: { adminStrength12Chars: string; adminStrengthUppercase: string; adminStrengthLowercase: string; adminStrengthNumber: string; adminStrengthSpecial: string; adminStrengthVeryWeak: string; adminStrengthWeak: string; adminStrengthFair: string; adminStrengthStrong: string; adminStrengthVeryStrong: string };
}) {
  const checks = [
    { label: t.adminStrength12Chars, ok: password.length >= 12 },
    { label: t.adminStrengthUppercase, ok: /[A-Z]/.test(password) },
    { label: t.adminStrengthLowercase, ok: /[a-z]/.test(password) },
    { label: t.adminStrengthNumber, ok: /[0-9]/.test(password) },
    { label: t.adminStrengthSpecial, ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e'];
  const labels = [t.adminStrengthVeryWeak, t.adminStrengthWeak, t.adminStrengthFair, t.adminStrengthStrong, t.adminStrengthVeryStrong];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {checks.map((_, i) => (
          <div key={i} className="h-0.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i < score ? (colors[score - 1] ?? '#ef4444') : 'rgba(255,255,255,0.08)' }} />
        ))}
      </div>
      <p className="text-[10px]" style={{ color: colors[score - 1] ?? '#94a3b8' }}>
        {labels[score - 1] ?? ''}
      </p>
      <div className="space-y-0.5">
        {checks.map(c => (
          <div key={c.label} className={`flex items-center gap-1.5 text-[10px] transition-colors ${c.ok ? 'text-emerald-400' : 'text-slate-600'}`}>
            <div className={`w-1 h-1 rounded-full ${c.ok ? 'bg-emerald-400' : 'bg-slate-700'}`} />
            {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  const searchParams  = useSearchParams();
  const router        = useRouter();
  const { t, dir }    = useAuthLocale();
  const token         = searchParams.get('token') ?? '';
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [showPw, setShowPw]           = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [success, setSuccess]         = useState(false);
  const [error, setError]             = useState('');

  useEffect(() => {
    if (!token) router.replace('/admin/forgot-password');
  }, [token, router]);

  const strong =
    password.length >= 12 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const match     = password === confirm && confirm.length > 0;
  const canSubmit = strong && match && !submitting;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setSuccess(true);
        setTimeout(() => router.replace('/admin/login?reason=password_reset'), 2500);
      } else {
        setError(data.error ?? t.adminConnectionError);
      }
    } catch {
      setError(t.adminConnectionError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% -10%, #0d1a3a 0%, #060a14 60%)' }}
      dir={dir}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,87,184,0.12) 0%, transparent 70%)' }} />

      <div className="w-full max-w-[390px] relative">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, #0057B8 0%, #0080ff 100%)',
              boxShadow: '0 0 32px rgba(0,87,184,0.45), 0 0 64px rgba(0,87,184,0.15)',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 36 36" fill="none">
              <path d="M8 24 L28 8 L19 28 L15 19 Z" fill="white"/>
              <path d="M15 19 L19 28 L21 23 Z" fill="white" fillOpacity="0.45"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Gozy Travel</h1>
          <p className="text-[11px] text-slate-500 mt-1 tracking-widest uppercase font-semibold">{t.adminPortal}</p>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.035)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '20px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
          className="p-7"
        >
          {success ? (
            <div className="text-center py-2">
              <div className="flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-4"
                style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}>
                <CheckCircle className="h-6 w-6 text-emerald-400" />
              </div>
              <h2 className="text-[0.95rem] font-bold text-white mb-2">{t.adminPasswordUpdated}</h2>
              <p className="text-[12px] text-slate-400 leading-relaxed">{t.adminPasswordUpdatedDesc}</p>
              <div className="mt-4 w-8 h-0.5 mx-auto rounded-full animate-pulse" style={{ background: 'linear-gradient(135deg,#0057B8,#0080ff)' }} />
            </div>
          ) : (
            <>
              <h2 className="text-[0.95rem] font-bold text-white mb-1">{t.adminSetPasswordTitle}</h2>
              <p className="text-[11px] text-slate-500 mb-5 leading-relaxed">{t.adminSetPasswordDesc}</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-widest">
                    {t.adminNewPassword}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={t.adminMinChars}
                      required
                      autoFocus
                      autoComplete="new-password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm text-white rounded-xl transition-all placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors">
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <PasswordStrength password={password} t={t} />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-widest">
                    {t.adminConfirmPassword}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      placeholder={t.adminReEnterPassword}
                      required
                      autoComplete="new-password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm text-white rounded-xl transition-all placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: `1px solid ${confirm ? (match ? 'rgba(52,211,153,0.3)' : 'rgba(239,68,68,0.3)') : 'rgba(255,255,255,0.08)'}`,
                      }}
                    />
                    <button type="button" onClick={() => setShowConfirm(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors">
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirm && !match && (
                    <p className="text-[10px] text-red-400 mt-1">{t.adminPasswordsNoMatch}</p>
                  )}
                </div>

                {error && (
                  <div className="flex items-start gap-2 text-[11px] text-red-400 border border-red-400/15 px-3 py-2.5 rounded-xl"
                    style={{ background: 'rgba(248,113,113,0.06)' }}>
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    background: 'linear-gradient(135deg, #0057B8 0%, #0080ff 100%)',
                    boxShadow: canSubmit ? '0 0 20px rgba(0,87,184,0.35)' : 'none',
                  }}
                >
                  {submitting ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                      {t.adminUpdatingPassword}
                    </span>
                  ) : t.adminUpdatePassword}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/5 text-center">
                <Link href="/admin/login"
                  className="text-[11px] text-slate-500 hover:text-slate-400 transition-colors">
                  {t.adminCancelSignIn}
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-5 text-[10px] text-slate-700">
          <ShieldCheck className="h-3 w-3" />
          <span>{t.adminSecured}</span>
        </div>
      </div>
    </div>
  );
}
