'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useTranslations, useLocale } from 'next-intl';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  _hp: string; // honeypot
}

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const INITIAL: FormState = { firstName: '', lastName: '', email: '', subject: '', message: '', _hp: '' };

export function ContactForm() {
  const t = useTranslations('contact');
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!form.firstName.trim()) next.firstName = t('errorRequired');
    if (!form.lastName.trim())  next.lastName  = t('errorRequired');
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = t('errorEmail');
    if (!form.subject.trim())  next.subject  = t('errorRequired');
    if (!form.message.trim() || form.message.trim().length < 10)
      next.message = t('errorMessage');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json() as { ok?: boolean; error?: string; fields?: FieldErrors };

      if (!res.ok) {
        if (res.status === 400 && data.fields) {
          setErrors(data.fields);
          toast.error(t('errorValidation'));
        } else if (res.status === 429) {
          toast.error(t('errorRateLimit'));
        } else {
          toast.error(data.error ?? t('error'));
        }
        return;
      }

      setSuccess(true);
      setForm(INITIAL);
      setErrors({});
    } catch {
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card p-10 rounded-2xl border border-border shadow-sm text-center"
      >
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
        <h3 className="text-xl font-bold mb-2">{t('successTitle')}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-6">{t('sent')}</p>
        <Button
          variant="outline"
          onClick={() => setSuccess(false)}
          className="rounded-xl"
        >
          {t('sendAnother')}
        </Button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 bg-card p-8 rounded-2xl border border-border shadow-sm"
      dir={isRTL ? 'rtl' : 'ltr'}
      noValidate
    >
      {/* Honeypot — hidden from real users, bots fill it in */}
      <input
        type="text"
        name="_hp"
        value={form._hp}
        onChange={set('_hp')}
        aria-hidden="true"
        tabIndex={-1}
        style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0 }}
        autoComplete="off"
      />

      <div className="grid md:grid-cols-2 gap-5">
        <Field label={t('firstName')} error={errors.firstName}>
          <Input
            id="firstName"
            value={form.firstName}
            onChange={set('firstName')}
            maxLength={100}
            required
            className={inputCls(!!errors.firstName)}
            placeholder={t('firstName')}
          />
        </Field>
        <Field label={t('lastName')} error={errors.lastName}>
          <Input
            id="lastName"
            value={form.lastName}
            onChange={set('lastName')}
            maxLength={100}
            required
            className={inputCls(!!errors.lastName)}
            placeholder={t('lastName')}
          />
        </Field>
      </div>

      <Field label={t('email')} error={errors.email}>
        <Input
          id="email"
          type="email"
          value={form.email}
          onChange={set('email')}
          required
          dir="ltr"
          className={inputCls(!!errors.email)}
          placeholder="you@example.com"
        />
      </Field>

      <Field label={t('subject')} error={errors.subject}>
        <Input
          id="subject"
          value={form.subject}
          onChange={set('subject')}
          maxLength={200}
          required
          className={inputCls(!!errors.subject)}
          placeholder={t('subjectPlaceholder')}
        />
      </Field>

      <Field label={t('message')} error={errors.message}>
        <Textarea
          id="message"
          value={form.message}
          onChange={set('message')}
          maxLength={5000}
          required
          className={`min-h-[150px] bg-background rounded-xl resize-none transition-colors ${errors.message ? 'border-red-400 focus-visible:ring-red-400/30' : ''}`}
          placeholder={t('messagePlaceholder')}
        />
        <div className={`text-xs text-muted-foreground/50 mt-1 ${isRTL ? 'text-left' : 'text-right'}`}>
          {form.message.length}/5000
        </div>
      </Field>

      <Button
        type="submit"
        size="lg"
        className="w-full h-12 rounded-xl text-base font-bold gap-2"
        disabled={loading}
      >
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('sending')}
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {t('send')}
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    </form>
  );
}

function inputCls(hasError: boolean) {
  return `h-12 bg-background rounded-xl transition-colors ${hasError ? 'border-red-400 focus-visible:ring-red-400/30' : ''}`;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="font-medium">{label}</Label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-red-500 font-medium"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
