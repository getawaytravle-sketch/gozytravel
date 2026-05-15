'use client';

import { useState, useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, UserPlus, CheckCircle, Mail, ArrowLeft, Shield } from 'lucide-react';
import Link from 'next/link';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { AuthShell } from '@/components/auth/AuthShell';

type Step = 'email' | 'code' | 'details' | 'done';

export default function SignupPage() {
  const router = useRouter();
  const { t, dir, locale } = useAuthLocale();

  const [step, setStep]     = useState<Step>('email');
  const [email, setEmail]   = useState('');
  const [code, setCode]     = useState(['', '', '', '', '', '']);
  const [name, setName]     = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]   = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (r.ok) router.replace(locale === 'ar' ? '/account' : `/${locale}/account`); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router, locale]);

  useEffect(() => {
    if (resendSeconds > 0) {
      const timer = setTimeout(() => setResendSeconds(s => s - 1), 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [resendSeconds]);

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t.invalidEmail);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/send-signup-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(data.error ?? t.signupFailed); return; }
      setStep('code');
      setResendSeconds(60);
      setTimeout(() => codeRefs.current[0]?.focus(), 100);
    } catch {
      setError(t.networkError);
    } finally { setSubmitting(false); }
  }

  function handleCodeInput(idx: number, val: string) {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[idx] = digit;
    setCode(next);
    if (digit && idx < 5) codeRefs.current[idx + 1]?.focus();
  }

  function handleCodeKeyDown(idx: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) codeRefs.current[idx - 1]?.focus();
  }

  function handleCodePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(''));
      codeRefs.current[5]?.focus();
    }
  }

  async function verifyCode(e?: FormEvent) {
    e?.preventDefault();
    const codeStr = code.join('');
    if (codeStr.length < 6) { setError(t.codeIncomplete); return; }
    setSubmitting(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/verify-signup-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, code: codeStr }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(data.error ?? t.signupFailed); return; }
      setStep('details');
      setTimeout(() => document.getElementById('signup-name')?.focus(), 100);
    } catch {
      setError(t.networkError);
    } finally { setSubmitting(false); }
  }

  async function createAccount(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError(t.passwordTooShort); return; }
    setSubmitting(true);
    setError('');
    try {
      const res  = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(data.error ?? t.signupFailed); return; }
      setStep('done');
      setTimeout(() => router.push(locale === 'ar' ? '/account' : `/${locale}/account`), 1600);
    } catch {
      setError(t.networkError);
    } finally { setSubmitting(false); }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#060a14' }}>
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (step === 'done') {
    return (
      <AuthShell dir={dir}>
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{t.welcomeAboard}</h2>
          <p className="text-slate-400 text-sm">{t.takingYouToAccount}</p>
        </div>
      </AuthShell>
    );
  }

  const stepNum = step === 'email' ? 1 : step === 'code' ? 2 : 3;
  const pwStrength = password.length >= 12 ? 3 : password.length >= 8 ? 2 : password.length > 0 ? 1 : 0;
  const pwColors   = ['', 'bg-red-500', 'bg-yellow-500', 'bg-emerald-500'];
  const pwLabels   = ['', t.weak, t.fair, t.strong];

  return (
    <AuthShell subtitle={t.signUpSubtitle} dir={dir}>
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6 justify-center">
        {[1, 2, 3].map(n => (
          <div key={n} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              n < stepNum ? 'bg-emerald-500 text-white' :
              n === stepNum ? 'bg-blue-600 text-white' :
              'bg-white/10 text-slate-500'
            }`}>
              {n < stepNum ? <CheckCircle className="w-4 h-4" /> : n}
            </div>
            {n < 3 && <div className={`h-0.5 w-8 rounded-full transition-all ${n < stepNum ? 'bg-emerald-500' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* ── Step 1: Email ── */}
      {step === 'email' && (
        <form onSubmit={sendCode} className="space-y-5">
          <div>
            <h2 className="text-base font-bold text-white mb-1">{t.createAccountTitle}</h2>
            <p className="text-xs text-slate-500">{t.createAccountDesc}</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              {t.emailAddress}
            </label>
            <div className="relative">
              <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
                required
                autoFocus
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className="w-full rounded-xl border border-white/10 bg-white/5 ps-10 pe-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
            </div>
          </div>
          <button type="submit" disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-all shadow-lg shadow-blue-600/25">
            {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Mail className="w-4 h-4" />}
            {submitting ? t.sending : t.sendVerificationCode}
          </button>
          <p className="text-center text-sm text-slate-400">
            {t.haveAccount}{' '}
            <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
              {t.signInLink}
            </Link>
          </p>
        </form>
      )}

      {/* ── Step 2: Code ── */}
      {step === 'code' && (
        <form onSubmit={verifyCode} className="space-y-5">
          <div>
            <button type="button" onClick={() => { setStep('email'); setCode(['','','','','','']); setError(''); }}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors mb-3">
              <ArrowLeft className="w-3.5 h-3.5" /> {t.changeEmail}
            </button>
            <h2 className="text-base font-bold text-white mb-1">{t.checkInbox}</h2>
            <p className="text-xs text-slate-500">
              {t.codeSentTo.split('{email}')[0]}
              <span className="text-slate-300 font-medium">{email}</span>
              {t.codeSentTo.split('{email}')[1]}
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-3 uppercase tracking-wider">
              {t.verificationCode}
            </label>
            <div className="flex gap-2 justify-center" onPaste={handleCodePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { codeRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleCodeInput(i, e.target.value)}
                  onKeyDown={e => handleCodeKeyDown(i, e)}
                  className="w-11 rounded-xl border border-white/10 bg-white/5 text-center font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all aspect-square"
                  style={{ fontSize: '1.4rem', lineHeight: '1', paddingBlock: '0.65rem' }}
                  aria-label={`Digit ${i + 1}`}
                />
              ))}
            </div>
          </div>
          <button type="submit" disabled={submitting || code.join('').length < 6}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-all shadow-lg shadow-blue-600/25">
            {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Shield className="w-4 h-4" />}
            {submitting ? t.verifying : t.verifyCode}
          </button>
          <div className="text-center">
            {resendSeconds > 0 ? (
              <p className="text-xs text-slate-500">{t.resendCodeIn.replace('{n}', String(resendSeconds))}</p>
            ) : (
              <button type="button" onClick={() => void sendCode()} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                {t.resendCode}
              </button>
            )}
          </div>
        </form>
      )}

      {/* ── Step 3: Details ── */}
      {step === 'details' && (
        <form onSubmit={createAccount} className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-white mb-1">{t.almostThere}</h2>
            <p className="text-xs text-slate-500">{t.completeSignupDesc}</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              {t.fullName}
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              required
              autoComplete="name"
              placeholder={t.namePlaceholder}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              {t.password}
            </label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder={t.minCharsUser}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pe-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
              <button type="button" onClick={() => setShowPw(p => !p)} tabIndex={-1}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password.length > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${pwColors[pwStrength]}`}
                    style={{ width: `${(pwStrength / 3) * 100}%` }} />
                </div>
                <span className="text-xs text-slate-400">{pwLabels[pwStrength]}</span>
              </div>
            )}
          </div>
          <button type="submit" disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-all shadow-lg shadow-blue-600/25 mt-2">
            {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {submitting ? t.creatingAccount : t.signUp}
          </button>
          <p className="mt-4 text-center text-xs text-slate-500">
            {t.termsNote.split(t.terms)[0]}
            <a href="#" className="text-slate-400 hover:text-slate-300">{t.terms}</a>
            {t.termsNote.split(t.terms)[1]?.split(t.privacyPolicy)[0]}
            <a href="#" className="text-slate-400 hover:text-slate-300">{t.privacyPolicy}</a>.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
