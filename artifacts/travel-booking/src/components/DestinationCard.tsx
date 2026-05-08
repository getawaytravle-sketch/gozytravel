'use client';

import { Destination } from '@workspace/api-client-react/src/generated/api.schemas';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';

export function DestinationCard({ destination }: { destination: Destination }) {
  const { t } = useLanguage();
  const { formatPrice } = useCurrency();

  return (
    <Link href={`/destinations/${destination.slug}`} className="group block h-full">
      <div className="relative w-full h-[300px] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
        <Image
          src={destination.image}
          alt={destination.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 start-0 p-5 w-full text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-1">{destination.country}</p>
          <h3 className="text-xl font-bold mb-2">{destination.name}</h3>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-white/80 line-clamp-1 flex-1">{destination.description}</p>
            <div className="bg-primary/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shrink-0 text-center">
              <span className="text-[10px] block">{t('flights_from')}</span>
              <span className="font-bold text-xs" dir="ltr">{formatPrice(destination.flightPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
