import { Router, type IRouter } from "express";

const router: IRouter = Router();

const OW_CITY: Record<string, string> = {
  dubai: "Dubai,AE",
  maldives: "Male,MV",
  tokyo: "Tokyo,JP",
  bali: "Denpasar,ID",
  paris: "Paris,FR",
  rome: "Rome,IT",
  istanbul: "Istanbul,TR",
  london: "London,GB",
  "new-york": "New York,US",
  cairo: "Cairo,EG",
  singapore: "Singapore,SG",
  bangkok: "Bangkok,TH",
  "kuala-lumpur": "Kuala Lumpur,MY",
  riyadh: "Riyadh,SA",
  jeddah: "Jeddah,SA",
  abudhabi: "Abu Dhabi,AE",
};

interface CacheEntry {
  data: WeatherPayload;
  expiresAt: number;
}

interface WeatherPayload {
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

interface OWApiResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: { speed: number };
  weather: Array<{ id: number; description: string; icon: string }>;
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
}

const cache = new Map<string, CacheEntry>();
const TTL_MS = 60 * 60 * 1000; // 1 hour

router.get("/weather/:slug", async (req, res) => {
  const { slug } = req.params;
  const apiKey = process.env["OPENWEATHER_API_KEY"];

  if (!apiKey) {
    res.status(503).json({ error: "Weather API not configured" });
    return;
  }

  const city = OW_CITY[slug];
  if (!city) {
    res.status(404).json({ error: "Unknown destination" });
    return;
  }

  const cached = cache.get(slug);
  if (cached && cached.expiresAt > Date.now()) {
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.setHeader("X-Weather-Cache", "HIT");
    res.json(cached.data);
    return;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    const owRes = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!owRes.ok) {
      const errText = await owRes.text();
      req.log.error({ slug, status: owRes.status, body: errText }, "OpenWeather API error");
      res.status(502).json({ error: "Weather service unavailable" });
      return;
    }

    const raw = (await owRes.json()) as OWApiResponse;
    const now = Math.floor(Date.now() / 1000);
    const isDay = now >= raw.sys.sunrise && now <= raw.sys.sunset;
    const tempC = Math.round(raw.main.temp);
    const feelsLikeC = Math.round(raw.main.feels_like);

    const data: WeatherPayload = {
      tempC,
      tempF: Math.round((tempC * 9) / 5 + 32),
      feelsLikeC,
      feelsLikeF: Math.round((feelsLikeC * 9) / 5 + 32),
      humidity: raw.main.humidity,
      windKmph: Math.round(raw.wind.speed * 3.6),
      condition: raw.weather[0]?.description ?? "",
      conditionId: raw.weather[0]?.id ?? 800,
      icon: raw.weather[0]?.icon ?? "01d",
      iconUrl: `https://openweathermap.org/img/wn/${raw.weather[0]?.icon ?? "01d"}@2x.png`,
      cityName: raw.name,
      countryCode: raw.sys.country,
      sunrise: raw.sys.sunrise,
      sunset: raw.sys.sunset,
      isDay,
    };

    cache.set(slug, { data, expiresAt: Date.now() + TTL_MS });

    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.setHeader("X-Weather-Cache", "MISS");
    res.json(data);
  } catch (err) {
    req.log.error({ err, slug }, "Weather fetch failed");
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});

export default router;
