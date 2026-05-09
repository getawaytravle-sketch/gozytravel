'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { TrendingUp, Flame, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getTrendingDestinations } from '@/data/trendingDestinations';
import type { LangKey } from '@/data/trendingDestinations';

const BADGE_STYLES = {
  hot: 'bg-rose-500/90 text-white',
  rising: 'bg-amber-500/90 text-white',
  top: 'bg-primary/90 text-white',
} as const;

const BADGE_ICON = {
  hot: '🔥',
  rising: '📈',
  top: '⭐',
} as const;

export function TrendingNow() {
  const t = useTranslations('trending');
  const locale = useLocale() as LangKey;

  const destinations = useMemo(() => getTrendingDestinations(locale), [locale]);

  // Make search counts feel slightly live (vary by hour)
  const hour = new Date().getHours();
  const getAdjustedCount = (base: string, i: number) => {
    const num = parseFloat(base);
    const delta = ((hour + i) % 3) * 0.1;
    return (num + delta).toFixed(1) + 'K';
  };

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.15),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(99,102,241,0.1),transparent_60%)]" />

      <div className="container relative z-10 mx-auto px-4">
        {/* Header */}
        <div className="flex items-end justify-between mb-10 gap-4">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 bg-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-4 border border-rose-500/20">
              <Flame className="w-3.5 h-3.5" />
              <span>{t('badge')}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">{t('title')}</h2>
            <p className="text-slate-400 text-lg mt-2">{t('subtitle')}</p>
          </div>
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs">
              <TrendingUp className="w-3.5 h-3.5" />
              {t('updatedHourly')}
            </div>
            <Link href="/destinations" className="flex items-center gap-1.5 text-primary text-sm font-medium hover:text-primary/80 ms-3">
              {t('viewAll')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.slug}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.45, ease: 'easeOut' }}
            >
              <Link href={`/destinations/${dest.slug}`} className="group block h-full">
                <div className="relative h-64 rounded-2xl overflow-hidden border border-white/10">
                  {/* Image */}
                  <img
                    src={dest.image}
                    alt={dest.name[locale] ?? dest.name.en}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  {/* Glassmorphism overlay on hover */}
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Top row: rank + badge */}
                  <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 bg-black/40 backdrop-blur-md text-white/90 text-xs font-bold px-2.5 py-1 rounded-full border border-white/15">
                      #{i + 1}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-md ${BADGE_STYLES[dest.badgeType]}`}>
                      {BADGE_ICON[dest.badgeType]} {t(dest.badgeType)}
                    </span>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute bottom-0 inset-x-0 p-4">
                    {/* Search count */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 text-xs font-medium" dir="ltr">
                        {getAdjustedCount(dest.searchCount, i)} {t('searches')}
                      </span>
                      <span className="text-emerald-400/70 text-xs" dir="ltr">+{dest.trendPercent}%</span>
                    </div>

                    <h3 className="text-white text-lg font-bold leading-tight mb-0.5">
                      {dest.name[locale] ?? dest.name.en}
                    </h3>
                    <p className="text-white/60 text-xs mb-3 line-clamp-1">
                      {dest.tagline[locale] ?? dest.tagline.en}
                    </p>

                    <div className="flex items-center justify-between">
                      <div dir="ltr">
                        <span className="text-white/50 text-[10px] block">{t('from')}</span>
                        <span className="text-white font-bold">${dest.fromPrice}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-lg border border-white/15 transition-colors">
                        {t('explore')} <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Mobile view-all */}
        <div className="flex justify-center mt-8 md:hidden">
          <Link href="/destinations" className="flex items-center gap-1.5 text-primary text-sm font-medium hover:underline">
            {t('viewAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
