'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DestinationCard } from '@/components/DestinationCard';
import type { Destination } from '@workspace/api-client-react/src/generated/api.schemas';

type PriceFilter = 'all' | 'budget' | 'midrange' | 'luxury';
type RegionKey = 'all' | 'middle-east' | 'europe' | 'asia' | 'africa' | 'americas';

const MIDDLE_EAST_SLUGS = new Set(['riyadh', 'dubai', 'jeddah', 'abudhabi']);

function getRegion(dest: Destination): string {
  if (MIDDLE_EAST_SLUGS.has(dest.slug)) return 'middle-east';
  if (dest.continent === 'Europe') return 'europe';
  if (dest.continent === 'Africa') return 'africa';
  if (dest.continent === 'North America' || dest.continent === 'South America') return 'americas';
  return 'asia';
}

const REGION_CONFIG: Array<{ key: RegionKey; emoji: string; labelKey: string }> = [
  { key: 'all', emoji: '🌍', labelKey: 'allRegions' },
  { key: 'middle-east', emoji: '🏙️', labelKey: 'middleEast' },
  { key: 'europe', emoji: '🏛️', labelKey: 'europe' },
  { key: 'asia', emoji: '🌸', labelKey: 'asia' },
  { key: 'africa', emoji: '🌅', labelKey: 'africa' },
  { key: 'americas', emoji: '🗽', labelKey: 'americas' },
];

const PRICE_CONFIG: Array<{ key: PriceFilter; labelKey: string }> = [
  { key: 'all', labelKey: 'allPrices' },
  { key: 'budget', labelKey: 'budget' },
  { key: 'midrange', labelKey: 'midrange' },
  { key: 'luxury', labelKey: 'luxury' },
];

export function DestinationsListClient() {
  const locale = useLocale();
  const t = useTranslations('destinationsPage');
  const tCity = useTranslations('cityNames');

  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionKey>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');

  const { data: destinations, isLoading } = useQuery<Destination[]>({
    queryKey: ['destinations', 'all', locale],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/all?lang=${locale}`);
      if (!res.ok) throw new Error('Failed to load destinations');
      return res.json();
    },
  });

  const getLocalizedName = (dest: Destination) => {
    try {
      return tCity(dest.slug as Parameters<typeof tCity>[0]);
    } catch {
      return dest.name;
    }
  };

  const filtered = useMemo(() => {
    if (!destinations) return [];
    return destinations.filter(d => {
      const localName = getLocalizedName(d);
      const matchSearch = !search ||
        localName.toLowerCase().includes(search.toLowerCase()) ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.country.toLowerCase().includes(search.toLowerCase());
      const region = getRegion(d);
      const matchRegion = regionFilter === 'all' || region === regionFilter;
      const matchPrice = priceFilter === 'all' ||
        (priceFilter === 'budget' && d.flightPrice < 250) ||
        (priceFilter === 'midrange' && d.flightPrice >= 250 && d.flightPrice <= 500) ||
        (priceFilter === 'luxury' && d.flightPrice > 500);
      return matchSearch && matchRegion && matchPrice;
    });
  }, [destinations, search, regionFilter, priceFilter]);

  const totalCount = destinations?.length ?? 0;

  const resetFilters = () => {
    setSearch('');
    setRegionFilter('all');
    setPriceFilter('all');
  };

  const hasActiveFilter = search || regionFilter !== 'all' || priceFilter !== 'all';

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-blue-950 via-primary to-blue-700 py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none select-none">
          <svg className="absolute top-4 end-8 w-72 h-72 text-white" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="11.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2.5 10.5h23M2.5 17.5h23" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M14 2.5C11.2 5.9 9.5 9.8 9.5 14s1.7 8.1 4.5 11.5M14 2.5c2.8 3.4 4.5 7.3 4.5 11.5S16.8 22.1 14 25.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </svg>
          <MapPin className="absolute bottom-4 start-12 w-48 h-48 text-white" />
        </div>

        <div className="container mx-auto relative z-10 text-center text-white max-w-3xl">
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-blue-200 bg-white/10 border border-white/15 px-3 py-1.5 rounded-full mb-6">
              <MapPin className="w-3 h-3" /> {totalCount > 0 ? `${totalCount}+ ${t('destinationsLabel')}` : t('exploreWorld')}
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 tracking-tight leading-tight">
              {t('title')}
            </h1>
            <p className="text-blue-100/80 text-lg mb-10 max-w-xl mx-auto">
              {t('subtitle')}
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.4 }}
            className="relative max-w-xl mx-auto">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="ps-12 h-14 rounded-2xl bg-white/10 border-white/20 text-white placeholder:text-white/40 text-base focus-visible:ring-white/30 focus-visible:bg-white/15"
            />
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="flex justify-center gap-8 mt-10 text-white/70 text-sm">
            <div className="text-center">
              <div className="text-2xl font-black text-white">16+</div>
              <div>{t('destinationsLabel')}</div>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">5</div>
              <div>{t('regionsLabel')}</div>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">24/7</div>
              <div>{t('supportLabel')}</div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-16 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            {/* Region filters */}
            <div className="flex flex-wrap gap-2">
              {REGION_CONFIG.map(({ key, emoji, labelKey }) => (
                <button
                  key={key}
                  onClick={() => setRegionFilter(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    regionFilter === key
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                  }`}
                >
                  <span>{emoji}</span>
                  <span>{t(labelKey as Parameters<typeof t>[0])}</span>
                </button>
              ))}
            </div>

            {/* Price filters */}
            <div className="flex flex-wrap gap-1.5">
              {PRICE_CONFIG.map(({ key, labelKey }) => (
                <button
                  key={key}
                  onClick={() => setPriceFilter(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    priceFilter === key
                      ? 'bg-primary/10 text-primary border-primary/30'
                      : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/20'
                  }`}
                >
                  {t(labelKey as Parameters<typeof t>[0])}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          {!isLoading && (
            <p className="text-sm text-muted-foreground">
              {t('showing', { count: filtered.length })}
            </p>
          )}
          {hasActiveFilter && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs text-muted-foreground hover:text-foreground h-7">
              {t('clearFilters')}
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-full h-[280px] rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-5">
              <MapPin className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-bold mb-2">{t('noResults')}</h3>
            <p className="text-muted-foreground max-w-sm mb-6">{t('noResultsHint')}</p>
            <Button variant="outline" onClick={resetFilters} className="rounded-full px-6">
              {t('clearFilters')}
            </Button>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((dest) => (
                <motion.div
                  key={dest.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                >
                  <DestinationCard destination={dest} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
