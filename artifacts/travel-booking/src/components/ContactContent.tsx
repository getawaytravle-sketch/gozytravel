'use client';

import { ContactForm } from '@/components/ContactForm';
import { useTranslations } from 'next-intl';

export function ContactContent() {
  const t = useTranslations('contact');

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-4xl font-bold mb-4 text-center">{t('title')}</h1>
        <p className="text-center text-muted-foreground mb-10 leading-relaxed">{t('subtitle')}</p>
        <ContactForm />
      </div>
    </div>
  );
}
