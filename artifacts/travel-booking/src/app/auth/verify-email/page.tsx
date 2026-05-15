'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { AuthShell } from '@/components/auth/AuthShell';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const { t, dir, locale }   = useAuthLocale();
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

  const accountPath = locale === 'ar' ? '/account' : `/${locale}/account`;

  return (
    <AuthShell dir={dir}>
      <div className="text-center py-2">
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
              <Link href={accountPath}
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
    </AuthShell>
  );
}
