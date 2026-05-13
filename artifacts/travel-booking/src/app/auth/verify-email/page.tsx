'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const { t, dir }   = useAuthLocale();
  const token        = searchParams.get('token') ?? '';

  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) { setState('error'); setMessage(t.invalidResetLink); return; }
    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async r => {
        const d = await r.json() as { ok?: boolean; message?: string; error?: string };
        if (r.ok) { setState('success'); setMessage(d.message ?? t.emailVerifiedTitle); }
        else       { setState('error');   setMessage(d.error  ?? t.verificationFailed); }
      })
      .catch(() => { setState('error'); setMessage(t.networkError); });
  }, [token, t.invalidResetLink, t.emailVerifiedTitle, t.verificationFailed, t.networkError]);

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
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 shadow-2xl text-center">
          {state === 'loading' && (
            <>
              <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
              <h2 className="text-lg font-bold text-white mb-2">{t.verifyingEmail}</h2>
              <p className="text-slate-400 text-sm">{t.justAMoment}</p>
            </>
          )}
          {state === 'success' && (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">{t.emailVerifiedTitle}</h2>
              <p className="text-slate-400 text-sm mb-6">{message}</p>
              <Link href="/auth/login?reason=verified"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-6 text-sm transition-all">
                {t.signIn}
              </Link>
            </>
          )}
          {state === 'error' && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">{t.verificationFailed}</h2>
              <p className="text-slate-400 text-sm mb-6">{message}</p>
              <div className="flex flex-col gap-2">
                <Link href="/account"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-6 text-sm transition-all">
                  {t.goToAccount}
                </Link>
                <Link href="/auth/login"
                  className="text-sm text-slate-400 hover:text-slate-300 transition-colors mt-1">
                  {t.backToSignIn}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
