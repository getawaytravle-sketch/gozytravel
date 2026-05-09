import { Router, type IRouter } from "express";
import { GetDestinationParams } from "@workspace/api-zod";

const router: IRouter = Router();

interface LocalizedFields {
  name: string;
  country: string;
  description: string;
  highlights: string[];
  bestTimeToVisit: string;
  climate: string;
}

interface BilingualDestination {
  id: string;
  slug: string;
  continent: string;
  image: string;
  flightPrice: number;
  currency: string;
  popular: boolean;
  ar: LocalizedFields;
  en: LocalizedFields;
}

const MOCK_DESTINATIONS: BilingualDestination[] = [
  {
    id: "dest-001", slug: "riyadh", continent: "Asia",
    image: "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?w=800&q=80",
    flightPrice: 199, currency: "USD", popular: true,
    ar: {
      name: "الرياض", country: "المملكة العربية السعودية",
      description: "عاصمة المملكة العربية السعودية تجمع بين التراث الأصيل والتطور العمراني المذهل — برج المملكة وحديقة الحيوان وأسواق التراث وأرقى المطاعم العالمية.",
      highlights: ["برج المملكة", "حديقة الحيوان", "العليا ومركز الترفيه", "الدرعية التراثية", "أسواق الذهب"],
      bestTimeToVisit: "أكتوبر حتى مارس", climate: "صحراوي جاف، شتاء معتدل",
    },
    en: {
      name: "Riyadh", country: "Saudi Arabia",
      description: "Saudi Arabia's capital blends authentic heritage with stunning urban development — Kingdom Tower, the zoo, heritage markets, and world-class restaurants.",
      highlights: ["Kingdom Tower", "Riyadh Zoo", "Al-Olaya Entertainment District", "Diriyah Heritage", "Gold Markets"],
      bestTimeToVisit: "October to March", climate: "Arid desert, mild winters",
    },
  },
  {
    id: "dest-002", slug: "dubai", continent: "Asia",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
    flightPrice: 299, currency: "USD", popular: true,
    ar: {
      name: "دبي", country: "الإمارات العربية المتحدة",
      description: "مدينة الأحلام الحديثة — من أطول برج في العالم إلى سفاري الصحراء، تجمع دبي بين الطموح المستقبلي والتراث العربي الأصيل.",
      highlights: ["برج خليفة", "نخلة جميرا", "دبي مول", "سفاري الصحراء", "دبي القديمة والأسواق"],
      bestTimeToVisit: "نوفمبر حتى أبريل", climate: "صحراوي، حار ومشمس",
    },
    en: {
      name: "Dubai", country: "United Arab Emirates",
      description: "The city of dreams — from the world's tallest tower to desert safari, Dubai combines futuristic ambition with authentic Arab heritage.",
      highlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Mall", "Desert Safari", "Old Dubai & Souks"],
      bestTimeToVisit: "November to April", climate: "Desert, hot and sunny",
    },
  },
  {
    id: "dest-003", slug: "istanbul", continent: "Europe",
    image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80",
    flightPrice: 280, currency: "USD", popular: true,
    ar: {
      name: "إسطنبول", country: "تركيا",
      description: "مدينة تجمع بين قارتين — إسطنبول بتاريخها العريق ومساجدها الشامخة وأسواقها الملونة وطعامها اللذيذ وجهة لا تُنسى لكل عربي.",
      highlights: ["آيا صوفيا", "السوق الكبير", "قصر توبقابي", "البوسفور", "منطقة السلطان أحمد"],
      bestTimeToVisit: "أبريل حتى أكتوبر", climate: "معتدل، أربعة فصول",
    },
    en: {
      name: "Istanbul", country: "Turkey",
      description: "A city spanning two continents — Istanbul with its rich history, soaring mosques, colorful bazaars, and delicious food is an unforgettable destination.",
      highlights: ["Hagia Sophia", "Grand Bazaar", "Topkapi Palace", "Bosphorus", "Sultanahmet District"],
      bestTimeToVisit: "April to October", climate: "Temperate, four seasons",
    },
  },
  {
    id: "dest-004", slug: "london", continent: "Europe",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80",
    flightPrice: 350, currency: "USD", popular: true,
    ar: {
      name: "لندن", country: "المملكة المتحدة",
      description: "عاصمة عالمية تجمع بين التاريخ الملكي والثقافة المعاصرة — استكشف المعالم الأيقونية والمتاحف العالمية والمطبخ الدولي المتنوع.",
      highlights: ["بيغ بن", "برج لندن", "قصر باكنغهام", "المتحف البريطاني", "أكسفورد ستريت"],
      bestTimeToVisit: "يونيو حتى أغسطس", climate: "معتدل محيطي، ممطر",
    },
    en: {
      name: "London", country: "United Kingdom",
      description: "A global capital merging royal history with contemporary culture — explore iconic landmarks, world-class museums, and diverse international cuisine.",
      highlights: ["Big Ben", "Tower of London", "Buckingham Palace", "British Museum", "Oxford Street"],
      bestTimeToVisit: "June to August", climate: "Oceanic temperate, rainy",
    },
  },
  {
    id: "dest-005", slug: "maldives", continent: "Asia",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80",
    flightPrice: 650, currency: "USD", popular: true,
    ar: {
      name: "جزر المالديف", country: "جزر المالديف",
      description: "جنة المحيط الهندي — منازل عائمة فوق المياه الفيروزية الصافية، شعاب مرجانية رائعة، وهدوء لا مثيل له. الوجهة المثالية لشهر العسل.",
      highlights: ["المنازل العائمة فوق الماء", "الغوص وركوب الأمواج", "الشعاب المرجانية", "الغروب الخلاب", "العزلة التامة"],
      bestTimeToVisit: "نوفمبر حتى أبريل", climate: "استوائي، دافئ ومشمس",
    },
    en: {
      name: "Maldives", country: "Maldives",
      description: "Indian Ocean paradise — overwater bungalows above crystal-clear turquoise waters, stunning coral reefs, and unparalleled tranquility. The perfect honeymoon destination.",
      highlights: ["Overwater Bungalows", "Snorkeling & Surfing", "Coral Reefs", "Spectacular Sunsets", "Complete Seclusion"],
      bestTimeToVisit: "November to April", climate: "Tropical, warm and sunny",
    },
  },
  {
    id: "dest-006", slug: "jeddah", continent: "Asia",
    image: "https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&q=80",
    flightPrice: 149, currency: "USD", popular: true,
    ar: {
      name: "جدة", country: "المملكة العربية السعودية",
      description: "بوابة الحرمين الشريفين وعروس البحر الأحمر — تاريخ عريق في البلد القديم وكورنيش بحري رائع وتجارة تقليدية وحداثة متجانسة.",
      highlights: ["البلد القديم (يونسكو)", "كورنيش جدة", "نافورة الملك فهد", "سوق الجوهرة", "المول وترفيه"],
      bestTimeToVisit: "أكتوبر حتى فبراير", climate: "ساحلي رطب، دافئ طوال العام",
    },
    en: {
      name: "Jeddah", country: "Saudi Arabia",
      description: "Gateway to the Two Holy Mosques and Pearl of the Red Sea — rich history in Al-Balad, a stunning seafront corniche, traditional trade, and harmonious modernity.",
      highlights: ["Al-Balad (UNESCO)", "Jeddah Corniche", "King Fahd Fountain", "Al-Jowhara Market", "Mall & Entertainment"],
      bestTimeToVisit: "October to February", climate: "Coastal humid, warm year-round",
    },
  },
  {
    id: "dest-007", slug: "paris", continent: "Europe",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
    flightPrice: 380, currency: "USD", popular: true,
    ar: {
      name: "باريس", country: "فرنسا",
      description: "مدينة النور تسحر الزوار ببرج إيفل والمطبخ العالمي والأزياء الراقية والمتاحف الأسطورية على ضفاف نهر السين.",
      highlights: ["برج إيفل", "متحف اللوفر", "كاتدرائية نوتردام", "مونمارتر", "قصر فرساي"],
      bestTimeToVisit: "أبريل حتى يونيو، سبتمبر حتى نوفمبر", climate: "معتدل، ربيع جميل",
    },
    en: {
      name: "Paris", country: "France",
      description: "The City of Light captivates visitors with the Eiffel Tower, world-class cuisine, haute couture, and legendary museums along the banks of the Seine.",
      highlights: ["Eiffel Tower", "Louvre Museum", "Notre-Dame Cathedral", "Montmartre", "Palace of Versailles"],
      bestTimeToVisit: "April to June, September to November", climate: "Temperate, beautiful spring",
    },
  },
  {
    id: "dest-008", slug: "abudhabi", continent: "Asia",
    image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80",
    flightPrice: 249, currency: "USD", popular: true,
    ar: {
      name: "أبوظبي", country: "الإمارات العربية المتحدة",
      description: "عاصمة الإمارات تبهر بجامع الشيخ زايد الكبير وسباق الفورمولا 1 وجزيرة السعديات الثقافية وأرقى الفنادق العالمية.",
      highlights: ["جامع الشيخ زايد", "حلبة الفورمولا 1", "جزيرة السعديات", "برج قصر الإمارات", "سوق الوطنية"],
      bestTimeToVisit: "نوفمبر حتى مارس", climate: "صحراوي، شتاء معتدل",
    },
    en: {
      name: "Abu Dhabi", country: "United Arab Emirates",
      description: "The UAE's capital dazzles with Sheikh Zayed Grand Mosque, Formula 1, the cultural Saadiyat Island, and the finest international hotels.",
      highlights: ["Sheikh Zayed Grand Mosque", "Formula 1 Circuit", "Saadiyat Island", "Emirates Palace", "Al Wahda Mall"],
      bestTimeToVisit: "November to March", climate: "Desert climate, mild winters",
    },
  },
  {
    id: "dest-009", slug: "cairo", continent: "Africa",
    image: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?w=800&q=80",
    flightPrice: 220, currency: "USD", popular: true,
    ar: {
      name: "القاهرة", country: "مصر",
      description: "أم الدنيا وعاصمة الحضارات — الأهرامات الخالدة وأبو الهول الشهير والمتحف المصري وخان الخليلي التاريخي، مدينة تأسر قلبك للأبد.",
      highlights: ["أهرامات الجيزة وأبو الهول", "المتحف المصري", "خان الخليلي", "قلعة صلاح الدين", "النيل والمراكب"],
      bestTimeToVisit: "أكتوبر حتى أبريل", climate: "صحراوي، شتاء معتدل وجميل",
    },
    en: {
      name: "Cairo", country: "Egypt",
      description: "The Mother of the World — the eternal pyramids, the Great Sphinx, the Egyptian Museum, and the historic Khan el-Khalili bazaar. A city that captures your heart forever.",
      highlights: ["Giza Pyramids & Sphinx", "Egyptian Museum", "Khan el-Khalili", "Saladin Citadel", "Nile Cruises"],
      bestTimeToVisit: "October to April", climate: "Desert climate, mild and beautiful winters",
    },
  },
  {
    id: "dest-010", slug: "tokyo", continent: "Asia",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    flightPrice: 580, currency: "USD", popular: true,
    ar: {
      name: "طوكيو", country: "اليابان",
      description: "عاصمة المستقبل — مزيج ساحر بين التقنية الأكثر تطوراً والتراث العريق، من معابد أساكوسا إلى ناطحات شينجوكو وزهر الكرز الرائع.",
      highlights: ["برج طوكيو وسكاي تري", "حي شيبويا وشينجوكو", "معبد أساكوسا", "أكيهابارا", "جبل فوجي"],
      bestTimeToVisit: "مارس حتى مايو، سبتمبر حتى نوفمبر", climate: "معتدل، ربيع بديع وخريف ملون",
    },
    en: {
      name: "Tokyo", country: "Japan",
      description: "The capital of the future — a captivating mix of advanced technology and ancient heritage, from Asakusa temples to Shinjuku skyscrapers and stunning cherry blossoms.",
      highlights: ["Tokyo Tower & Skytree", "Shibuya & Shinjuku", "Asakusa Temple", "Akihabara", "Mount Fuji"],
      bestTimeToVisit: "March to May, September to November", climate: "Temperate, beautiful spring and colorful autumn",
    },
  },
  {
    id: "dest-011", slug: "new-york", continent: "North America",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80",
    flightPrice: 450, currency: "USD", popular: true,
    ar: {
      name: "نيويورك", country: "الولايات المتحدة",
      description: "المدينة التي لا تنام أبداً — ناطحات السحاب الأيقونية، برودواي، سنترال بارك، وأفضل المطاعم والمتاحف في العالم في مدينة واحدة.",
      highlights: ["تمثال الحرية", "سنترال بارك", "برودواي", "مانهاتن وتايمز سكوير", "متحف المتروبوليتان"],
      bestTimeToVisit: "أبريل حتى يونيو، سبتمبر حتى نوفمبر", climate: "معتدل قاري، أربعة فصول واضحة",
    },
    en: {
      name: "New York", country: "United States",
      description: "The city that never sleeps — iconic skyscrapers, Broadway, Central Park, and the world's best restaurants and museums all in one extraordinary city.",
      highlights: ["Statue of Liberty", "Central Park", "Broadway", "Manhattan & Times Square", "Metropolitan Museum"],
      bestTimeToVisit: "April to June, September to November", climate: "Continental temperate, four distinct seasons",
    },
  },
  {
    id: "dest-012", slug: "bali", continent: "Asia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    flightPrice: 520, currency: "USD", popular: true,
    ar: {
      name: "بالي", country: "إندونيسيا",
      description: "جزيرة الآلهة — طبيعة استوائية خلابة تتنفس بمعابد عريقة وحقول أرز خضراء وشواطئ فاخرة وشعاب مرجانية رائعة. الوجهة الأكثر سحراً.",
      highlights: ["معبد تاناه لوت", "أوبود وحقول الأرز", "شاطئ سيمينياك", "كليف أولوواتو", "الغوص وركوب الأمواج"],
      bestTimeToVisit: "أبريل حتى أكتوبر", climate: "استوائي، موسم جاف ممتاز من أبريل إلى سبتمبر",
    },
    en: {
      name: "Bali", country: "Indonesia",
      description: "Island of the Gods — breathtaking tropical nature of ancient temples, green rice fields, luxury beaches, and stunning coral reefs. The most enchanting destination.",
      highlights: ["Tanah Lot Temple", "Ubud & Rice Fields", "Seminyak Beach", "Uluwatu Cliffs", "Snorkeling & Surfing"],
      bestTimeToVisit: "April to October", climate: "Tropical, excellent dry season April–September",
    },
  },
  {
    id: "dest-013", slug: "rome", continent: "Europe",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80",
    flightPrice: 360, currency: "USD", popular: true,
    ar: {
      name: "روما", country: "إيطاليا",
      description: "المدينة الأبدية — تاريخ يمتد آلاف السنين في كل زاوية، من الكولوسيوم الأسطوري إلى نافورة تريفي والفاتيكان، مع المطبخ الإيطالي الشهير.",
      highlights: ["الكولوسيوم", "نافورة تريفي", "دولة الفاتيكان", "المنتدى الروماني", "بانثيون"],
      bestTimeToVisit: "أبريل حتى يونيو، سبتمبر حتى أكتوبر", climate: "متوسطي، صيف دافئ وشتاء معتدل",
    },
    en: {
      name: "Rome", country: "Italy",
      description: "The Eternal City — thousands of years of history in every corner, from the legendary Colosseum to Trevi Fountain and the Vatican, paired with world-famous Italian cuisine.",
      highlights: ["Colosseum", "Trevi Fountain", "Vatican City", "Roman Forum", "Pantheon"],
      bestTimeToVisit: "April to June, September to October", climate: "Mediterranean, warm summers and mild winters",
    },
  },
  {
    id: "dest-014", slug: "singapore", continent: "Asia",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80",
    flightPrice: 490, currency: "USD", popular: true,
    ar: {
      name: "سنغافورة", country: "سنغافورة",
      description: "مدينة المستقبل في جنوب شرق آسيا — حدائق عند الخليج الأيقونية، مارينا باي ساندز الرائع، وتنوع ثقافي وغستروني لا مثيل له في العالم.",
      highlights: ["حدائق عند الخليج", "مارينا باي ساندز", "حديقة الطيور جورونغ", "سنتوسا", "حي تشاينا تاون"],
      bestTimeToVisit: "فبراير حتى أبريل", climate: "استوائي رطب، دافئ ومشمس طوال العام",
    },
    en: {
      name: "Singapore", country: "Singapore",
      description: "The city of the future in Southeast Asia — iconic Gardens by the Bay, stunning Marina Bay Sands, and unrivalled cultural and gastronomic diversity.",
      highlights: ["Gardens by the Bay", "Marina Bay Sands", "Jurong Bird Park", "Sentosa Island", "Chinatown"],
      bestTimeToVisit: "February to April", climate: "Tropical humid, warm and sunny year-round",
    },
  },
  {
    id: "dest-015", slug: "bangkok", continent: "Asia",
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&q=80",
    flightPrice: 420, currency: "USD", popular: true,
    ar: {
      name: "بانكوك", country: "تايلاند",
      description: "مدينة الملائكة — أسواق عائمة مبهرة ومعابد بوذية ذهبية وحياة ليلية نابضة ومطبخ تايلاندي شهير يسحر حواسك في كل زاوية.",
      highlights: ["قصر الكبير وتمثال بوذا الزمردي", "السوق العائم", "معبد وات فو", "خاو سان رود", "أسواق المساء"],
      bestTimeToVisit: "نوفمبر حتى مارس", climate: "استوائي موسوني، موسم جاف بارد وجميل",
    },
    en: {
      name: "Bangkok", country: "Thailand",
      description: "The City of Angels — breathtaking floating markets, golden Buddhist temples, vibrant nightlife, and world-famous Thai cuisine that enchants your senses at every turn.",
      highlights: ["Grand Palace & Emerald Buddha", "Floating Markets", "Wat Pho Temple", "Khao San Road", "Night Markets"],
      bestTimeToVisit: "November to March", climate: "Tropical monsoon, cool and beautiful dry season",
    },
  },
  {
    id: "dest-016", slug: "kuala-lumpur", continent: "Asia",
    image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80",
    flightPrice: 390, currency: "USD", popular: true,
    ar: {
      name: "كوالالمبور", country: "ماليزيا",
      description: "عاصمة ماليزيا المتلألئة — أبراج بتروناس الأيقونية تخترق السحاب فوق مدينة تجمع بين الحداثة المتقدمة والتراث الآسيوي العريق وتسوق العالم.",
      highlights: ["أبراج بتروناس", "برج كوالالمبور", "مغارات باتو", "حي بوكيت بينتانغ", "سوق المنتجات الحرفية"],
      bestTimeToVisit: "مارس حتى أكتوبر", climate: "استوائي رطب، دافئ طوال العام",
    },
    en: {
      name: "Kuala Lumpur", country: "Malaysia",
      description: "Malaysia's glittering capital — iconic Petronas Towers pierce the clouds above a city blending advanced modernity with rich Asian heritage and world-class shopping.",
      highlights: ["Petronas Twin Towers", "KL Tower", "Batu Caves", "Bukit Bintang District", "Central Market"],
      bestTimeToVisit: "March to October", climate: "Tropical humid, warm year-round",
    },
  },
];

function serializeDestination(dest: BilingualDestination, lang: string) {
  const isAr = lang === 'ar';
  const fields = isAr ? dest.ar : dest.en;
  return {
    id: dest.id,
    slug: dest.slug,
    continent: dest.continent,
    image: dest.image,
    flightPrice: dest.flightPrice,
    currency: dest.currency,
    popular: dest.popular,
    ...fields,
  };
}

router.get("/destinations/popular", async (req, res): Promise<void> => {
  const lang = (req.query.lang as string) || 'en';
  const popular = MOCK_DESTINATIONS.filter(d => d.popular).map(d => serializeDestination(d, lang));
  res.json(popular);
});

router.get("/destinations/all", async (req, res): Promise<void> => {
  const lang = (req.query.lang as string) || 'en';
  const all = MOCK_DESTINATIONS.map(d => serializeDestination(d, lang));
  res.json(all);
});

router.get("/destinations/:slug", async (req, res): Promise<void> => {
  const params = GetDestinationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const destination = MOCK_DESTINATIONS.find(
    d => d.slug === params.data.slug || d.id === params.data.slug
  );
  if (!destination) {
    res.status(404).json({ error: "Destination not found" });
    return;
  }

  const lang = (req.query.lang as string) || 'en';
  res.json(serializeDestination(destination, lang));
});

export default router;
