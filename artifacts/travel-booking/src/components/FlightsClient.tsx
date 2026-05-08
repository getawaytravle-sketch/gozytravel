'use client';

import { useSearchParams } from 'next/navigation';
import { useSearchFlights, getSearchFlightsQueryKey } from '@workspace/api-client-react';
import { FilterSidebar } from '@/components/FilterSidebar';
import { FlightCard } from '@/components/FlightCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { SearchFlightsCabin, SearchFlightsTripType } from '@workspace/api-client-react/src/generated/api.schemas';
import { motion } from 'framer-motion';

export function FlightsClient() {
  const searchParams = useSearchParams();
  
  const params = {
    origin: searchParams.get('origin') || undefined,
    destination: searchParams.get('destination') || undefined,
    departDate: searchParams.get('departDate') || undefined,
    returnDate: searchParams.get('returnDate') || undefined,
    passengers: searchParams.get('passengers') ? parseInt(searchParams.get('passengers')!) : undefined,
    cabin: (searchParams.get('cabin') as SearchFlightsCabin) || undefined,
    tripType: (searchParams.get('tripType') as SearchFlightsTripType) || undefined,
  };

  const { data: flights, isLoading, error } = useSearchFlights(params, {
    query: {
      enabled: !!params.origin && !!params.destination && !!params.departDate,
      queryKey: getSearchFlightsQueryKey(params)
    }
  });

  return (
    <div className="bg-muted/30 min-h-[calc(100vh-64px)] pb-12 pt-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">
          {params.origin && params.destination 
            ? `Flights from ${params.origin} to ${params.destination}` 
            : 'Search Flights'}
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="hidden lg:block lg:col-span-1">
            <FilterSidebar type="flights" />
          </aside>
          
          <div className="lg:col-span-3">
            {!params.origin && !params.destination && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">Please enter your search criteria to find flights.</p>
              </div>
            )}

            {isLoading && (
              <LoadingSkeleton type="flight" count={4} />
            )}

            {error && (
              <div className="text-center p-12 bg-destructive/10 text-destructive rounded-xl border border-destructive/20">
                <p className="font-semibold text-lg">Failed to load flights. Please try again.</p>
              </div>
            )}

            {flights && flights.length === 0 && (
              <div className="text-center p-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground text-lg">No flights found matching your criteria.</p>
              </div>
            )}

            {flights && flights.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground font-medium mb-4">{flights.length} flights found</p>
                {flights.map((flight, i) => (
                  <motion.div 
                    key={flight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <FlightCard flight={flight} />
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
