'use client';

import { useWeather } from '@/hooks/useWeather';
import { useTranslations, useLocale } from 'next-intl';
import { Droplets, Wind, Thermometer } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function capitalise(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function WeatherWidget({ slug }: { slug: string }) {
  const t = useTranslations('weather');
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { data, isLoading, error } = useWeather(slug);

  if (isLoading) {
    return (
      <div className="mt-4 pt-4 border-t space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-28 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
        <div className="rounded-2xl overflow-hidden">
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) return null;

  const bgGradient = data.isDay
    ? 'from-sky-500 via-blue-500 to-indigo-600'
    : 'from-indigo-900 via-slate-800 to-slate-900';

  return (
    <div className="mt-4 pt-4 border-t">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <Thermometer className="w-4 h-4 text-primary shrink-0" />
          {t('title')}
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {t('live')}
        </span>
      </div>

      {/* Main glassmorphism card */}
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${bgGradient} p-4 mb-3 shadow-lg`}>
        {/* Subtle glass overlay */}
        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />

        <div className={`relative flex items-start ${isRTL ? 'flex-row-reverse' : ''} gap-2`}>
          {/* Weather icon from OpenWeather */}
          <img
            src={data.iconUrl}
            alt={data.condition}
            width={64}
            height={64}
            className="w-16 h-16 shrink-0 drop-shadow-lg -mt-1 -ms-2"
          />

          <div className="flex-1 min-w-0">
            {/* Temperature */}
            <div className="flex items-baseline gap-1.5 flex-wrap" dir="ltr">
              <span className="text-4xl font-bold text-white tracking-tight leading-none">
                {data.tempC}°C
              </span>
              <span className="text-white/60 text-base font-medium">
                / {data.tempF}°F
              </span>
            </div>
            {/* Condition */}
            <p className="text-white/90 text-sm font-medium mt-1 capitalize">
              {capitalise(data.condition)}
            </p>
            {/* City */}
            <p className="text-white/55 text-xs mt-0.5">
              {data.cityName}, {data.countryCode}
            </p>
          </div>
        </div>
      </div>

      {/* Stats grid — 3 tiles */}
      <div className="grid grid-cols-3 gap-2">
        {/* Feels Like */}
        <div className="bg-muted/60 hover:bg-muted/80 transition-colors rounded-xl px-2 py-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground mb-1">
            <Thermometer className="w-2.5 h-2.5" />
            {t('feelsLike')}
          </div>
          <div className="font-bold text-sm" dir="ltr">{data.feelsLikeC}°C</div>
        </div>

        {/* Humidity */}
        <div className="bg-muted/60 hover:bg-muted/80 transition-colors rounded-xl px-2 py-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground mb-1">
            <Droplets className="w-2.5 h-2.5" />
            {t('humidity')}
          </div>
          <div className="font-bold text-sm">{data.humidity}%</div>
        </div>

        {/* Wind */}
        <div className="bg-muted/60 hover:bg-muted/80 transition-colors rounded-xl px-2 py-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground mb-1">
            <Wind className="w-2.5 h-2.5" />
            {t('wind')}
          </div>
          <div className="font-bold text-sm" dir="ltr">{data.windKmph}<span className="text-[9px] font-normal text-muted-foreground"> km/h</span></div>
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground/50 mt-2 text-center">
        {t('poweredBy')}
      </p>
    </div>
  );
}
