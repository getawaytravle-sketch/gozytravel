'use client';

import { ContactForm } from '@/components/ContactForm';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ContactPage() {
  const { t } = useLanguage();

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-4xl font-bold mb-4 text-center">{t('contact_title')}</h1>
        <p className="text-center text-muted-foreground mb-10 leading-relaxed">
          {t('contact_subtitle')}
        </p>
        <ContactForm />
      </div>
    </div>
  );
}
