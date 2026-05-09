'use client';

import { useWeather } from '@/hooks/useWeather';
import { useTranslations } from 'next-intl';
import { Thermometer, Droplets, Wind, Wifi } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function WeatherWidget({ slug }: { slug: string }) {
  const t = useTranslations('weather');
  const { data, isLoading, error } = useWeather(slug);

  if (isLoading) {
    return (
      <div className="pt-4 border-t space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="w-4 h-4 rounded" />
          <Skeleton className="w-24 h-4 rounded" />
          <Skeleton className="w-8 h-4 rounded ms-auto" />
        </div>
        <div className="flex items-end gap-3">
          <Skeleton className="w-16 h-10 rounded" />
          <Skeleton className="w-24 h-5 rounded" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) return null;

  return (
    <div className="pt-4 border-t">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <Thermometer className="w-4 h-4 text-primary" />
          {t('title')}
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">
          <Wifi className="w-2.5 h-2.5" />
          {t('live')}
        </span>
      </div>

      <div className="flex items-end gap-3 mb-3">
        <span className="text-4xl" aria-hidden="true">{data.emoji}</span>
        <div>
          <div className="text-3xl font-bold tracking-tight leading-none" dir="ltr">
            {data.tempC}°C
            <span className="text-base font-normal text-muted-foreground ms-1">/ {data.tempF}°F</span>
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">{data.condition}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-muted/60 rounded-xl px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <Droplets className="w-3 h-3" />
            {t('humidity')}
          </div>
          <div className="font-semibold text-sm">{data.humidity}%</div>
        </div>
        <div className="bg-muted/60 rounded-xl px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
            <Wind className="w-3 h-3" />
            {t('wind')}
          </div>
          <div className="font-semibold text-sm" dir="ltr">{data.windKmph} km/h</div>
        </div>
      </div>
      <div className="text-[10px] text-muted-foreground/60 mt-2 text-center">{t('poweredBy')}</div>
    </div>
  );
}
