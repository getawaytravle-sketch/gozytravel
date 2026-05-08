'use client';

import { Flight } from '@workspace/api-client-react/src/generated/api.schemas';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlaneTakeoff, PlaneLanding, Clock, Wifi, Utensils } from 'lucide-react';
import Link from 'next/link';

interface FlightCardProps {
  flight: Flight;
}

export function FlightCard({ flight }: FlightCardProps) {
  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="p-5 hover:shadow-lg transition-shadow bg-card hover-elevate duration-300">
      <div className="flex flex-col md:flex-row justify-between gap-6">
        
        {/* Airline & Times */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            {flight.airlineLogo ? (
              <img src={flight.airlineLogo} alt={flight.airline} className="w-8 h-8 object-contain" />
            ) : (
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-xs font-bold text-muted-foreground">
                {flight.airlineCode}
              </div>
            )}
            <div>
              <h4 className="font-semibold">{flight.airline}</h4>
              <p className="text-xs text-muted-foreground">{flight.flightNumber} • {flight.cabin}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{formatTime(flight.departureTime)}</p>
              <p className="text-sm text-muted-foreground">{flight.originCode || flight.origin}</p>
            </div>

            <div className="flex-1 flex flex-col items-center">
              <p className="text-xs text-muted-foreground mb-1">{flight.duration}</p>
              <div className="w-full flex items-center gap-2">
                <PlaneTakeoff className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 border-b-2 border-dashed border-muted-foreground/30 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground font-medium bg-card px-2">
                    {flight.stops === 0 ? 'Direct' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
                  </div>
                </div>
                <PlaneLanding className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </div>
              {flight.stops > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-[120px]">
                  via {flight.stopCities?.join(', ')}
                </p>
              )}
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold">{formatTime(flight.arrivalTime)}</p>
              <p className="text-sm text-muted-foreground">{flight.destinationCode || flight.destination}</p>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="hidden md:block w-px bg-border"></div>

        {/* Price & Action */}
        <div className="flex flex-col items-end justify-between min-w-[160px]">
          <div className="text-right w-full">
            <p className="text-sm text-muted-foreground">Price per adult</p>
            <p className="text-3xl font-bold text-primary">
              ${flight.price}
            </p>
            {flight.refundable && (
              <Badge variant="outline" className="mt-2 text-green-600 border-green-200 bg-green-50 dark:bg-green-950/20">
                Refundable
              </Badge>
            )}
          </div>
          
          <div className="w-full mt-4">
            <Button className="w-full text-lg" asChild>
              <Link href={flight.travelpayoutsUrl || '#'}>
                Book Now
              </Link>
            </Button>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              {flight.availableSeats} seats left at this price
            </p>
          </div>
        </div>

      </div>

      {/* Amenities */}
      {flight.amenities && flight.amenities.length > 0 && (
        <div className="mt-4 pt-4 border-t flex gap-2 flex-wrap">
          {flight.amenities.map(a => (
            <Badge key={a} variant="secondary" className="text-xs font-normal rounded-full px-2.5 py-0.5">
              {a.toLowerCase().includes('wifi') && <Wifi className="w-3 h-3 mr-1 inline" />}
              {a.toLowerCase().includes('meal') && <Utensils className="w-3 h-3 mr-1 inline" />}
              {a}
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );
}
