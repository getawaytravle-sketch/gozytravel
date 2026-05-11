'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plane, Lock, Eye, EyeOff, AlertCircle, Info } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const timedOut = searchParams.get('reason') === 'timeout';

  useEffect(() => {
    const tok = sessionStorage.getItem('admin_token') ?? localStorage.getItem('admin_token');
    if (tok) router.replace('/admin/dashboard');
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json() as { token?: string; error?: string };
      if (res.status === 429) { setError('Too many login attempts. Try again in 15 minutes.'); return; }
      if (!res.ok || !data.token) { setError(data.error ?? 'Invalid password.'); return; }
      if (rememberMe) {
        localStorage.setItem('admin_token', data.token);
      } else {
        sessionStorage.setItem('admin_token', data.token);
      }
      router.push('/admin/dashboard');
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center p-4" style={{
      backgroundImage: 'radial-gradient(ellipse at 60% 0%, rgba(0,87,184,0.18) 0%, transparent 60%), radial-gradient(ellipse at 20% 100%, rgba(0,87,184,0.1) 0%, transparent 50%)',
    }}>
      <div className="w-full max-w-[360px]">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ background: '#0057B8' }}>
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
              <path d="M8 24 L28 8 L19 28 L15 19 Z" fill="white" />
              <path d="M15 19 L19 28 L21 23 Z" fill="white" fillOpacity="0.5" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Gozy Travel</h1>
          <p className="text-slate-400 text-sm mt-1">Admin Dashboard</p>
        </div>

        {timedOut && (
          <div className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 border border-amber-400/20 rounded-xl px-3 py-2.5 mb-4">
            <Info className="h-4 w-4 shrink-0" />
            <span>You were logged out due to inactivity.</span>
          </div>
        )}

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl shadow-black/30 p-7">
          <h2 className="text-[1.05rem] font-bold text-slate-900 mb-5">Sign in to continue</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-[11px] h-4 w-4 text-slate-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                  autoFocus
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-[11px] text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30 cursor-pointer"
              />
              <span className="text-sm text-slate-600">Remember me for 24 hours</span>
            </label>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-55 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <p className="text-center text-xs text-slate-400 leading-relaxed">
              Default:{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-600 text-[11px]">REDACTED</code>
              <br />
              Override with <code className="font-mono text-[11px]">ADMIN_PASSWORD</code> env var
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-5">
          © 2025 Gozy Travel · gozytravel.com
        </p>
      </div>
    </div>
  );
}
