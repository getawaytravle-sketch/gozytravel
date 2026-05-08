import { Router, type IRouter } from "express";
import {
  SearchHotelsQueryParams,
  GetHotelParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_HOTELS = [
  {
    id: "ht-001",
    name: "Burj Al Arab Jumeirah",
    slug: "burj-al-arab-jumeirah",
    location: "Jumeirah Beach Road, Dubai",
    city: "Dubai",
    country: "UAE",
    stars: 5,
    rating: 4.9,
    reviewCount: 3240,
    price: 1200,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Room Service", "Concierge", "Valet Parking"],
    description: "An iconic sail-shaped hotel standing on its own island, offering unparalleled luxury and world-class hospitality.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-002",
    name: "The Ritz Paris",
    slug: "the-ritz-paris",
    location: "15 Place Vendôme, Paris",
    city: "Paris",
    country: "France",
    stars: 5,
    rating: 4.8,
    reviewCount: 2180,
    price: 950,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Butler Service", "Concierge"],
    description: "A legendary palace hotel at Place Vendôme, offering timeless elegance in the heart of Paris.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-003",
    name: "Marina Bay Sands",
    slug: "marina-bay-sands",
    location: "10 Bayfront Avenue, Singapore",
    city: "Singapore",
    country: "Singapore",
    stars: 5,
    rating: 4.7,
    reviewCount: 5620,
    price: 650,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80",
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80",
    ],
    amenities: ["Infinity Pool", "Casino", "Shopping Mall", "Spa", "Restaurant", "Bar", "Gym", "WiFi"],
    description: "Iconic SkyPark with the world's largest rooftop infinity pool, offering breathtaking views of the city skyline.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-004",
    name: "Park Hyatt Tokyo",
    slug: "park-hyatt-tokyo",
    location: "3-7-1-2 Nishi Shinjuku, Tokyo",
    city: "Tokyo",
    country: "Japan",
    stars: 5,
    rating: 4.8,
    reviewCount: 1890,
    price: 580,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
      "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Concierge", "Library"],
    description: "Occupying floors 41–52 of the Shinjuku Park Tower, offering panoramic views of Mount Fuji and the Tokyo skyline.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-005",
    name: "Four Seasons Resort Bali",
    slug: "four-seasons-resort-bali",
    location: "Jimbaran Bay, Bali",
    city: "Bali",
    country: "Indonesia",
    stars: 5,
    rating: 4.9,
    reviewCount: 4120,
    price: 480,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
    ],
    amenities: ["Private Pool", "Spa", "Beach Access", "Restaurant", "Bar", "Yoga", "WiFi", "Butler Service"],
    description: "A breathtaking tropical retreat with private villas, stunning ocean views, and authentic Balinese culture.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-006",
    name: "The Savoy London",
    slug: "the-savoy-london",
    location: "The Strand, London",
    city: "London",
    country: "UK",
    stars: 5,
    rating: 4.7,
    reviewCount: 2950,
    price: 780,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80",
      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Concierge", "Theater View"],
    description: "London's most iconic luxury hotel, blending Edwardian and Art Deco elegance in the heart of the city.",
    trending: false,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-007",
    name: "Aman Tokyo",
    slug: "aman-tokyo",
    location: "The Otemachi Tower, Tokyo",
    city: "Tokyo",
    country: "Japan",
    stars: 5,
    rating: 4.9,
    reviewCount: 1240,
    price: 1100,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1543726969-a1da85a6d334?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1543726969-a1da85a6d334?w=800&q=80",
      "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=800&q=80",
    ],
    amenities: ["Indoor Pool", "Onsen", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Meditation Room"],
    description: "A serene urban sanctuary high above Tokyo, combining Japanese design philosophy with world-class Aman hospitality.",
    trending: false,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-008",
    name: "Atlantis The Palm",
    slug: "atlantis-the-palm",
    location: "Palm Jumeirah, Dubai",
    city: "Dubai",
    country: "UAE",
    stars: 5,
    rating: 4.6,
    reviewCount: 8750,
    price: 420,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80",
    ],
    amenities: ["Waterpark", "Private Beach", "Pool", "Aquarium", "Casino", "Spa", "Multiple Restaurants", "WiFi"],
    description: "A legendary resort on Palm Jumeirah offering world-class entertainment, an aquapark, and pristine private beach.",
    trending: true,
    travelpayoutsUrl: null,
  },
];

router.get("/hotels/trending", async (_req, res): Promise<void> => {
  const trending = MOCK_HOTELS.filter((h) => h.trending);
  res.json(trending);
});

router.get("/hotels/search", async (req, res): Promise<void> => {
  const parsed = SearchHotelsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { destination, maxPrice, minStars, amenities } = parsed.data;
  let results = [...MOCK_HOTELS];

  if (destination) {
    results = results.filter(
      (h) =>
        h.city.toLowerCase().includes(destination.toLowerCase()) ||
        h.country.toLowerCase().includes(destination.toLowerCase()) ||
        h.location.toLowerCase().includes(destination.toLowerCase())
    );
  }
  if (maxPrice != null) {
    results = results.filter((h) => h.price <= maxPrice);
  }
  if (minStars != null) {
    results = results.filter((h) => h.stars >= minStars);
  }
  if (amenities) {
    const amenityList = amenities.split(",").map((a) => a.trim().toLowerCase());
    results = results.filter((h) =>
      amenityList.every((a) =>
        h.amenities.some((ha) => ha.toLowerCase().includes(a))
      )
    );
  }

  res.json(results);
});

router.get("/hotels/:id", async (req, res): Promise<void> => {
  const params = GetHotelParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const hotel = MOCK_HOTELS.find(
    (h) => h.id === params.data.id || h.slug === params.data.id
  );
  if (!hotel) {
    res.status(404).json({ error: "Hotel not found" });
    return;
  }

  res.json(hotel);
});

export default router;
