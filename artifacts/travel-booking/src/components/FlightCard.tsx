'use client';

import { Flight } from '@workspace/api-client-react/src/generated/api.schemas';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlaneTakeoff, PlaneLanding, Wifi, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';

interface FlightCardProps {
  flight: Flight;
}

export function FlightCard({ flight }: FlightCardProps) {
  const { t, language } = useLanguage();
  const { formatPrice } = useCurrency();
  const locale = language === 'ar' ? 'ar-SA' : 'en-US';

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  };

  const stopsLabel = flight.stops === 0
    ? t('direct')
    : `${flight.stops} ${flight.stops === 1 ? t('stop') : t('stops')}`;

  return (
    <Card className="p-5 hover:shadow-lg transition-shadow bg-card duration-300">
      <div className="flex flex-col md:flex-row justify-between gap-6">

        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            {flight.airlineLogo ? (
              <img src={flight.airlineLogo} alt={flight.airline} className="w-8 h-8 object-contain" />
            ) : (
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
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
              <p className="text-2xl font-bold" dir="ltr">{formatTime(flight.departureTime)}</p>
              <p className="text-sm text-muted-foreground">{flight.originCode || flight.origin}</p>
            </div>

            <div className="flex-1 flex flex-col items-center">
              <p className="text-xs text-muted-foreground mb-1">{flight.duration}</p>
              <div className="w-full flex items-center gap-2">
                <PlaneTakeoff className="w-4 h-4 text-muted-foreground flex-shrink-0 rtl:rotate-180" />
                <div className="flex-1 border-b-2 border-dashed border-muted-foreground/30 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground font-medium bg-card px-2 whitespace-nowrap">
                    {stopsLabel}
                  </div>
                </div>
                <PlaneLanding className="w-4 h-4 text-muted-foreground flex-shrink-0 rtl:rotate-180" />
              </div>
              {flight.stops > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-[120px]">
                  {flight.stopCities?.join(', ')}
                </p>
              )}
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold" dir="ltr">{formatTime(flight.arrivalTime)}</p>
              <p className="text-sm text-muted-foreground">{flight.destinationCode || flight.destination}</p>
            </div>
          </div>
        </div>

        <div className="hidden md:block w-px bg-border" />

        <div className="flex flex-col items-end justify-between min-w-[180px]">
          <div className="text-end w-full">
            <p className="text-sm text-muted-foreground">{t('per_adult')}</p>
            <p className="text-3xl font-bold text-primary" dir="ltr">
              {formatPrice(flight.price)}
            </p>
            {flight.refundable && (
              <Badge variant="outline" className="mt-2 text-green-600 border-green-200 bg-green-50 dark:bg-green-950/20">
                {t('refundable')}
              </Badge>
            )}
          </div>

          <div className="w-full mt-4">
            <Button className="w-full text-base font-semibold" asChild>
              <Link href={flight.travelpayoutsUrl || '#'}>
                {t('book_now')}
              </Link>
            </Button>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              {flight.availableSeats} {t('seats_left')}
            </p>
          </div>
        </div>
      </div>

      {flight.amenities && flight.amenities.length > 0 && (
        <div className="mt-4 pt-4 border-t flex gap-2 flex-wrap">
          {flight.amenities.map(a => (
            <Badge key={a} variant="secondary" className="text-xs font-normal rounded-full px-2.5 py-0.5">
              {a.toLowerCase().includes('wifi') && <Wifi className="w-3 h-3 me-1 inline" />}
              {a.toLowerCase().includes('meal') && <Utensils className="w-3 h-3 me-1 inline" />}
              {a}
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );
}
