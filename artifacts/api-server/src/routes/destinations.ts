import { Router, type IRouter } from "express";
import { GetDestinationParams } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_DESTINATIONS = [
  {
    id: "dest-001",
    name: "Dubai",
    slug: "dubai",
    country: "UAE",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
    description: "A dazzling city of superlatives — from the world's tallest tower to pristine desert safaris, Dubai blends futuristic ambition with rich Arabian heritage.",
    flightPrice: 299,
    currency: "USD",
    popular: true,
    highlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Mall", "Desert Safari", "Old Dubai Souks"],
    bestTimeToVisit: "November to April",
    climate: "Desert, hot and sunny",
  },
  {
    id: "dest-002",
    name: "Paris",
    slug: "paris",
    country: "France",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
    description: "The City of Light enchants with the Eiffel Tower, world-class cuisine, haute couture fashion, and world-renowned art museums along the Seine.",
    flightPrice: 380,
    currency: "USD",
    popular: true,
    highlights: ["Eiffel Tower", "Louvre Museum", "Notre-Dame Cathedral", "Montmartre", "Versailles"],
    bestTimeToVisit: "April to June, September to November",
    climate: "Temperate oceanic, mild",
  },
  {
    id: "dest-003",
    name: "Tokyo",
    slug: "tokyo",
    country: "Japan",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    description: "A mesmerizing fusion of ultra-modern and traditional, Tokyo offers world-class cuisine, anime culture, serene temples, and cutting-edge technology.",
    flightPrice: 520,
    currency: "USD",
    popular: true,
    highlights: ["Shibuya Crossing", "Mount Fuji", "Senso-ji Temple", "Tsukiji Market", "Akihabara"],
    bestTimeToVisit: "March to May (cherry blossom), September to November",
    climate: "Humid subtropical, four distinct seasons",
  },
  {
    id: "dest-004",
    name: "Bali",
    slug: "bali",
    country: "Indonesia",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    description: "The Island of the Gods captivates with lush terraced rice paddies, ornate Hindu temples, world-class surf breaks, and a deeply spiritual culture.",
    flightPrice: 420,
    currency: "USD",
    popular: true,
    highlights: ["Uluwatu Temple", "Tegallalang Rice Terraces", "Seminyak Beach", "Ubud Monkey Forest", "Mount Batur"],
    bestTimeToVisit: "April to October (dry season)",
    climate: "Tropical, warm and humid year-round",
  },
  {
    id: "dest-005",
    name: "London",
    slug: "london",
    country: "UK",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80",
    description: "A global metropolis where royal history meets cutting-edge culture — explore iconic landmarks, world-class museums, vibrant markets, and a legendary theatre scene.",
    flightPrice: 350,
    currency: "USD",
    popular: true,
    highlights: ["Big Ben", "Tower of London", "Buckingham Palace", "British Museum", "Camden Market"],
    bestTimeToVisit: "June to August",
    climate: "Temperate oceanic, mild and rainy",
  },
  {
    id: "dest-006",
    name: "New York",
    slug: "new-york",
    country: "USA",
    continent: "North America",
    image: "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?w=800&q=80",
    description: "The city that never sleeps pulses with energy across its five boroughs — from the neon-lit streets of Times Square to the serene paths of Central Park.",
    flightPrice: 450,
    currency: "USD",
    popular: true,
    highlights: ["Central Park", "Statue of Liberty", "Times Square", "Brooklyn Bridge", "Metropolitan Museum"],
    bestTimeToVisit: "April to June, September to November",
    climate: "Humid subtropical, four distinct seasons",
  },
  {
    id: "dest-007",
    name: "Singapore",
    slug: "singapore",
    country: "Singapore",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80",
    description: "A gleaming cosmopolitan city-state where futuristic architecture meets lush gardens, diverse culinary traditions, and seamless world-class infrastructure.",
    flightPrice: 390,
    currency: "USD",
    popular: true,
    highlights: ["Gardens by the Bay", "Marina Bay Sands", "Sentosa Island", "Chinatown", "Orchard Road"],
    bestTimeToVisit: "February to April",
    climate: "Tropical rainforest, hot and humid",
  },
  {
    id: "dest-008",
    name: "Santorini",
    slug: "santorini",
    country: "Greece",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80",
    description: "The jewel of the Aegean, Santorini's iconic blue-domed churches, volcanic caldera views, and legendary sunsets over the whitewashed clifftop villages are unforgettable.",
    flightPrice: 310,
    currency: "USD",
    popular: true,
    highlights: ["Oia Sunset", "Caldera Views", "Red Beach", "Akrotiri Ruins", "Fira Town"],
    bestTimeToVisit: "April to October",
    climate: "Mediterranean, hot dry summers",
  },
];

router.get("/destinations/popular", async (_req, res): Promise<void> => {
  const popular = MOCK_DESTINATIONS.filter((d) => d.popular);
  res.json(popular);
});

router.get("/destinations/:slug", async (req, res): Promise<void> => {
  const params = GetDestinationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const destination = MOCK_DESTINATIONS.find(
    (d) => d.slug === params.data.slug || d.id === params.data.slug
  );
  if (!destination) {
    res.status(404).json({ error: "Destination not found" });
    return;
  }

  res.json(destination);
});

export default router;
