'use client';

import { useSearchParams } from 'next/navigation';
import { useSearchHotels, getSearchHotelsQueryKey } from '@workspace/api-client-react';
import { FilterSidebar } from '@/components/FilterSidebar';
import { HotelCard } from '@/components/HotelCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { motion } from 'framer-motion';

export function HotelsClient() {
  const searchParams = useSearchParams();
  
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

  return (
    <div className="bg-muted/30 min-h-[calc(100vh-64px)] pb-12 pt-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">
          {params.destination 
            ? `Hotels in ${params.destination}` 
            : 'Search Hotels'}
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="hidden lg:block lg:col-span-1">
            <FilterSidebar type="hotels" />
          </aside>
          
          <div className="lg:col-span-3">
            {!params.destination && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">Please enter a destination to find hotels.</p>
              </div>
            )}

            {isLoading && (
              <LoadingSkeleton type="hotel" count={4} />
            )}

            {error && (
              <div className="text-center p-12 bg-destructive/10 text-destructive rounded-xl border border-destructive/20">
                <p className="font-semibold text-lg">Failed to load hotels. Please try again.</p>
              </div>
            )}

            {hotels && hotels.length === 0 && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">No hotels found matching your criteria.</p>
              </div>
            )}

            {hotels && hotels.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground font-medium mb-4">{hotels.length} properties found</p>
                {hotels.map((hotel, i) => (
                  <motion.div 
                    key={hotel.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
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
