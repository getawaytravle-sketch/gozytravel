'use client';

import { useGetDestination, getGetDestinationQueryKey } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Plane, Building2, MapPin, Calendar, Sun } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export function DestinationClient({ slug }: { slug: string }) {
  const { data: destination, isLoading, error } = useGetDestination(slug, {
    query: {
      enabled: !!slug,
      queryKey: getGetDestinationQueryKey(slug)
    }
  });

  if (isLoading) {
    return (
      <div className="w-full">
        <Skeleton className="w-full h-[60vh]" />
        <div className="container mx-auto px-4 mt-8 space-y-4">
          <Skeleton className="h-12 w-1/3" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-destructive">Destination not found</h2>
          <Button asChild><Link href="/">Return Home</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Hero */}
      <div className="relative w-full h-[60vh] md:h-[70vh]">
        <Image 
          src={destination.image} 
          alt={destination.name}
          fill
          unoptimized
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white p-4">
            <motion.p 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg md:text-xl font-semibold uppercase tracking-[0.2em] mb-2"
            >
              {destination.country}
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight"
            >
              {destination.name}
            </motion.h1>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center gap-4"
            >
              <Button size="lg" className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground border-none" asChild>
                <Link href={`/flights?destination=${destination.name}`}>
                  <Plane className="w-5 h-5 mr-2" />
                  Search Flights
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8 bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-sm" asChild>
                <Link href={`/hotels?destination=${destination.name}`}>
                  <Building2 className="w-5 h-5 mr-2" />
                  Find Hotels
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
              <h2 className="text-3xl font-bold mb-4">About {destination.name}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {destination.description}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-6">Highlights</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {destination.highlights?.map(highlight => (
                  <div key={highlight} className="flex items-start gap-3 bg-muted/50 p-4 rounded-xl">
                    <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="font-medium">{highlight}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-lg border-b pb-4 mb-4">Travel Info</h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <Calendar className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Best time to visit</p>
                    <p className="font-medium">{destination.bestTimeToVisit}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Sun className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Climate</p>
                    <p className="font-medium">{destination.climate}</p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Flights starting from</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-primary">${destination.flightPrice}</span>
                  </div>
                  <Button className="w-full mt-4" asChild>
                    <Link href={`/flights?destination=${destination.name}`}>Check Dates</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
