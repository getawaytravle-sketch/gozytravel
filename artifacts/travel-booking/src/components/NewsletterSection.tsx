'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, Loader2, Mail, Bell, ShieldCheck, Zap, Globe2, Plane,
} from 'lucide-react';

async function apiSubscribe(email: string, locale: string): Promise<void> {
  const res = await fetch('/api/newsletter/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), locale, _hp: '' }),
  });
  const data = await res.json() as { error?: string; message?: string };
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Unknown error'), { status: res.status });
}

export function NewsletterSection() {
  const t = useTranslations('newsletter');
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(t('errorEmail'));
      return;
    }

    setLoading(true);
    try {
      await apiSubscribe(trimmed, locale);
      setSuccess(true);
      setEmail('');
      toast.success(t('success'));
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 409) {
        setError(t('errorDuplicate'));
      } else if (e.status === 429) {
        setError(t('errorRateLimit'));
      } else {
        toast.error(t('error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    { icon: Zap, label: t('perkDeals') },
    { icon: ShieldCheck, label: t('perkNoSpam') },
    { icon: Bell, label: t('perkUnsubscribe') },
  ];

  return (
    <section className="relative py-28 overflow-hidden bg-primary" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -end-32 w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-40 -start-20 w-[400px] h-[400px] rounded-full bg-blue-300/10 blur-3xl" />
      </div>

      {/* Floating icons */}
      <Plane className="absolute top-8 end-10 w-48 h-48 text-white/8 rotate-12" aria-hidden="true" />
      <Globe2 className="absolute bottom-6 start-6 w-56 h-56 text-white/6" aria-hidden="true" />

      <div className="container relative z-10 mx-auto px-4">
        <div className="max-w-2xl mx-auto">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            {/* Badge */}
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white/90 text-xs font-semibold px-3 py-1 rounded-full mb-6 backdrop-blur-sm">
              <Mail className="w-3 h-3" />
              {t('badge')}
            </span>

            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4 leading-tight">
              {t('title')}
            </h2>
            <p className="text-white/75 text-lg leading-relaxed max-w-lg mx-auto">
              {t('subtitle')}
            </p>
          </motion.div>

          {/* Form / Success */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Glassmorphism card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 md:p-8 shadow-xl mb-6">
              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center py-4 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-white text-xl font-bold mb-1">{t('successTitle')}</p>
                    <p className="text-white/70 text-sm">{t('success')}</p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-3"
                    noValidate
                  >
                    <div className={`flex flex-col sm:flex-row gap-3 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
                      <div className="flex-1 relative">
                        <Mail className="absolute top-1/2 -translate-y-1/2 start-4 w-4 h-4 text-white/50 pointer-events-none" />
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); setError(''); }}
                          placeholder={t('placeholder')}
                          required
                          dir="ltr"
                          disabled={loading}
                          className={`ps-10 h-14 bg-white/10 border-white/25 text-white placeholder:text-white/50 rounded-xl focus-visible:ring-white/40 focus-visible:border-white/60 transition-colors ${error ? 'border-red-400/60' : ''}`}
                        />
                      </div>
                      <Button
                        type="submit"
                        size="lg"
                        disabled={loading}
                        className="h-14 px-8 rounded-xl bg-white text-primary hover:bg-white/90 font-bold whitespace-nowrap shrink-0 shadow-lg transition-all"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {loading ? (
                            <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              {t('subscribing')}
                            </motion.span>
                          ) : (
                            <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                              {t('subscribe')}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </Button>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-red-300 text-xs font-medium px-1"
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Perks row */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="flex flex-wrap justify-center gap-6"
          >
            {perks.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-white/65 text-sm">
                <Icon className="w-4 h-4 text-white/50 shrink-0" />
                {label}
              </div>
            ))}
          </motion.div>

        </div>
      </div>
    </section>
  );
}
