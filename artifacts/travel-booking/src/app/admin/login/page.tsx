'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Eye, EyeOff, AlertCircle, Info, ShieldCheck, Mail } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [rateLimited, setRateLimited] = useState(false);
  const timedOut = searchParams.get('reason') === 'timeout';
  const loggedOut = searchParams.get('reason') === 'logout';

  useEffect(() => {
    fetch('/api/admin/verify', { credentials: 'include' })
      .then(r => { if (r.ok) router.replace('/admin/dashboard'); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setRateLimited(false);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      if (res.status === 429) {
        setRateLimited(true);
        setError('Too many attempts. Access temporarily suspended for 15 minutes.');
        return;
      }
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError('Invalid credentials. Access denied.');
        return;
      }
      router.push('/admin/dashboard');
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#060a14' }}>
        <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% -10%, #0d1a3a 0%, #060a14 60%)' }}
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

      <div className="w-full max-w-[380px] relative">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-4 relative"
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
          <p className="text-[11px] text-slate-500 mt-1 tracking-widest uppercase font-semibold">Admin Portal</p>
        </div>

        {timedOut && (
          <div className="flex items-center gap-2 text-amber-400/90 text-xs bg-amber-400/8 border border-amber-400/15 rounded-xl px-3 py-2.5 mb-4">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>Session expired due to inactivity.</span>
          </div>
        )}
        {loggedOut && (
          <div className="flex items-center gap-2 text-emerald-400/90 text-xs bg-emerald-400/8 border border-emerald-400/15 rounded-xl px-3 py-2.5 mb-4">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Signed out successfully.</span>
          </div>
        )}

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
          <h2 className="text-[0.95rem] font-bold text-white mb-1">Sign in to continue</h2>
          <p className="text-[11px] text-slate-500 mb-6">Authorized personnel only. All access is monitored and logged.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-widest">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="example@example.com"
                  required
                  autoFocus
                  autoComplete="email"
                  className="w-full pl-10 pr-3 py-2.5 text-sm text-white rounded-xl transition-all placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Password</label>
                <a href="/admin/forgot-password"
                  className="text-[10px] text-blue-500/70 hover:text-blue-400 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-white rounded-xl transition-all placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className={`flex items-start gap-2 text-[11px] px-3 py-2.5 rounded-xl ${
                rateLimited
                  ? 'text-amber-400 border border-amber-400/15'
                  : 'text-red-400 border border-red-400/15'
              }`} style={{ background: rateLimited ? 'rgba(251,191,36,0.06)' : 'rgba(248,113,113,0.06)' }}>
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !email || !password}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(135deg, #0057B8 0%, #0080ff 100%)',
                boxShadow: submitting ? 'none' : '0 0 20px rgba(0,87,184,0.35)',
              }}
            >
              {submitting ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                  Authenticating…
                </span>
              ) : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-5 text-[10px] text-slate-700">
          <ShieldCheck className="h-3 w-3" />
          <span>Secured · All sessions are monitored and logged</span>
        </div>
      </div>
    </div>
  );
}
