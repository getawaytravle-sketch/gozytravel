'use client';

import { useSearchParams } from 'next/navigation';
import { useSearchHotels, getSearchHotelsQueryKey } from '@workspace/api-client-react';
import { FilterSidebar } from '@/components/FilterSidebar';
import { HotelCard } from '@/components/HotelCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

export function HotelsClient() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const params = {
    destination: searchParams.get('destination') || undefined,
    checkin: searchParams.get('checkin') || undefined,
    checkout: searchParams.get('checkout') || undefined,
    guests: searchParams.get('guests') ? parseInt(searchParams.get('guests')!) : undefined,
    rooms: searchParams.get('rooms') ? parseInt(searchParams.get('rooms')!) : undefined,
  };

  const { data: hotels, isLoading, error } = useSearchHotels(params, {
    query: {
      enabled: !!params.destination,
      queryKey: getSearchHotelsQueryKey(params)
    }
  });

  const title = params.destination
    ? t('search_results_hotels', { destination: params.destination })
    : t('search_hotels_title');

  return (
    <div className="bg-muted/30 min-h-[calc(100vh-64px)] pb-12 pt-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">{title}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="hidden lg:block lg:col-span-1">
            <FilterSidebar type="hotels" />
          </aside>

          <div className="lg:col-span-3">
            {!params.destination && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">{t('enter_destination')}</p>
              </div>
            )}

            {isLoading && <LoadingSkeleton type="hotel" count={4} />}

            {error && (
              <div className="text-center p-12 bg-destructive/10 text-destructive rounded-xl border border-destructive/20">
                <p className="font-semibold text-lg">{t('failed_hotels')}</p>
              </div>
            )}

            {hotels && hotels.length === 0 && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">{t('no_hotels')}</p>
              </div>
            )}

            {hotels && hotels.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground font-medium mb-4">
                  {hotels.length} {t('hotels_found')}
                </p>
                {hotels.map((hotel, i) => (
                  <motion.div
                    key={hotel.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <HotelCard hotel={hotel} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
