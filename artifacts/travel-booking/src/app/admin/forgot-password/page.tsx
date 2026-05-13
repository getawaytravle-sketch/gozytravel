'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminForgotPasswordPage() {
  const [email, setEmail]       = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent]         = useState(false);
  const [error, setError]       = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% -10%, #0d1a3a 0%, #060a14 60%)' }}
    >
      {/* Grid overlay */}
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
        {/* Logo */}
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
          {sent ? (
            /* ── Success state ── */
            <div className="text-center py-2">
              <div className="flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-4"
                style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}>
                <CheckCircle className="h-6 w-6 text-emerald-400" />
              </div>
              <h2 className="text-[0.95rem] font-bold text-white mb-2">Check your inbox</h2>
              <p className="text-[12px] text-slate-400 mb-6 leading-relaxed">
                If an admin account exists for <span className="text-slate-300 font-medium">{email}</span>, you will receive a password reset link within a few minutes.
              </p>
              <p className="text-[11px] text-slate-600 mb-5 leading-relaxed">
                The link expires in 1 hour and can only be used once.
              </p>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-[12px] text-blue-400 hover:text-blue-300 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to sign in
              </Link>
            </div>
          ) : (
            /* ── Form state ── */
            <>
              <h2 className="text-[0.95rem] font-bold text-white mb-1">Reset admin password</h2>
              <p className="text-[11px] text-slate-500 mb-6 leading-relaxed">
                Enter your admin email address and we'll send a secure reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-widest">
                    Admin email address
                  </label>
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

                {error && (
                  <div className="flex items-start gap-2 text-[11px] text-red-400 border border-red-400/15 px-3 py-2.5 rounded-xl"
                    style={{ background: 'rgba(248,113,113,0.06)' }}>
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !email}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    background: 'linear-gradient(135deg, #0057B8 0%, #0080ff 100%)',
                    boxShadow: submitting ? 'none' : '0 0 20px rgba(0,87,184,0.35)',
                  }}
                >
                  {submitting ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                      Sending reset link…
                    </span>
                  ) : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/5 text-center">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-slate-400 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-5 text-[10px] text-slate-700">
          <ShieldCheck className="h-3 w-3" />
          <span>Secured · All access is monitored and logged</span>
        </div>
      </div>
    </div>
  );
}
