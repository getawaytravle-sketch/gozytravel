'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, LogIn, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';

export default function LoginPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { t, dir, isRTL, locale } = useAuthLocale();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState('');

  const redirect = searchParams.get('redirect') ?? '/account';

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (r.ok) router.replace(redirect); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router, redirect]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(data.error ?? t.loginFailed); return; }
      const accountPath = locale === 'ar' ? '/account' : `/${locale}/account`;
      router.push(redirect === '/account' ? accountPath : redirect);
    } catch {
      setError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" dir={dir}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="100" height="100" rx="22" fill="#0057B8" />
              <path d="M 14 76 L 78 16 L 86 82 L 44 52 Z" fill="white" />
              <path d="M 14 76 L 44 52" stroke="white" strokeWidth="3.5" strokeOpacity="0.35" strokeLinecap="round" />
              <path d="M 44 52 L 65 68 L 86 82 Z" fill="white" fillOpacity="0.45" />
            </svg>
            <div className="flex items-baseline gap-[3px]">
              <span className="font-extrabold text-[1.3rem] tracking-[-0.02em] text-white leading-none">Gozy</span>
              <span className="font-medium text-[0.68rem] tracking-[0.14em] uppercase text-white/40 leading-none">Travel</span>
            </div>
          </div>
          <p className="text-slate-400 text-sm">{t.signInSubtitle}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 shadow-2xl">
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          {searchParams.get('reason') === 'verified' && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-400">
              <CheckCircle className="w-4 h-4 shrink-0" />
              {t.emailVerified}
            </div>
          )}
          {searchParams.get('reason') === 'reset' && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-400">
              <CheckCircle className="w-4 h-4 shrink-0" />
              {t.passwordResetSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                {t.emailAddress}
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
            </div>
            <div>
              <div className={`flex items-center ${isRTL ? 'flex-row-reverse' : ''} justify-between mb-1.5`}>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">{t.password}</label>
                <Link href="/auth/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                  {t.forgotPasswordLink}
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder={t.passwordPlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
                <button type="button" onClick={() => setShowPw(p => !p)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-all shadow-lg shadow-blue-600/25 mt-2">
              {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LogIn className="w-4 h-4" />}
              {submitting ? t.signingIn : t.signIn}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            {t.noAccount}{' '}
            <Link href="/auth/signup" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
              {t.createAccountLink}
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Gozy Travel ·{' '}
          <a href="mailto:support@gozytravel.com" className="hover:text-slate-400">Support</a>
        </p>
      </div>
    </div>
  );
}
