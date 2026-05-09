'use client';

import { Hotel } from '@workspace/api-client-react/src/generated/api.schemas';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, Wifi, Waves, Dumbbell, UtensilsCrossed } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useCurrency } from '@/contexts/CurrencyContext';

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="w-3 h-3" />,
  Pool: <Waves className="w-3 h-3" />,
  Gym: <Dumbbell className="w-3 h-3" />,
  Restaurant: <UtensilsCrossed className="w-3 h-3" />,
};

export function HotelCard({ hotel }: { hotel: Hotel }) {
  const t = useTranslations('common');
  const { formatPrice } = useCurrency();

  const ratingLabel = hotel.rating >= 4.5 ? t('excellent') : hotel.rating >= 4 ? t('veryGood') : t('good');
  const discounted = Math.round(hotel.price * 1.25);

  return (
    <Card className="overflow-hidden group flex flex-col h-full border border-border bg-card hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 rounded-2xl">
      <div className="relative w-full aspect-video overflow-hidden flex-shrink-0">
        <Image
          src={hotel.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'}
          alt={hotel.name} fill unoptimized
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {hotel.trending && (
          <Badge className="absolute top-3 start-3 bg-primary text-primary-foreground border-none shadow text-xs font-semibold px-2.5 py-1">
            {t('trending')}
          </Badge>
        )}

        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: hotel.stars }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400 drop-shadow-sm" />
            ))}
          </div>
          <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white rounded-lg px-2 py-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold">{hotel.rating.toFixed(1)}</span>
            <span className="text-white/70 text-xs">({hotel.reviewCount >= 1000 ? `${(hotel.reviewCount / 1000).toFixed(1)}k` : hotel.reviewCount})</span>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-sm leading-snug line-clamp-1 mb-1 text-foreground">{hotel.name}</h3>

        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3 line-clamp-1">
          <MapPin className="w-3 h-3 shrink-0 text-primary" />
          {hotel.location}, {hotel.city}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-auto">
          {hotel.amenities?.slice(0, 4).map((amenity) => (
            <span key={amenity} className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
              {AMENITY_ICONS[amenity] ?? null}
              {amenity}
            </span>
          ))}
          {hotel.amenities && hotel.amenities.length > 4 && (
            <span className="text-xs text-muted-foreground px-1 py-0.5">+{hotel.amenities.length - 4}</span>
          )}
        </div>

        <div className="pt-3 mt-4 border-t border-border/60 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground line-through mb-0.5" dir="ltr">{formatPrice(discounted)}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-primary leading-none" dir="ltr">{formatPrice(hotel.price)}</span>
              <span className="text-xs text-muted-foreground">{t('perNight')}</span>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">{ratingLabel}</p>
          </div>
          <Button asChild size="sm" className="rounded-xl px-4 shrink-0 font-semibold shadow-sm">
            <Link href={hotel.travelpayoutsUrl || `/hotels/${hotel.id}`}>{t('viewDeal')}</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
