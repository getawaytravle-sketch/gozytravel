'use client';

import { Plane, Globe, Shield, Heart } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-5xl font-black mb-6 text-center text-primary">{t('about_title')}</h1>
        <p className="text-xl text-center text-muted-foreground mb-16 leading-relaxed max-w-2xl mx-auto">
          {t('about_subtitle')}
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <Plane className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-2xl font-semibold mb-3">{t('our_mission')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('our_mission_text')}</p>
          </div>
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <Globe className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-2xl font-semibold mb-3">{t('global_reach')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('global_reach_text')}</p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-3xl p-10">
          <h2 className="text-3xl font-bold mb-8 text-center">{t('why_choose_us')}</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <Shield className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">{t('trusted_secure')}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t('trusted_secure_desc')}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Heart className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">{t('customer_first')}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t('customer_first_desc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
