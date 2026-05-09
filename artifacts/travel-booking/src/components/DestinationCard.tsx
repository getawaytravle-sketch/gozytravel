'use client';

import { Destination } from '@workspace/api-client-react/src/generated/api.schemas';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useCurrency } from '@/contexts/CurrencyContext';

export function DestinationCard({ destination }: { destination: Destination }) {
  const t = useTranslations('common');
  const tCity = useTranslations('cityNames');
  const { formatPrice } = useCurrency();

  let localizedName: string;
  try {
    localizedName = tCity(destination.slug as Parameters<typeof tCity>[0]);
  } catch {
    localizedName = destination.name;
  }

  return (
    <Link href={`/destinations/${destination.slug}`} className="group block">
      <div className="relative w-full h-[280px] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 bg-muted">
        <Image
          src={destination.image}
          alt={localizedName}
          fill
          unoptimized
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 start-0 end-0 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/75 mb-1">{destination.country}</p>
          <h3 className="text-xl font-bold mb-3 leading-tight">{localizedName}</h3>
          <div className="flex items-end justify-between gap-3">
            <p className="text-xs text-white/75 line-clamp-2 flex-1 leading-relaxed">{destination.description}</p>
            <div className="bg-primary/90 backdrop-blur-sm px-3 py-2 rounded-xl shrink-0 text-center min-w-[72px]">
              <span className="text-[10px] block text-white/80">{t('flightsFrom')}</span>
              <span className="font-bold text-sm" dir="ltr">{formatPrice(destination.flightPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
