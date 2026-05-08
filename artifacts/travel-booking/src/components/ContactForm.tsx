'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success(t('message_sent'));
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-2xl border border-border shadow-sm">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t('first_name')}</Label>
          <Input id="firstName" required className="h-12 bg-background rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">{t('last_name')}</Label>
          <Input id="lastName" required className="h-12 bg-background rounded-xl" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t('email')}</Label>
        <Input id="email" type="email" required className="h-12 bg-background rounded-xl" dir="ltr" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">{t('subject')}</Label>
        <Input id="subject" required className="h-12 bg-background rounded-xl" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">{t('message')}</Label>
        <Textarea id="message" required className="min-h-[150px] bg-background rounded-xl resize-none" />
      </div>

      <Button type="submit" size="lg" className="w-full h-12 rounded-xl text-base font-bold" disabled={loading}>
        {loading ? t('sending') : t('send_message')}
      </Button>
    </form>
  );
}
