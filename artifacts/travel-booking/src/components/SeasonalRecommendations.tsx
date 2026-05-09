'use client';

import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { MapPin, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { getSeasonalDestinations, MONTH_DATA, SEASON_LABEL } from '@/data/seasonalDestinations';
import type { LangKey } from '@/data/seasonalDestinations';

export function SeasonalRecommendations() {
  const t = useTranslations('seasonal');
  const locale = useLocale() as LangKey;
  const isRTL = locale === 'ar';
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const currentMonth = new Date().getMonth();
  const destinations = useMemo(() => getSeasonalDestinations(currentMonth), [currentMonth]);
  const season = MONTH_DATA[currentMonth]?.season ?? 'winter';
  const seasonLabel = SEASON_LABEL[season][locale] ?? SEASON_LABEL[season].en;
  const monthName = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : locale, { month: 'long' }).format(new Date());

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 320;
    el.scrollBy({ left: (isRTL ? -1 : 1) * (dir === 'left' ? -amount : amount), behavior: 'smooth' });
  };

  if (!destinations.length) return null;

  return (
    <section className="py-20 bg-muted/20 border-y border-border overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-end justify-between mb-10 gap-4">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-4">
              <span>📅</span>
              <span>{monthName} · {seasonLabel}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('title')}</h2>
            <p className="text-muted-foreground text-lg mt-2">{t('subtitle')}</p>
          </div>
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center text-foreground/60 hover:text-primary hover:border-primary/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center text-foreground/60 hover:text-primary hover:border-primary/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <Link
              href="/destinations"
              className="flex items-center gap-1.5 text-primary text-sm font-medium hover:underline ms-2"
            >
              {t('viewAll')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Scrollable carousel */}
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4"
          style={{ scrollbarWidth: 'none' }}
        >
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.slug}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.45, ease: 'easeOut' }}
              className="shrink-0 snap-start w-72 md:w-80"
            >
              <Link href={`/destinations/${dest.slug}`} className="block group h-full">
                <div className="relative h-[420px] rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl transition-shadow duration-300">
                  {/* Image */}
                  <img
                    src={dest.image}
                    alt={dest.name[locale] ?? dest.name.en}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  {/* Weather badge */}
                  <div className="absolute top-4 start-4">
                    <span className="inline-flex items-center gap-1.5 bg-black/30 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/20">
                      <span>{dest.weatherEmoji}</span>
                      {dest.weatherTag[locale] ?? dest.weatherTag.en}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <div className="flex items-center gap-1 text-white/65 text-xs mb-1.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {dest.country[locale] ?? dest.country.en}
                    </div>
                    <h3 className="text-white text-xl font-bold mb-2 leading-tight">
                      {dest.name[locale] ?? dest.name.en}
                    </h3>
                    <p className="text-white/75 text-sm leading-relaxed line-clamp-2 mb-4">
                      {dest.description[locale] ?? dest.description.en}
                    </p>

                    {/* Price + CTA */}
                    <div className="flex items-center justify-between">
                      <div className="leading-none">
                        <span className="text-white/55 text-xs block mb-0.5">{t('from')}</span>
                        <span className="text-white font-bold text-xl">${dest.fromPrice}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl group-hover:bg-primary/90 transition-colors">
                        {t('explore')}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Mobile view-all link */}
        <div className="flex justify-center mt-6 md:hidden">
          <Link href="/destinations" className="flex items-center gap-1.5 text-primary text-sm font-medium hover:underline">
            {t('viewAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
