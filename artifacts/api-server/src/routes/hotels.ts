import { Router, type IRouter } from "express";
import {
  SearchHotelsQueryParams,
  GetHotelParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_HOTELS = [
  {
    id: "ht-001",
    name: "برج العرب جميرا",
    slug: "burj-al-arab-jumeirah",
    location: "طريق الجميرا البحري، دبي",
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
    description: "الفندق الأيقوني على شكل شراع يقف على جزيرته الخاصة، يقدم أعلى مستويات الفخامة والضيافة العالمية.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-002",
    name: "فندق الريتز كارلتون الرياض",
    slug: "ritz-carlton-riyadh",
    location: "حي العليا، الرياض",
    city: "Riyadh",
    country: "Saudi Arabia",
    stars: 5,
    rating: 4.8,
    reviewCount: 2100,
    price: 520,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Butler Service", "Concierge", "Business Center"],
    description: "قصر الفخامة في قلب العاصمة الرياض، يجمع بين الأناقة الكلاسيكية والتصميم العربي الأصيل مع أرقى الخدمات.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-003",
    name: "أتلانتيس ذا بالم",
    slug: "atlantis-the-palm",
    location: "نخلة جميرا، دبي",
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
    description: "منتجع أسطوري على نخلة جميرا يقدم ترفيهاً استثنائياً وبارك مائي وشاطئ خاص رملي ناصع.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-004",
    name: "فندق أنانتارا أبوظبي",
    slug: "anantara-abudhabi",
    location: "جزيرة القرم، أبوظبي",
    city: "Abu Dhabi",
    country: "UAE",
    stars: 5,
    rating: 4.7,
    reviewCount: 1560,
    price: 380,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    ],
    amenities: ["Private Beach", "Infinity Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Water Sports"],
    description: "ملاذ هادئ بإطلالات خلابة على البحر في قلب أبوظبي، يقدم تجربة إقامة استوائية فاخرة.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-005",
    name: "منتجع سونيفا جوني المالديف",
    slug: "soneva-jani-maldives",
    location: "نولهيفارو فالافارو، المالديف",
    city: "Maldives",
    country: "Maldives",
    stars: 5,
    rating: 4.9,
    reviewCount: 980,
    price: 1800,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80",
      "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80",
    ],
    amenities: ["Private Pool", "Private Beach", "Overwater Villa", "Spa", "Diving", "Restaurant", "Bar", "WiFi"],
    description: "فيلات عائمة فوق المياه الفيروزية الصافية مع مسبح خاص وشريحة في المحيط — تجربة لا تُنسى في جنة المالديف.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-006",
    name: "فندق كمبينسكي إسطنبول",
    slug: "kempinski-istanbul",
    location: "شارع الاستقلال، إسطنبول",
    city: "Istanbul",
    country: "Turkey",
    stars: 5,
    rating: 4.7,
    reviewCount: 2340,
    price: 320,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80",
      "https://images.unsplash.com/photo-1543726969-a1da85a6d334?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Bosphorus View", "Concierge"],
    description: "فندق راقٍ بإطلالات رائعة على مضيق البوسفور والمساجد التاريخية في قلب إسطنبول.",
    trending: true,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-007",
    name: "فندق ساڤوي لندن",
    slug: "the-savoy-london",
    location: "ذا ستراند، لندن",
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
    description: "أشهر فنادق لندن التاريخية، يجمع بين الأناقة الإدواردية وفن الديكو في قلب العاصمة البريطانية.",
    trending: false,
    travelpayoutsUrl: null,
  },
  {
    id: "ht-008",
    name: "فندق هيلتون جدة",
    slug: "hilton-jeddah",
    location: "كورنيش جدة، جدة",
    city: "Jeddah",
    country: "Saudi Arabia",
    stars: 5,
    rating: 4.5,
    reviewCount: 3120,
    price: 280,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&q=80",
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80",
    ],
    amenities: ["Pool", "Spa", "Restaurant", "Bar", "Gym", "WiFi", "Sea View", "Beach Access", "Concierge"],
    description: "فندق راقٍ على كورنيش جدة الشهير مع إطلالات بحرية خلابة وخدمة عالمية المستوى قريباً من المعالم التاريخية.",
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
        h.location.toLowerCase().includes(destination.toLowerCase()) ||
        h.name.includes(destination)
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
