'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Globe2, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DestinationCard } from '@/components/DestinationCard';
import type { Destination } from '@workspace/api-client-react/src/generated/api.schemas';

type PriceFilter = 'all' | 'budget' | 'midrange' | 'luxury';

const CONTINENTS_EN: Record<string, string> = {
  Asia: 'Asia',
  Europe: 'Europe',
  Africa: 'Africa',
  'North America': 'Americas',
  'South America': 'Americas',
};

export function DestinationsListClient() {
  const locale = useLocale();
  const t = useTranslations('destinationsPage');
  const tCity = useTranslations('cityNames');

  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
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

  const regions = useMemo(() => {
    if (!destinations) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    destinations.forEach(d => {
      const region = CONTINENTS_EN[d.continent] ?? d.continent;
      if (!seen.has(region)) { seen.add(region); result.push(region); }
    });
    return result.sort();
  }, [destinations]);

  const filtered = useMemo(() => {
    if (!destinations) return [];
    return destinations.filter(d => {
      const localName = getLocalizedName(d);
      const matchSearch = !search ||
        localName.toLowerCase().includes(search.toLowerCase()) ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.country.toLowerCase().includes(search.toLowerCase());
      const destRegion = CONTINENTS_EN[d.continent] ?? d.continent;
      const matchRegion = regionFilter === 'all' || destRegion === regionFilter;
      const matchPrice = priceFilter === 'all' ||
        (priceFilter === 'budget' && d.flightPrice < 250) ||
        (priceFilter === 'midrange' && d.flightPrice >= 250 && d.flightPrice <= 500) ||
        (priceFilter === 'luxury' && d.flightPrice > 500);
      return matchSearch && matchRegion && matchPrice;
    });
  }, [destinations, search, regionFilter, priceFilter]);

  const regionButtons = [
    { key: 'all', label: t('allRegions') },
    { key: 'Asia', label: t('asia') },
    { key: 'Europe', label: t('europe') },
    { key: 'Africa', label: t('africa') },
    { key: 'Americas', label: t('americas') },
  ];

  const priceButtons: { key: PriceFilter; label: string }[] = [
    { key: 'all', label: t('allPrices') },
    { key: 'budget', label: t('budget') },
    { key: 'midrange', label: t('midrange') },
    { key: 'luxury', label: t('luxury') },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-br from-primary/90 via-primary to-blue-800 py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <Globe2 className="absolute top-8 end-12 w-64 h-64 text-white" />
          <MapPin className="absolute bottom-6 start-16 w-40 h-40 text-white" />
        </div>
        <div className="container mx-auto relative z-10 text-center text-white max-w-3xl">
          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            {t('title')}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-blue-100 text-lg mb-10">
            {t('subtitle')}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60 pointer-events-none" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="ps-12 h-14 rounded-2xl bg-white/10 border-white/20 text-white placeholder:text-white/50 text-base focus-visible:ring-white/40 focus-visible:bg-white/15"
            />
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row gap-4 mb-8 flex-wrap">
          <div className="flex flex-wrap gap-2">
            {regionButtons.map(btn => (
              <Button key={btn.key} size="sm" variant={regionFilter === btn.key ? 'default' : 'outline'}
                onClick={() => setRegionFilter(btn.key)}
                className={regionFilter === btn.key ? '' : 'text-muted-foreground hover:text-foreground'}>
                {btn.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {priceButtons.map(btn => (
              <Button key={btn.key} size="sm" variant={priceFilter === btn.key ? 'secondary' : 'outline'}
                onClick={() => setPriceFilter(btn.key)}
                className={priceFilter === btn.key ? 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/15' : 'text-muted-foreground hover:text-foreground'}>
                {btn.label}
              </Button>
            ))}
          </div>
        </div>

        {!isLoading && destinations && (
          <p className="text-sm text-muted-foreground mb-6">
            {t('showing', { count: filtered.length })}
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-full h-[300px] rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <MapPin className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('noResults')}</h3>
            <p className="text-muted-foreground">{t('noResultsHint')}</p>
            <Button variant="outline" className="mt-6" onClick={() => { setSearch(''); setRegionFilter('all'); setPriceFilter('all'); }}>
              {t('allRegions')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((dest, i) => (
                <motion.div key={dest.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04, duration: 0.25 }}>
                  <DestinationCard destination={dest} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
