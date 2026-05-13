export const BASE_URL = 'https://gozytravel.com';
export const DEFAULT_LOCALE = 'ar';
export const ALL_LOCALES = ['ar', 'en', 'tr', 'fr', 'es', 'de', 'ru', 'zh'] as const;
export type SeoLocale = (typeof ALL_LOCALES)[number];

export function getLocaleUrl(path: string, locale: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  return `${BASE_URL}${prefix}${path}`;
}

export function getHreflang(path: string): Record<string, string> {
  return Object.fromEntries(ALL_LOCALES.map((l) => [l, getLocaleUrl(path, l)]));
}

export interface DestinationSeoEntry {
  image: string;
  titles: Partial<Record<SeoLocale, string>>;
  descriptions: Partial<Record<SeoLocale, string>>;
  keywords: string[];
  country: { ar: string; en: string };
  flightPrice: number;
}

export const DESTINATION_SEO: Record<string, DestinationSeoEntry> = {
  dubai: {
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80',
    flightPrice: 299,
    country: { ar: 'الإمارات العربية المتحدة', en: 'United Arab Emirates' },
    titles: {
      en: 'Dubai Travel Guide — Flights & Hotels from $299 | Gozy Travel',
      ar: 'دليل السفر إلى دبي — رحلات وفنادق ابتداءً من 299$ | Gozy Travel',
      fr: 'Guide Voyage Dubaï — Vols & Hôtels | Gozy Travel',
      de: 'Dubai Reiseführer — Flüge & Hotels | Gozy Travel',
      es: 'Guía de Viaje a Dubái — Vuelos y Hoteles | Gozy Travel',
      tr: 'Dubai Seyahat Rehberi — Uçuşlar & Oteller | Gozy Travel',
      ru: 'Гид по Дубаю — Авиабилеты и Отели | Gozy Travel',
      zh: '迪拜旅行指南 — 机票和酒店 | Gozy Travel',
    },
    descriptions: {
      en: 'Plan your Dubai trip with Gozy Travel. Find the best flights from $299 and luxury hotels on Palm Jumeirah, Downtown Dubai, and Jumeirah Beach. Book now.',
      ar: 'خطط لرحلتك إلى دبي مع Gozy Travel. أفضل أسعار الطيران ابتداءً من 299$ والفنادق الفاخرة في نخلة جميرا ووسط دبي. احجز الآن.',
      fr: 'Planifiez votre voyage à Dubaï avec Gozy Travel. Vols dès 299$ et hôtels de luxe sur Palm Jumeirah et Downtown Dubai.',
      de: 'Planen Sie Ihre Dubai-Reise mit Gozy Travel. Flüge ab 299$ und Luxushotels auf Palm Jumeirah und Downtown Dubai.',
      es: 'Planifica tu viaje a Dubái con Gozy Travel. Vuelos desde $299 y hoteles de lujo en Palm Jumeirah y Downtown Dubai.',
      tr: 'Gozy Travel ile Dubai gezinizi planlayın. 299$\'dan uçuşlar ve Palm Jumeirah\'da lüks oteller.',
      ru: 'Спланируйте поездку в Дубай с Gozy Travel. Авиабилеты от $299 и роскошные отели на Palm Jumeirah.',
      zh: '通过Gozy Travel规划迪拜之旅。低至$299起的机票和棕榈岛豪华酒店。立即预订。',
    },
    keywords: ['Dubai flights', 'Dubai hotels', 'Dubai travel guide', 'Burj Khalifa', 'Palm Jumeirah', 'Dubai trip', 'cheap flights Dubai', 'luxury hotels Dubai', 'Dubai vacation'],
  },
  riyadh: {
    image: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?w=1200&q=80',
    flightPrice: 199,
    country: { ar: 'المملكة العربية السعودية', en: 'Saudi Arabia' },
    titles: {
      en: 'Riyadh Travel Guide — Flights & Hotels from $199 | Gozy Travel',
      ar: 'دليل السفر إلى الرياض — رحلات وفنادق ابتداءً من 199$ | Gozy Travel',
    },
    descriptions: {
      en: 'Discover Riyadh with Gozy Travel. Book flights from $199 and top hotels in Saudi Arabia\'s vibrant capital — Kingdom Tower, Diriyah, and more.',
      ar: 'اكتشف الرياض مع Gozy Travel. احجز رحلات ابتداءً من 199$ وأفضل الفنادق في العاصمة السعودية — برج المملكة والدرعية وأكثر.',
    },
    keywords: ['Riyadh flights', 'Riyadh hotels', 'Saudi Arabia travel', 'Kingdom Tower Riyadh', 'Diriyah', 'cheap flights Riyadh', 'Riyadh accommodation'],
  },
  istanbul: {
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&q=80',
    flightPrice: 280,
    country: { ar: 'تركيا', en: 'Turkey' },
    titles: {
      en: 'Istanbul Travel Guide — Flights & Hotels from $280 | Gozy Travel',
      ar: 'دليل السفر إلى إسطنبول — رحلات وفنادق ابتداءً من 280$ | Gozy Travel',
      tr: 'İstanbul Seyahat Rehberi — Uçuşlar & Oteller | Gozy Travel',
      fr: 'Guide Voyage Istanbul — Vols & Hôtels | Gozy Travel',
    },
    descriptions: {
      en: 'Explore Istanbul with Gozy Travel. Flights from $280 and hotels near the Bosphorus, Hagia Sophia, and Grand Bazaar. Book the perfect Turkey trip.',
      ar: 'استكشف إسطنبول مع Gozy Travel. رحلات ابتداءً من 280$ وفنادق قريبة من البوسفور وآيا صوفيا والسوق الكبير.',
      tr: 'Gozy Travel ile İstanbul\'u keşfedin. 280$\'dan uçuşlar ve Boğaz, Ayasofya ve Kapalı Çarşı yakınında oteller.',
      fr: 'Explorez Istanbul avec Gozy Travel. Vols dès 280$ et hôtels près du Bosphore et d\'Hagia Sophia.',
    },
    keywords: ['Istanbul flights', 'Istanbul hotels', 'Turkey travel', 'Hagia Sophia', 'Bosphorus cruise', 'Grand Bazaar Istanbul', 'cheap flights Istanbul', 'Istanbul tour packages'],
  },
  london: {
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80',
    flightPrice: 350,
    country: { ar: 'المملكة المتحدة', en: 'United Kingdom' },
    titles: {
      en: 'London Travel Guide — Flights & Hotels from $350 | Gozy Travel',
      ar: 'دليل السفر إلى لندن — رحلات وفنادق ابتداءً من 350$ | Gozy Travel',
      fr: 'Guide Voyage Londres — Vols & Hôtels | Gozy Travel',
      de: 'London Reiseführer — Flüge & Hotels | Gozy Travel',
      ru: 'Путеводитель по Лондону — Авиабилеты и Отели | Gozy Travel',
    },
    descriptions: {
      en: 'Visit London with Gozy Travel. Compare flights from $350 and book hotels near Big Ben, Buckingham Palace, and the British Museum.',
      ar: 'زر لندن مع Gozy Travel. قارن الرحلات ابتداءً من 350$ واحجز فنادق قريبة من بيغ بن وقصر باكنغهام والمتحف البريطاني.',
      fr: 'Visitez Londres avec Gozy Travel. Vols dès 350$ et hôtels près de Big Ben, Buckingham Palace et le British Museum.',
      de: 'Besuchen Sie London mit Gozy Travel. Flüge ab 350$ und Hotels in der Nähe von Big Ben und Buckingham Palace.',
      ru: 'Посетите Лондон с Gozy Travel. Авиабилеты от $350 и отели рядом с Биг-Беном и Букингемским дворцом.',
    },
    keywords: ['London flights', 'London hotels', 'UK travel', 'Big Ben', 'Buckingham Palace', 'cheap flights London', 'London trip', 'British Museum visit'],
  },
  maldives: {
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80',
    flightPrice: 650,
    country: { ar: 'جزر المالديف', en: 'Maldives' },
    titles: {
      en: 'Maldives Travel Guide — Overwater Villas & Flights from $650 | Gozy Travel',
      ar: 'دليل السفر إلى جزر المالديف — فيلات مائية ورحلات ابتداءً من 650$ | Gozy Travel',
    },
    descriptions: {
      en: 'Experience the Maldives with Gozy Travel. Book flights from $650 and overwater villa resorts in the Indian Ocean paradise. Perfect for honeymooners.',
      ar: 'عش تجربة المالديف مع Gozy Travel. احجز رحلات ابتداءً من 650$ وفيلات عائمة فوق الماء في جنة المحيط الهندي. وجهة مثالية لشهر العسل.',
    },
    keywords: ['Maldives flights', 'Maldives resorts', 'overwater bungalow Maldives', 'Maldives honeymoon', 'Maldives travel', 'Indian Ocean holiday', 'luxury Maldives resort', 'Maldives vacation packages'],
  },
  jeddah: {
    image: 'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=1200&q=80',
    flightPrice: 149,
    country: { ar: 'المملكة العربية السعودية', en: 'Saudi Arabia' },
    titles: {
      en: 'Jeddah Travel Guide — Flights & Hotels from $149 | Gozy Travel',
      ar: 'دليل السفر إلى جدة — رحلات وفنادق ابتداءً من 149$ | Gozy Travel',
    },
    descriptions: {
      en: 'Explore Jeddah with Gozy Travel. Flights from $149 and hotels on the famous Corniche, near the UNESCO-listed Al-Balad district and the Red Sea.',
      ar: 'استكشف جدة مع Gozy Travel. رحلات ابتداءً من 149$ وفنادق على كورنيش جدة الشهير وبالقرب من البلد القديم المصنف بيونسكو والبحر الأحمر.',
    },
    keywords: ['Jeddah flights', 'Jeddah hotels', 'Saudi Arabia Jeddah', 'Al-Balad UNESCO Jeddah', 'Jeddah Corniche', 'Red Sea Jeddah', 'cheap flights Jeddah'],
  },
  paris: {
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80',
    flightPrice: 380,
    country: { ar: 'فرنسا', en: 'France' },
    titles: {
      en: 'Paris Travel Guide — Eiffel Tower, Flights & Hotels from $380 | Gozy Travel',
      ar: 'دليل السفر إلى باريس — برج إيفل ورحلات وفنادق ابتداءً من 380$ | Gozy Travel',
      fr: 'Guide Voyage Paris — Vols & Hôtels dès 380$ | Gozy Travel',
    },
    descriptions: {
      en: 'Discover Paris with Gozy Travel. Flights from $380 and hotels near the Eiffel Tower, Louvre Museum, Notre-Dame, and the romantic Seine riverbanks.',
      ar: 'اكتشف باريس مع Gozy Travel. رحلات ابتداءً من 380$ وفنادق بالقرب من برج إيفل ومتحف اللوفر وكاتدرائية نوتردام.',
      fr: 'Découvrez Paris avec Gozy Travel. Vols dès 380$ et hôtels près de la Tour Eiffel, du Louvre et de Notre-Dame.',
    },
    keywords: ['Paris flights', 'Paris hotels', 'France travel', 'Eiffel Tower', 'Louvre Museum', 'cheap flights Paris', 'Paris vacation', 'Paris romantic trip', 'Versailles day trip'],
  },
  abudhabi: {
    image: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=1200&q=80',
    flightPrice: 249,
    country: { ar: 'الإمارات العربية المتحدة', en: 'United Arab Emirates' },
    titles: {
      en: 'Abu Dhabi Travel Guide — Flights & Hotels from $249 | Gozy Travel',
      ar: 'دليل السفر إلى أبوظبي — رحلات وفنادق ابتداءً من 249$ | Gozy Travel',
    },
    descriptions: {
      en: 'Visit Abu Dhabi with Gozy Travel. Flights from $249 and hotels near the Sheikh Zayed Grand Mosque, Saadiyat Island, and the Formula 1 circuit.',
      ar: 'زر أبوظبي مع Gozy Travel. رحلات ابتداءً من 249$ وفنادق قريبة من جامع الشيخ زايد الكبير وجزيرة السعديات وحلبة الفورمولا 1.',
    },
    keywords: ['Abu Dhabi flights', 'Abu Dhabi hotels', 'Sheikh Zayed Mosque', 'Saadiyat Island', 'UAE travel', 'cheap flights Abu Dhabi', 'Formula 1 Abu Dhabi', 'Emirates Palace hotel'],
  },
  cairo: {
    image: 'https://images.unsplash.com/photo-1553913861-c0fddf2619ee?w=1200&q=80',
    flightPrice: 220,
    country: { ar: 'مصر', en: 'Egypt' },
    titles: {
      en: 'Cairo Travel Guide — Pyramids of Giza, Flights & Hotels | Gozy Travel',
      ar: 'دليل السفر إلى القاهرة — أهرامات الجيزة ورحلات وفنادق | Gozy Travel',
    },
    descriptions: {
      en: 'Explore Cairo with Gozy Travel. Flights from $220 and hotels near the Pyramids of Giza, the Great Sphinx, Egyptian Museum, and historic Khan el-Khalili bazaar.',
      ar: 'استكشف القاهرة مع Gozy Travel. رحلات ابتداءً من 220$ وفنادق قريبة من أهرامات الجيزة وأبو الهول والمتحف المصري وخان الخليلي التاريخي.',
    },
    keywords: ['Cairo flights', 'Cairo hotels', 'Pyramids of Giza', 'Egypt travel', 'Egyptian Museum', 'Khan el-Khalili', 'cheap flights Cairo', 'Egypt vacation', 'Nile cruise Cairo'],
  },
  tokyo: {
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80',
    flightPrice: 580,
    country: { ar: 'اليابان', en: 'Japan' },
    titles: {
      en: 'Tokyo Travel Guide — Flights & Hotels from $580 | Gozy Travel',
      ar: 'دليل السفر إلى طوكيو — رحلات وفنادق ابتداءً من 580$ | Gozy Travel',
      zh: '东京旅行指南 — 机票和酒店 | Gozy Travel',
    },
    descriptions: {
      en: 'Discover Tokyo with Gozy Travel. Flights from $580 and hotels in Shinjuku, Shibuya, and Asakusa — cherry blossoms, Mount Fuji, and Japan\'s future city.',
      ar: 'اكتشف طوكيو مع Gozy Travel. رحلات ابتداءً من 580$ وفنادق في شينجوكو وشيبويا وأساكوسا — أزهار الكرز وجبل فوجي ومدينة المستقبل.',
      zh: '通过Gozy Travel探索东京。低至$580的机票，新宿、涩谷等地的酒店。赏樱花、游富士山。',
    },
    keywords: ['Tokyo flights', 'Tokyo hotels', 'Japan travel', 'cherry blossoms Japan', 'Mount Fuji day trip', 'cheap flights Tokyo', 'Tokyo vacation', 'Japan trip packages', 'Shinjuku hotels'],
  },
  'new-york': {
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80',
    flightPrice: 450,
    country: { ar: 'الولايات المتحدة', en: 'United States' },
    titles: {
      en: 'New York Travel Guide — Flights & Hotels from $450 | Gozy Travel',
      ar: 'دليل السفر إلى نيويورك — رحلات وفنادق ابتداءً من 450$ | Gozy Travel',
      fr: 'Guide Voyage New York — Vols & Hôtels | Gozy Travel',
      es: 'Guía de Viaje a Nueva York — Vuelos y Hoteles | Gozy Travel',
    },
    descriptions: {
      en: 'Experience New York with Gozy Travel. Flights from $450 and hotels in Manhattan, near Times Square, Central Park, and Broadway.',
      ar: 'عش تجربة نيويورك مع Gozy Travel. رحلات ابتداءً من 450$ وفنادق في مانهاتن قريبة من تايمز سكوير وسنترال بارك وبرودواي.',
      fr: 'Vivez New York avec Gozy Travel. Vols dès 450$ et hôtels à Manhattan, près de Times Square et Central Park.',
      es: 'Vive Nueva York con Gozy Travel. Vuelos desde $450 y hoteles en Manhattan, cerca de Times Square y Central Park.',
    },
    keywords: ['New York flights', 'NYC hotels', 'USA travel New York', 'Times Square hotels', 'Central Park', 'cheap flights New York', 'NYC vacation', 'Manhattan hotels', 'Broadway shows New York'],
  },
  bali: {
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80',
    flightPrice: 520,
    country: { ar: 'إندونيسيا', en: 'Indonesia' },
    titles: {
      en: 'Bali Travel Guide — Island Paradise, Flights & Hotels from $520 | Gozy Travel',
      ar: 'دليل السفر إلى بالي — جزيرة الفردوس ورحلات وفنادق من 520$ | Gozy Travel',
    },
    descriptions: {
      en: 'Escape to Bali with Gozy Travel. Flights from $520 and luxury resort hotels in Seminyak, Ubud, and Uluwatu on Indonesia\'s most magical island.',
      ar: 'اهرب إلى بالي مع Gozy Travel. رحلات ابتداءً من 520$ وفنادق منتجع فاخرة في سيمينياك وأوبود وأولوواتو.',
    },
    keywords: ['Bali flights', 'Bali resorts', 'Indonesia travel', 'Ubud Bali', 'Seminyak beach resort', 'cheap flights Bali', 'Bali honeymoon', 'Bali vacation packages', 'Tanah Lot temple'],
  },
  rome: {
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd975ab4?w=1200&q=80',
    flightPrice: 360,
    country: { ar: 'إيطاليا', en: 'Italy' },
    titles: {
      en: 'Rome Travel Guide — Colosseum, Vatican & Flights from $360 | Gozy Travel',
      ar: 'دليل السفر إلى روما — الكولوسيوم والفاتيكان ورحلات من 360$ | Gozy Travel',
      fr: 'Guide Voyage Rome — Vols & Hôtels | Gozy Travel',
    },
    descriptions: {
      en: 'Explore Rome with Gozy Travel. Flights from $360 and hotels near the Colosseum, Vatican City, Trevi Fountain, and the Roman Forum.',
      ar: 'استكشف روما مع Gozy Travel. رحلات ابتداءً من 360$ وفنادق قريبة من الكولوسيوم ودولة الفاتيكان ونافورة تريفي.',
      fr: 'Explorez Rome avec Gozy Travel. Vols dès 360$ et hôtels près du Colisée, du Vatican et de la Fontaine de Trevi.',
    },
    keywords: ['Rome flights', 'Rome hotels', 'Italy travel', 'Colosseum Rome', 'Vatican City tour', 'cheap flights Rome', 'Rome vacation', 'Trevi Fountain', 'Roman Forum', 'Italian city break'],
  },
  singapore: {
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1200&q=80',
    flightPrice: 490,
    country: { ar: 'سنغافورة', en: 'Singapore' },
    titles: {
      en: 'Singapore Travel Guide — Marina Bay Sands, Flights & Hotels | Gozy Travel',
      ar: 'دليل السفر إلى سنغافورة — مارينا باي ساندز ورحلات وفنادق | Gozy Travel',
    },
    descriptions: {
      en: 'Discover Singapore with Gozy Travel. Flights from $490 and hotels near Marina Bay Sands, Gardens by the Bay, and Sentosa Island.',
      ar: 'اكتشف سنغافورة مع Gozy Travel. رحلات ابتداءً من 490$ وفنادق قريبة من مارينا باي ساندز وحدائق الخليج وجزيرة سنتوسا.',
    },
    keywords: ['Singapore flights', 'Singapore hotels', 'Marina Bay Sands', 'Gardens by the Bay', 'cheap flights Singapore', 'Sentosa Island resort', 'Singapore vacation packages'],
  },
  bangkok: {
    image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=1200&q=80',
    flightPrice: 420,
    country: { ar: 'تايلاند', en: 'Thailand' },
    titles: {
      en: 'Bangkok Travel Guide — Grand Palace, Temples & Flights from $420 | Gozy Travel',
      ar: 'دليل السفر إلى بانكوك — القصر الكبير والمعابد ورحلات من 420$ | Gozy Travel',
    },
    descriptions: {
      en: 'Explore Bangkok with Gozy Travel. Flights from $420 and hotels near the Grand Palace, Wat Pho, Wat Arun, and the legendary floating markets of Thailand.',
      ar: 'استكشف بانكوك مع Gozy Travel. رحلات ابتداءً من 420$ وفنادق قريبة من القصر الكبير ووات فو ووات أرون والأسواق العائمة.',
    },
    keywords: ['Bangkok flights', 'Bangkok hotels', 'Thailand travel', 'Grand Palace Bangkok', 'Wat Pho temple', 'floating market Bangkok', 'cheap flights Bangkok', 'Bangkok vacation', 'Thai street food'],
  },
  'kuala-lumpur': {
    image: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=1200&q=80',
    flightPrice: 390,
    country: { ar: 'ماليزيا', en: 'Malaysia' },
    titles: {
      en: 'Kuala Lumpur Travel Guide — Petronas Towers & Flights from $390 | Gozy Travel',
      ar: 'دليل السفر إلى كوالالمبور — أبراج بتروناس ورحلات من 390$ | Gozy Travel',
    },
    descriptions: {
      en: 'Visit Kuala Lumpur with Gozy Travel. Flights from $390 and hotels near the iconic Petronas Twin Towers, Batu Caves, and Bukit Bintang shopping district.',
      ar: 'زر كوالالمبور مع Gozy Travel. رحلات ابتداءً من 390$ وفنادق قريبة من أبراج بتروناس الأيقونية ومغارات باتو وبوكيت بينتانغ.',
    },
    keywords: ['Kuala Lumpur flights', 'KL hotels', 'Malaysia travel', 'Petronas Twin Towers', 'Batu Caves Kuala Lumpur', 'cheap flights KL', 'Bukit Bintang hotels', 'Malaysia vacation'],
  },
};

export interface HotelSeoEntry {
  name: { ar: string; en: string };
  city: { ar: string; en: string };
  image: string;
  titles: Partial<Record<SeoLocale, string>>;
  descriptions: Partial<Record<SeoLocale, string>>;
  keywords: string[];
  price: number;
  stars: number;
  rating: number;
  reviewCount: number;
  destinationSlug: string;
}

export const HOTEL_SEO: Record<string, HotelSeoEntry> = {
  'burj-al-arab-jumeirah': {
    name: { en: 'Burj Al Arab Jumeirah', ar: 'برج العرب جميرا' },
    city: { en: 'Dubai', ar: 'دبي' },
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80',
    destinationSlug: 'dubai',
    price: 1200,
    stars: 5,
    rating: 4.9,
    reviewCount: 3240,
    titles: {
      en: 'Burj Al Arab Jumeirah Dubai — Book Iconic Luxury Hotel | Gozy Travel',
      ar: 'برج العرب جميرا دبي — احجز أيقونة الفخامة العالمية | Gozy Travel',
    },
    descriptions: {
      en: 'Book the iconic Burj Al Arab Jumeirah in Dubai from $1,200/night. The world\'s most luxurious 7-star hotel on its own private island. Unparalleled service and breathtaking views.',
      ar: 'احجز فندق برج العرب جميرا الأيقوني في دبي ابتداءً من 1,200$/ليلة. أفخم فندق في العالم بتصنيف 7 نجوم على جزيرته الخاصة. خدمة استثنائية لا مثيل لها.',
    },
    keywords: ['Burj Al Arab hotel Dubai', 'luxury hotel Dubai', '7 star hotel Dubai', 'Palm Jumeirah hotel', 'Burj Al Arab booking', 'most expensive hotel Dubai'],
  },
  'ritz-carlton-riyadh': {
    name: { en: 'The Ritz-Carlton Riyadh', ar: 'فندق الريتز كارلتون الرياض' },
    city: { en: 'Riyadh', ar: 'الرياض' },
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    destinationSlug: 'riyadh',
    price: 520,
    stars: 5,
    rating: 4.8,
    reviewCount: 2100,
    titles: {
      en: 'The Ritz-Carlton Riyadh — Luxury Hotel in Saudi Arabia | Gozy Travel',
      ar: 'فندق الريتز كارلتون الرياض — فخامة بلا حدود في السعودية | Gozy Travel',
    },
    descriptions: {
      en: 'Stay at The Ritz-Carlton Riyadh from $520/night. A palace of luxury in the heart of Saudi Arabia\'s capital with world-class amenities, spa, and exceptional dining.',
      ar: 'أقم في فندق الريتز كارلتون الرياض ابتداءً من 520$/ليلة. قصر الفخامة في قلب العاصمة السعودية بمرافق عالمية وسبا ومطاعم استثنائية.',
    },
    keywords: ['Ritz Carlton Riyadh', 'luxury hotel Riyadh', 'Riyadh 5 star hotel', 'Saudi Arabia luxury hotel', 'Al Olaya hotel Riyadh'],
  },
  'atlantis-the-palm': {
    name: { en: 'Atlantis The Palm', ar: 'أتلانتيس ذا بالم' },
    city: { en: 'Dubai', ar: 'دبي' },
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    destinationSlug: 'dubai',
    price: 420,
    stars: 5,
    rating: 4.6,
    reviewCount: 8750,
    titles: {
      en: 'Atlantis The Palm Dubai — Iconic Resort with Waterpark | Gozy Travel',
      ar: 'أتلانتيس ذا بالم دبي — منتجع أسطوري مع بارك مائي | Gozy Travel',
    },
    descriptions: {
      en: 'Book Atlantis The Palm Dubai from $420/night. The legendary resort on Palm Jumeirah with Aquaventure Waterpark, private beach, and 23 world-class restaurants.',
      ar: 'احجز منتجع أتلانتيس ذا بالم دبي ابتداءً من 420$/ليلة. المنتجع الأسطوري على نخلة جميرا مع بارك مائي وشاطئ خاص و23 مطعماً.',
    },
    keywords: ['Atlantis The Palm Dubai', 'Palm Jumeirah resort', 'Dubai waterpark hotel', 'Aquaventure waterpark', 'Atlantis Dubai booking', 'Dubai family resort'],
  },
  'anantara-abudhabi': {
    name: { en: 'Anantara Eastern Mangroves Abu Dhabi', ar: 'فندق أنانتارا أبوظبي' },
    city: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    destinationSlug: 'abudhabi',
    price: 380,
    stars: 5,
    rating: 4.7,
    reviewCount: 1560,
    titles: {
      en: 'Anantara Eastern Mangroves Abu Dhabi — Tranquil Luxury | Gozy Travel',
      ar: 'فندق أنانتارا أبوظبي — فخامة هادئة بين الغابات المائية | Gozy Travel',
    },
    descriptions: {
      en: 'Stay at Anantara Eastern Mangroves Abu Dhabi from $380/night. A tranquil luxury escape with breathtaking mangrove and sea views, infinity pool, and world-class spa.',
      ar: 'أقم في فندق أنانتارا أبوظبي ابتداءً من 380$/ليلة. ملاذ فاخر هادئ بإطلالات على الغابات المائية والبحر ومسبح لانهاية وسبا عالمي.',
    },
    keywords: ['Anantara Abu Dhabi', 'Abu Dhabi luxury hotel', 'mangrove hotel Abu Dhabi', 'UAE 5 star hotel', 'tranquil resort Abu Dhabi'],
  },
  'soneva-jani-maldives': {
    name: { en: 'Soneva Jani Maldives', ar: 'منتجع سونيفا جوني المالديف' },
    city: { en: 'Maldives', ar: 'المالديف' },
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80',
    destinationSlug: 'maldives',
    price: 1800,
    stars: 5,
    rating: 4.9,
    reviewCount: 980,
    titles: {
      en: 'Soneva Jani Maldives — Overwater Villas from $1,800/night | Gozy Travel',
      ar: 'منتجع سونيفا جوني المالديف — فيلات مائية فاخرة من 1,800$/ليلة | Gozy Travel',
    },
    descriptions: {
      en: 'Book Soneva Jani Maldives from $1,800/night. Exclusive overwater villas above crystal-clear turquoise waters with private pool, ocean slide, and dedicated butler service.',
      ar: 'احجز منتجع سونيفا جوني المالديف ابتداءً من 1,800$/ليلة. فيلات حصرية عائمة فوق المياه الفيروزية الصافية مع مسبح خاص وشريحة في المحيط.',
    },
    keywords: ['Soneva Jani Maldives', 'overwater villa Maldives', 'Maldives luxury resort', 'Noonu Atoll Maldives', 'Maldives honeymoon villa', 'best Maldives resort'],
  },
  'kempinski-istanbul': {
    name: { en: 'Kempinski Hotel The Dome Istanbul', ar: 'فندق كمبينسكي إسطنبول' },
    city: { en: 'Istanbul', ar: 'إسطنبول' },
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&q=80',
    destinationSlug: 'istanbul',
    price: 320,
    stars: 5,
    rating: 4.7,
    reviewCount: 2340,
    titles: {
      en: 'Kempinski Hotel Istanbul — Bosphorus View Luxury | Gozy Travel',
      ar: 'فندق كمبينسكي إسطنبول — فخامة بإطلالة البوسفور | Gozy Travel',
    },
    descriptions: {
      en: 'Stay at Kempinski Hotel Istanbul from $320/night. Stunning panoramic views of the Bosphorus and the historic Istanbul skyline with refined European service.',
      ar: 'أقم في فندق كمبينسكي إسطنبول ابتداءً من 320$/ليلة. إطلالات بانورامية رائعة على مضيق البوسفور والأفق التاريخي لإسطنبول.',
    },
    keywords: ['Kempinski Istanbul', 'Istanbul Bosphorus hotel', 'luxury hotel Istanbul', '5 star Istanbul hotel', 'Turkey hotel booking', 'Levent Istanbul hotel'],
  },
  'the-savoy-london': {
    name: { en: 'The Savoy London', ar: 'فندق ساڤوي لندن' },
    city: { en: 'London', ar: 'لندن' },
    image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80',
    destinationSlug: 'london',
    price: 780,
    stars: 5,
    rating: 4.7,
    reviewCount: 2950,
    titles: {
      en: 'The Savoy London — Historic 5-Star Hotel Since 1889 | Gozy Travel',
      ar: 'فندق ساڤوي لندن — فندق تاريخي بتصنيف 5 نجوم منذ 1889 | Gozy Travel',
    },
    descriptions: {
      en: 'Book The Savoy London from $780/night. London\'s most iconic hotel blending Edwardian elegance and Art Deco grandeur in the heart of the West End since 1889.',
      ar: 'احجز فندق ساڤوي لندن ابتداءً من 780$/ليلة. أشهر فنادق لندن التاريخية يجمع بين الأناقة الإدواردية وفن الديكو في قلب ويست إند منذ 1889.',
    },
    keywords: ['The Savoy London', 'London luxury hotel', 'West End hotel London', 'historic London hotel 5 star', 'Strand London hotel', 'Savoy hotel booking'],
  },
  'hilton-jeddah': {
    name: { en: 'Hilton Jeddah Corniche', ar: 'فندق هيلتون جدة' },
    city: { en: 'Jeddah', ar: 'جدة' },
    image: 'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=1200&q=80',
    destinationSlug: 'jeddah',
    price: 280,
    stars: 5,
    rating: 4.5,
    reviewCount: 3120,
    titles: {
      en: 'Hilton Jeddah Corniche — Red Sea View Hotel | Gozy Travel',
      ar: 'فندق هيلتون جدة كورنيش — فندق بإطلالة البحر الأحمر | Gozy Travel',
    },
    descriptions: {
      en: 'Book Hilton Jeddah Corniche from $280/night. A premier hotel on the famous Jeddah Corniche with stunning Red Sea views, beach access, and world-class service.',
      ar: 'احجز فندق هيلتون جدة كورنيش ابتداءً من 280$/ليلة. فندق راقٍ على الكورنيش الشهير بإطلالات خلابة على البحر الأحمر وشاطئ خاص.',
    },
    keywords: ['Hilton Jeddah Corniche', 'Jeddah Red Sea hotel', 'Jeddah Corniche hotel', '5 star hotel Jeddah', 'Saudi Arabia beach hotel', 'Jeddah accommodation'],
  },
};

export function getDestinationTitle(slug: string, locale: string): string {
  const data = DESTINATION_SEO[slug];
  if (!data) {
    const name = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return `${name} Travel Guide | Gozy Travel`;
  }
  const l = locale as SeoLocale;
  return data.titles[l] ?? data.titles.en ?? `${slug} Travel Guide | Gozy Travel`;
}

export function getDestinationDescription(slug: string, locale: string): string {
  const data = DESTINATION_SEO[slug];
  if (!data) return 'Discover top flight and hotel deals with Gozy Travel — your premium travel booking platform.';
  const l = locale as SeoLocale;
  return data.descriptions[l] ?? data.descriptions.en ?? '';
}

export function getHotelTitle(slug: string, locale: string): string {
  const data = HOTEL_SEO[slug];
  if (!data) {
    const name = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return `${name} Hotel | Gozy Travel`;
  }
  const l = locale as SeoLocale;
  return data.titles[l] ?? data.titles.en ?? `${data.name.en} | Gozy Travel`;
}

export function getHotelDescription(slug: string, locale: string): string {
  const data = HOTEL_SEO[slug];
  if (!data) return 'Book luxury hotels worldwide with Gozy Travel — best rates guaranteed.';
  const l = locale as SeoLocale;
  return data.descriptions[l] ?? data.descriptions.en ?? '';
}
