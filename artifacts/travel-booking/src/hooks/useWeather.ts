'use client';

import { useQuery } from '@tanstack/react-query';

export interface WeatherData {
  tempC: number;
  tempF: number;
  feelsLikeC: number;
  feelsLikeF: number;
  humidity: number;
  windKmph: number;
  condition: string;
  conditionId: number;
  icon: string;
  iconUrl: string;
  cityName: string;
  countryCode: string;
  sunrise: number;
  sunset: number;
  isDay: boolean;
}

async function fetchWeather(slug: string): Promise<WeatherData> {
  const res = await fetch(`/api/weather/${slug}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' })) as { error?: string };
    throw new Error(err.error ?? `Weather fetch failed: ${res.status}`);
  }
  return res.json() as Promise<WeatherData>;
}

const SUPPORTED_SLUGS = new Set([
  'dubai', 'maldives', 'tokyo', 'bali', 'paris', 'rome',
  'istanbul', 'london', 'new-york', 'cairo', 'singapore',
  'bangkok', 'kuala-lumpur', 'riyadh', 'jeddah', 'abudhabi',
]);

export function useWeather(slug: string) {
  return useQuery<WeatherData>({
    queryKey: ['weather-ow', slug],
    queryFn: () => fetchWeather(slug),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 90,
    retry: 1,
    enabled: !!slug && SUPPORTED_SLUGS.has(slug),
  });
}
