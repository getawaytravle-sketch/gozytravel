'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Calendar, Sun, MapPin } from 'lucide-react';
import { WeatherWidget } from '@/components/WeatherWidget';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Plane, Building2 } from 'lucide-react';

interface DestinationData {
  id: string;
  name: string;
  slug: string;
  country: string;
  continent: string;
  image: string;
  description: string;
  flightPrice: number;
  currency: string;
  popular: boolean;
  highlights: string[];
  bestTimeToVisit: string;
  climate: string;
}

export function DestinationClient({ slug }: { slug: string }) {
  const tD = useTranslations('destinations');
  const tCityNames = useTranslations('cityNames');
  const locale = useLocale();
  const { formatPrice } = useCurrency();

  const { data: destination, isLoading, error } = useQuery<DestinationData>({
    queryKey: ['destination', slug, locale],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/${slug}?lang=${locale}`);
      if (!res.ok) throw new Error('Destination not found');
      return res.json() as Promise<DestinationData>;
    },
    enabled: !!slug,
  });

  const localizedCityName = (() => {
    try {
      return tCityNames(slug as Parameters<typeof tCityNames>[0]);
    } catch {
      return destination?.name ?? slug;
    }
  })();

  // Track destination view — fires once per slug, fire-and-forget (no UX impact)
  useEffect(() => {
    if (!destination?.slug) return;
    void fetch('/api/analytics/destination', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: destination.slug, locale }),
      keepalive: true,
    }).catch(() => undefined);
  }, [destination?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return (
      <div className="w-full">
        <Skeleton className="w-full h-[60vh]" />
        <div className="container mx-auto px-4 mt-8 space-y-4">
          <Skeleton className="h-12 w-1/3" /><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-destructive">{tD('notFound')}</h2>
          <Button asChild><Link href="/">{tD('returnHome')}</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="relative w-full h-[60vh] md:h-[70vh]">
        <Image src={destination.image} alt={localizedCityName} fill unoptimized className="object-cover" priority />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white p-4">
            <motion.p initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-base md:text-lg font-semibold uppercase tracking-widest mb-3 text-white/80">
              {destination.country}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-bold mb-8 tracking-tight">
              {localizedCityName}
            </motion.h1>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="flex justify-center gap-4 flex-wrap">
              <Button size="lg" className="rounded-full px-8 gap-2" asChild>
                <Link href={`/flights?destination=${localizedCityName}`}>
                  <Plane className="w-5 h-5" />{tD('searchFlights')}
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8 bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-sm gap-2" asChild>
                <Link href={`/hotels?destination=${localizedCityName}`}>
                  <Building2 className="w-5 h-5" />{tD('findHotels')}
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-16 max-w-5xl">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-12">
            <section>
              <h2 className="text-3xl font-bold mb-4">{tD('about')} {localizedCityName}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">{destination.description}</p>
            </section>
            <section>
              <h2 className="text-2xl font-bold mb-6">{tD('highlights')}</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {destination.highlights?.map(h => (
                  <div key={h} className="flex items-start gap-3 bg-muted/50 p-4 rounded-xl hover:bg-muted/80 transition-colors">
                    <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="font-medium">{h}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div>
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-semibold text-lg border-b pb-4 mb-4">{tD('travelInfo')}</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <Calendar className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{tD('bestTime')}</p>
                    <p className="font-medium">{destination.bestTimeToVisit}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Sun className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{tD('climate')}</p>
                    <p className="font-medium">{destination.climate}</p>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">{tD('searchFlights')}</p>
                  <p className="text-4xl font-bold text-primary" dir="ltr">{formatPrice(destination.flightPrice)}</p>
                  <Button className="w-full mt-4" asChild>
                    <Link href={`/flights?destination=${localizedCityName}`}>{tD('checkDates')}</Link>
                  </Button>
                </div>

                <WeatherWidget slug={slug} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
