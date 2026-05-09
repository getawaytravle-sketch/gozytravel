'use client';

import { Plane, Globe, Shield, Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function AboutContent() {
  const t = useTranslations('about');

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-5xl font-black mb-6 text-center text-primary">{t('title')}</h1>
        <p className="text-xl text-center text-muted-foreground mb-16 leading-relaxed max-w-2xl mx-auto">{t('subtitle')}</p>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <Plane className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-2xl font-semibold mb-3">{t('mission')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('missionText')}</p>
          </div>
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <Globe className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-2xl font-semibold mb-3">{t('globalReach')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('globalReachText')}</p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-3xl p-10">
          <h2 className="text-3xl font-bold mb-8 text-center">{t('whyUs')}</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <Shield className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">{t('trustedSecure')}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t('trustedSecureDesc')}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Heart className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg mb-2">{t('customerFirst')}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{t('customerFirstDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
