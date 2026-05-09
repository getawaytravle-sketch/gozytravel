'use client';

import { useQuery } from '@tanstack/react-query';

export interface WeatherData {
  tempC: number;
  tempF: number;
  humidity: number;
  windKmph: number;
  condition: string;
  emoji: string;
  feelsLikeC: number;
}

const WTTR_CITY: Record<string, string> = {
  dubai: 'Dubai',
  maldives: 'Male',
  tokyo: 'Tokyo',
  bali: 'Denpasar',
  paris: 'Paris',
  rome: 'Rome',
  istanbul: 'Istanbul',
  london: 'London',
  'new-york': 'New+York',
  cairo: 'Cairo',
  singapore: 'Singapore',
  bangkok: 'Bangkok',
  'kuala-lumpur': 'Kuala+Lumpur',
  riyadh: 'Riyadh',
  jeddah: 'Jeddah',
  abudhabi: 'Abu+Dhabi',
};

function weatherEmoji(code: number): string {
  if (code === 113) return '☀️';
  if (code === 116) return '⛅';
  if (code === 119 || code === 122) return '☁️';
  if ([143, 248, 260].includes(code)) return '🌫️';
  if ([200, 386, 389, 392, 395].includes(code)) return '⛈️';
  if ([179, 227, 230, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377].includes(code)) return '❄️';
  if ([176, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 311, 314, 317, 320, 353, 356, 359, 362, 365].includes(code)) return '🌧️';
  return '🌤️';
}

async function fetchWeather(slug: string): Promise<WeatherData> {
  const city = WTTR_CITY[slug] ?? encodeURIComponent(slug);
  const res = await fetch(`https://wttr.in/${city}?format=j1`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error('Weather fetch failed');
  const json = await res.json() as {
    current_condition: Array<{
      temp_C: string;
      temp_F: string;
      humidity: string;
      windspeedKmph: string;
      weatherCode: string;
      weatherDesc: Array<{ value: string }>;
      FeelsLikeC: string;
    }>;
  };
  const c = json.current_condition[0];
  if (!c) throw new Error('No weather data');
  return {
    tempC: parseInt(c.temp_C),
    tempF: parseInt(c.temp_F),
    humidity: parseInt(c.humidity),
    windKmph: parseInt(c.windspeedKmph),
    condition: c.weatherDesc[0]?.value ?? '',
    emoji: weatherEmoji(parseInt(c.weatherCode)),
    feelsLikeC: parseInt(c.FeelsLikeC),
  };
}

export function useWeather(slug: string) {
  return useQuery<WeatherData>({
    queryKey: ['weather', slug],
    queryFn: () => fetchWeather(slug),
    staleTime: 1000 * 60 * 30, // cache 30 min
    retry: 1,
    enabled: !!slug && !!WTTR_CITY[slug],
  });
}
