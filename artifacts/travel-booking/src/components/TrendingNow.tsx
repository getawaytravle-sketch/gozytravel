'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { TrendingUp, ArrowRight, Flame, Star, BarChart2 } from 'lucide-react';
import { getTrendingDestinations } from '@/data/trendingDestinations';
import type { LangKey } from '@/data/trendingDestinations';
import { useWeather } from '@/hooks/useWeather';
import { Button } from '@/components/ui/button';

// ── Weather helpers ───────────────────────────────────────────────────────────
function getWeatherEmoji(conditionId: number, isDay: boolean): string {
  if (conditionId >= 200 && conditionId < 300) return '⛈️';
  if (conditionId >= 300 && conditionId < 400) return '🌦️';
  if (conditionId >= 500 && conditionId < 600) return '🌧️';
  if (conditionId >= 600 && conditionId < 700) return '❄️';
  if (conditionId >= 700 && conditionId < 800) return '🌫️';
  if (conditionId === 800) return isDay ? '☀️' : '🌙';
  if (conditionId === 801) return '🌤️';
  if (conditionId <= 803) return '⛅';
  return '☁️';
}

function WeatherBadge({ slug }: { slug: string }) {
  const { data } = useWeather(slug);
  if (!data) return null;
  const emoji = getWeatherEmoji(data.conditionId, data.isDay);
  return (
    <span className="inline-flex items-center gap-1 bg-white/75 backdrop-blur-md text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm border border-white/60">
      <span>{emoji}</span>
      <span dir="ltr">{data.tempC}°C</span>
    </span>
  );
}

// ── Badge config ──────────────────────────────────────────────────────────────
const BADGE_CONFIG = {
  hot: {
    cls: 'bg-orange-50 text-orange-600 border-orange-200/60',
    icon: <Flame className="w-3 h-3" />,
    key: 'hot' as const,
  },
  rising: {
    cls: 'bg-sky-50 text-sky-600 border-sky-200/60',
    icon: <BarChart2 className="w-3 h-3" />,
    key: 'rising' as const,
  },
  top: {
    cls: 'bg-primary/8 text-primary border-primary/15',
    icon: <Star className="w-3 h-3 fill-primary" />,
    key: 'top' as const,
  },
} as const;

// ── Card ──────────────────────────────────────────────────────────────────────
function TrendingCard({
  dest,
  rank,
  locale,
  t,
  adjustedCount,
}: {
  dest: ReturnType<typeof getTrendingDestinations>[number];
  rank: number;
  locale: LangKey;
  t: ReturnType<typeof useTranslations>;
  adjustedCount: string;
}) {
  const badge = BADGE_CONFIG[dest.badgeType];
  const isRTL = locale === 'ar';

  return (
    <Link href={`/destinations/${dest.slug}`} className="group block h-full">
      <div className="relative flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 h-full">

        {/* Image */}
        <div className="relative h-52 overflow-hidden shrink-0">
          <img
            src={dest.image}
            alt={dest.name[locale] ?? dest.name.en}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-104"
          />
          {/* Subtle bottom scrim for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Top row: rank (start) + weather (end) */}
          <div className={`absolute top-3 inset-x-3 flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
            {/* Rank pill */}
            <span className="inline-flex items-center bg-black/45 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-full border border-white/15">
              #{rank}
            </span>
            {/* Live weather */}
            <WeatherBadge slug={dest.slug} />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col flex-1 p-4">
          {/* Name + badge row */}
          <div className={`flex items-start justify-between gap-2 mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="min-w-0">
              <h3 className="font-bold text-base leading-tight truncate">
                {dest.name[locale] ?? dest.name.en}
              </h3>
              <p className="text-muted-foreground text-xs mt-0.5 truncate">
                {dest.country[locale] ?? dest.country.en}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${badge.cls}`}>
              {badge.icon}
              {t(badge.key)}
            </span>
          </div>

          {/* Tagline */}
          <p className="text-muted-foreground/80 text-xs leading-relaxed line-clamp-1 mb-3">
            {dest.tagline[locale] ?? dest.tagline.en}
          </p>

          {/* Search count */}
          <div className={`flex items-center gap-1.5 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <TrendingUp className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="text-primary text-xs font-semibold" dir="ltr">
              {adjustedCount} {t('searches')}
            </span>
            <span className="text-emerald-600 text-[11px] font-medium" dir="ltr">
              +{dest.trendPercent}%
            </span>
          </div>

          {/* Price + CTA */}
          <div className={`flex items-center justify-between mt-auto gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div dir="ltr">
              <span className="text-muted-foreground/60 text-[10px] block leading-none mb-0.5">{t('from')}</span>
              <span className="text-primary font-bold text-base">${dest.fromPrice}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl text-xs font-semibold border-primary/25 text-primary hover:bg-primary hover:text-white hover:border-primary transition-colors h-8 px-3 shrink-0"
              tabIndex={-1}
            >
              {t('explore')}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function TrendingNow() {
  const t = useTranslations('trending');
  const locale = useLocale() as LangKey;
  const isRTL = locale === 'ar';

  const destinations = useMemo(() => getTrendingDestinations(locale), [locale]);

  const hour = new Date().getHours();
  const getAdjustedCount = (base: string, i: number) => {
    const num = parseFloat(base);
    const delta = ((hour + i) % 3) * 0.1;
    return (num + delta).toFixed(1) + 'K';
  };

  return (
    <section className="py-20 bg-muted/30 border-y border-border" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4">

        {/* Header */}
        <div className={`flex items-end justify-between mb-10 gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="flex-1 min-w-0">
            {/* Badge */}
            <div className={`inline-flex items-center gap-2 bg-primary/8 text-primary text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-4 border border-primary/15 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Flame className="w-3.5 h-3.5" />
              <span>{t('badge')}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('title')}</h2>
            <p className="text-muted-foreground text-lg mt-2">{t('subtitle')}</p>
          </div>

          <div className={`hidden md:flex items-center gap-3 shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className={`flex items-center gap-1.5 text-muted-foreground text-xs ${isRTL ? 'flex-row-reverse' : ''}`}>
              <TrendingUp className="w-3.5 h-3.5" />
              {t('updatedHourly')}
            </div>
            <Button variant="ghost" size="sm" className="text-primary font-semibold gap-1.5 rounded-xl" asChild>
              <Link href="/destinations">
                {t('viewAll')}
                <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            </Button>
          </div>
        </div>

        {/* Cards — grid on desktop, horizontal scroll on mobile */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ delay: i * 0.07, duration: 0.4, ease: 'easeOut' }}
              className="h-full"
            >
              <TrendingCard
                dest={dest}
                rank={i + 1}
                locale={locale}
                t={t}
                adjustedCount={getAdjustedCount(dest.searchCount, i)}
              />
            </motion.div>
          ))}
        </div>

        {/* Mobile horizontal scroll */}
        <div className="sm:hidden -mx-4 px-4">
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 scrollbar-hide">
            {destinations.map((dest, i) => (
              <div key={dest.slug} className="snap-start shrink-0 w-72">
                <TrendingCard
                  dest={dest}
                  rank={i + 1}
                  locale={locale}
                  t={t}
                  adjustedCount={getAdjustedCount(dest.searchCount, i)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile view-all */}
        <div className="flex justify-center mt-8 sm:hidden">
          <Button variant="outline" size="sm" className="text-primary border-primary/30 rounded-xl gap-1.5" asChild>
            <Link href="/destinations">
              {t('viewAll')} <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
}
