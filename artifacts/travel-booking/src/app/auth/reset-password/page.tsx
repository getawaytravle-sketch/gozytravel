'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, Lock, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { GozyLogo } from '@/components/GozyLogo';

// ── Password strength ─────────────────────────────────────────────────────────

function calcStrength(pw: string): 0 | 1 | 2 | 3 {
  let score = 0;
  if (pw.length >= 8)            score++;
  if (pw.length >= 12)           score++;
  if (/[A-Z]/.test(pw))          score++;
  if (/[0-9]/.test(pw))          score++;
  if (/[^a-zA-Z0-9]/.test(pw))   score++;
  if (score <= 1) return 0;
  if (score <= 2) return 1;
  if (score <= 3) return 2;
  return 3;
}

const STRENGTH_COLORS = [
  'bg-red-500',
  'bg-orange-400',
  'bg-yellow-400',
  'bg-emerald-500',
] as const;

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ResetPasswordPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { t, dir }   = useAuthLocale();
  const token        = searchParams.get('token') ?? '';
  const isRTL        = dir === 'rtl';

  const [password,   setPassword]   = useState('');
  const [confirm,    setConfirm]    = useState('');
  const [showPw,     setShowPw]     = useState(false);
  const [showCf,     setShowCf]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const [done,       setDone]       = useState(false);

  const strength      = calcStrength(password);
  const strengthLabel = ([t.weak, t.weak, t.fair, t.strong] as const)[strength];

  const mismatch = confirm.length > 0 && confirm !== password;

  useEffect(() => {
    if (!token) setError(t.invalidResetLink);
  }, [token, t.invalidResetLink]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError(t.passwordsNoMatch); return; }
    if (password.length < 8)  { setError(t.passwordTooShort); return; }
    setSubmitting(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(data.error ?? t.networkError); return; }
      setDone(true);
      setTimeout(() => router.push('/auth/login?reason=reset'), 3000);
    } catch {
      setError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #f0f6ff 0%, #ffffff 50%, #f8fafc 100%)' }}
      dir={dir}
    >
      {/* Logo */}
      <div className="mb-8">
        <Link href="/" aria-label="Gozy Travel — Home">
          <GozyLogo height={52} priority />
        </Link>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-100 p-8"
        style={{ boxShadow: '0 4px 32px rgba(0,87,184,0.08), 0 1px 4px rgba(0,0,0,0.04)' }}>

        {done ? (
          /* ── Success state ───────────────────────────────────────────────── */
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: '#ecfdf5' }}>
              <CheckCircle className="w-8 h-8" style={{ color: '#059669' }} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">{t.passwordUpdated}</h2>
            <p className="text-slate-500 text-sm">{t.passwordUpdatedDesc}</p>
          </div>
        ) : (
          /* ── Form ────────────────────────────────────────────────────────── */
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">{t.resetPassword}</h1>
              <p className="text-slate-500 text-sm mt-1">{t.forgotPasswordSubtitle}</p>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl px-4 py-3 text-sm"
                style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* ── New password ── */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.newPassword}
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder={t.minCharsUser}
                    className="w-full rounded-xl border border-slate-200 bg-white ps-10 pe-11 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all"
                    style={{ '--tw-ring-color': 'rgba(0,87,184,0.3)' } as React.CSSProperties}
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPw(p => !p)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Strength bar */}
                {password.length > 0 && (
                  <div className="mt-2.5">
                    <div className="flex gap-1 mb-1">
                      {([0, 1, 2, 3] as const).map(i => (
                        <div key={i}
                          className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength ? STRENGTH_COLORS[strength] : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">{strengthLabel}</p>
                  </div>
                )}
              </div>

              {/* ── Confirm password ── */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.confirmPassword}
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showCf ? 'text' : 'password'}
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                    placeholder={t.repeatPasswordPlaceholder}
                    className={`w-full rounded-xl border ps-10 pe-11 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${mismatch ? 'border-red-300 bg-red-50 text-red-900' : 'border-slate-200 bg-white text-slate-900'}`}
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowCf(p => !p)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showCf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mismatch && (
                  <p className="text-xs text-red-500 mt-1">{t.passwordsNoMatch}</p>
                )}
              </div>

              {/* ── Submit ── */}
              <button
                type="submit"
                disabled={submitting || !token}
                className="w-full flex items-center justify-center gap-2 rounded-xl text-white font-semibold py-3 text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #0057B8 0%, #0080ff 100%)', boxShadow: '0 4px 14px rgba(0,87,184,0.25)' }}
              >
                {submitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {submitting ? t.updating : t.setNewPassword}
              </button>
            </form>

            {/* ── Back link ── */}
            <div className="mt-6 text-center">
              <Link href="/auth/login"
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
                {isRTL
                  ? <ArrowRight className="w-3.5 h-3.5" />
                  : <ArrowLeft  className="w-3.5 h-3.5" />}
                {t.backToSignIn}
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Gozy Travel ·{' '}
        <a href="mailto:support@gozytravel.com" className="hover:text-slate-600 transition-colors">
          support@gozytravel.com
        </a>
      </p>
    </div>
  );
}
