import type { LangKey, LocalizedText } from './seasonalDestinations';

export interface TrendingDestination {
  slug: string;
  image: string;
  fromPrice: number;
  name: LocalizedText;
  country: LocalizedText;
  tagline: LocalizedText;
  searchCount: string;
  trendPercent: number;
  badgeType: 'hot' | 'rising' | 'top';
}

const ALL_TRENDING: Record<string, TrendingDestination> = {
  dubai: {
    slug: 'dubai',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80',
    fromPrice: 299,
    name: { ar: 'دبي', en: 'Dubai', tr: 'Dubai', fr: 'Dubaï', de: 'Dubai', es: 'Dubái', ru: 'Дубай', zh: '迪拜' },
    country: { ar: 'الإمارات', en: 'UAE', tr: 'BAE', fr: 'ÉAU', de: 'VAE', es: 'EAU', ru: 'ОАЭ', zh: '阿联酋' },
    tagline: { ar: 'المدينة التي لا تنام أبداً', en: 'The city that never sleeps', tr: 'Asla uyumayan şehir', fr: 'La ville qui ne dort jamais', de: 'Die Stadt, die niemals schläft', es: 'La ciudad que nunca duerme', ru: 'Город, который никогда не спит', zh: '永不眠的城市' },
    searchCount: '5.2K', trendPercent: 42, badgeType: 'hot',
  },
  riyadh: {
    slug: 'riyadh',
    image: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?w=900&q=80',
    fromPrice: 199,
    name: { ar: 'الرياض', en: 'Riyadh', tr: 'Riyad', fr: 'Riyad', de: 'Riad', es: 'Riad', ru: 'Эр-Рияд', zh: '利雅得' },
    country: { ar: 'المملكة العربية السعودية', en: 'Saudi Arabia', tr: 'Suudi Arabistan', fr: 'Arabie Saoudite', de: 'Saudi-Arabien', es: 'Arabia Saudí', ru: 'Саудовская Аравия', zh: '沙特阿拉伯' },
    tagline: { ar: 'قلب المملكة النابض', en: 'Heart of the Kingdom', tr: 'Krallığın kalbi', fr: 'Cœur du Royaume', de: 'Herz des Königreichs', es: 'Corazón del Reino', ru: 'Сердце Королевства', zh: '王国的心脏' },
    searchCount: '3.8K', trendPercent: 28, badgeType: 'rising',
  },
  istanbul: {
    slug: 'istanbul',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900&q=80',
    fromPrice: 280,
    name: { ar: 'إسطنبول', en: 'Istanbul', tr: 'İstanbul', fr: 'Istanbul', de: 'Istanbul', es: 'Estambul', ru: 'Стамбул', zh: '伊斯坦布尔' },
    country: { ar: 'تركيا', en: 'Turkey', tr: 'Türkiye', fr: 'Turquie', de: 'Türkei', es: 'Turquía', ru: 'Турция', zh: '土耳其' },
    tagline: { ar: 'أسرار المدينة بين قارتين', en: 'Where two continents meet', tr: 'İki kıtanın buluşma noktası', fr: 'Où deux continents se rencontrent', de: 'Wo zwei Kontinente sich treffen', es: 'Donde dos continentes se encuentran', ru: 'Где встречаются два континента', zh: '两大洲交汇之地' },
    searchCount: '4.1K', trendPercent: 36, badgeType: 'hot',
  },
  maldives: {
    slug: 'maldives',
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=900&q=80',
    fromPrice: 750,
    name: { ar: 'المالديف', en: 'Maldives', tr: 'Maldivler', fr: 'Maldives', de: 'Malediven', es: 'Maldivas', ru: 'Мальдивы', zh: '马尔代夫' },
    country: { ar: 'المالديف', en: 'Maldives', tr: 'Maldivler', fr: 'Maldives', de: 'Malediven', es: 'Maldivas', ru: 'Мальдивы', zh: '马尔代夫' },
    tagline: { ar: 'الجنة الزرقاء على الأرض', en: 'Paradise on Earth', tr: 'Yeryüzü cenneti', fr: 'Le paradis sur Terre', de: 'Das Paradies auf Erden', es: 'El paraíso en la Tierra', ru: 'Рай на Земле', zh: '人间天堂' },
    searchCount: '6.7K', trendPercent: 58, badgeType: 'hot',
  },
  cairo: {
    slug: 'cairo',
    image: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=900&q=80',
    fromPrice: 220,
    name: { ar: 'القاهرة', en: 'Cairo', tr: 'Kahire', fr: 'Le Caire', de: 'Kairo', es: 'El Cairo', ru: 'Каир', zh: '开罗' },
    country: { ar: 'مصر', en: 'Egypt', tr: 'Mısır', fr: 'Égypte', de: 'Ägypten', es: 'Egipto', ru: 'Египет', zh: '埃及' },
    tagline: { ar: 'تاريخ يمتد آلاف السنين', en: 'Millennia of living history', tr: 'Binlerce yıllık yaşayan tarih', fr: 'Des millénaires d\'histoire vivante', de: 'Jahrtausende lebendiger Geschichte', es: 'Milenios de historia viva', ru: 'Тысячелетия живой истории', zh: '数千年的活历史' },
    searchCount: '2.9K', trendPercent: 22, badgeType: 'rising',
  },
  london: {
    slug: 'london',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900&q=80',
    fromPrice: 350,
    name: { ar: 'لندن', en: 'London', tr: 'Londra', fr: 'Londres', de: 'London', es: 'Londres', ru: 'Лондон', zh: '伦敦' },
    country: { ar: 'المملكة المتحدة', en: 'United Kingdom', tr: 'Birleşik Krallık', fr: 'Royaume-Uni', de: 'Ver. Königreich', es: 'Reino Unido', ru: 'Великобритания', zh: '英国' },
    tagline: { ar: 'تراث أصيل وثقافة عالمية', en: 'Royal heritage meets global culture', tr: 'Kraliyet mirası küresel kültürle buluşuyor', fr: 'Héritage royal et culture mondiale', de: 'Königliches Erbe trifft globale Kultur', es: 'Herencia real y cultura mundial', ru: 'Королевское наследие и мировая культура', zh: '皇家遗产与全球文化交融' },
    searchCount: '3.8K', trendPercent: 31, badgeType: 'top',
  },
  tokyo: {
    slug: 'tokyo',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=900&q=80',
    fromPrice: 580,
    name: { ar: 'طوكيو', en: 'Tokyo', tr: 'Tokyo', fr: 'Tokyo', de: 'Tokio', es: 'Tokio', ru: 'Токио', zh: '东京' },
    country: { ar: 'اليابان', en: 'Japan', tr: 'Japonya', fr: 'Japon', de: 'Japan', es: 'Japón', ru: 'Япония', zh: '日本' },
    tagline: { ar: 'مستقبل يلتقي بالتقاليد العريقة', en: 'Future meets ancient tradition', tr: 'Geleceğin geçmişle buluştuğu şehir', fr: 'Futur et tradition ancestrale se rencontrent', de: 'Zukunft trifft alte Tradition', es: 'Futuro y tradición ancestral se encuentran', ru: 'Будущее встречает древние традиции', zh: '未来与古老传统的交融' },
    searchCount: '7.1K', trendPercent: 64, badgeType: 'hot',
  },
  bali: {
    slug: 'bali',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80',
    fromPrice: 520,
    name: { ar: 'بالي', en: 'Bali', tr: 'Bali', fr: 'Bali', de: 'Bali', es: 'Bali', ru: 'Бали', zh: '巴厘岛' },
    country: { ar: 'إندونيسيا', en: 'Indonesia', tr: 'Endonezya', fr: 'Indonésie', de: 'Indonesien', es: 'Indonesia', ru: 'Индонезия', zh: '印度尼西亚' },
    tagline: { ar: 'جزيرة الآلهة والطبيعة الخلابة', en: 'Island of the Gods', tr: 'Tanrıların adası', fr: 'L\'île des Dieux', de: 'Insel der Götter', es: 'Isla de los Dioses', ru: 'Остров Богов', zh: '众神之岛' },
    searchCount: '4.9K', trendPercent: 47, badgeType: 'hot',
  },
  paris: {
    slug: 'paris',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80',
    fromPrice: 380,
    name: { ar: 'باريس', en: 'Paris', tr: 'Paris', fr: 'Paris', de: 'Paris', es: 'París', ru: 'Париж', zh: '巴黎' },
    country: { ar: 'فرنسا', en: 'France', tr: 'Fransa', fr: 'France', de: 'Frankreich', es: 'Francia', ru: 'Франция', zh: '法国' },
    tagline: { ar: 'عاصمة الحب والنور والرقي', en: 'City of Light, Love & Fashion', tr: 'Işık, aşk ve modanın şehri', fr: 'Ville des Lumières, de l\'Amour et de la Mode', de: 'Stadt des Lichts, der Liebe & Mode', es: 'Ciudad de la Luz, el Amor y la Moda', ru: 'Город Света, Любви и Моды', zh: '光之城、爱之城与时尚之都' },
    searchCount: '5.5K', trendPercent: 39, badgeType: 'top',
  },
  'new-york': {
    slug: 'new-york',
    image: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=900&q=80',
    fromPrice: 450,
    name: { ar: 'نيويورك', en: 'New York', tr: 'New York', fr: 'New York', de: 'New York', es: 'Nueva York', ru: 'Нью-Йорк', zh: '纽约' },
    country: { ar: 'الولايات المتحدة', en: 'United States', tr: 'ABD', fr: 'États-Unis', de: 'USA', es: 'EE.UU.', ru: 'США', zh: '美国' },
    tagline: { ar: 'المدينة التي تصنع الأحلام', en: 'The city where dreams are made', tr: 'Hayallerin gerçekleştiği şehir', fr: 'La ville où les rêves se réalisent', de: 'Die Stadt, in der Träume wahr werden', es: 'La ciudad donde se hacen los sueños', ru: 'Город, где сбываются мечты', zh: '梦想成真之城' },
    searchCount: '4.3K', trendPercent: 33, badgeType: 'top',
  },
  singapore: {
    slug: 'singapore',
    image: 'https://images.unsplash.com/photo-1508964942454-1a56651d54ac?w=900&q=80',
    fromPrice: 490,
    name: { ar: 'سنغافورة', en: 'Singapore', tr: 'Singapur', fr: 'Singapour', de: 'Singapur', es: 'Singapur', ru: 'Сингапур', zh: '新加坡' },
    country: { ar: 'سنغافورة', en: 'Singapore', tr: 'Singapur', fr: 'Singapour', de: 'Singapur', es: 'Singapur', ru: 'Сингапур', zh: '新加坡' },
    tagline: { ar: 'اقتصاد ناجح وسحر آسيوي', en: 'Asia\'s futuristic garden city', tr: 'Asya\'nın fütüristik bahçe şehri', fr: 'La ville-jardin futuriste d\'Asie', de: 'Asiens futuristische Gartenstadt', es: 'La ciudad jardín futurista de Asia', ru: 'Футуристический город-сад Азии', zh: '亚洲未来主义花园城市' },
    searchCount: '3.2K', trendPercent: 25, badgeType: 'rising',
  },
  rome: {
    slug: 'rome',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=900&q=80',
    fromPrice: 360,
    name: { ar: 'روما', en: 'Rome', tr: 'Roma', fr: 'Rome', de: 'Rom', es: 'Roma', ru: 'Рим', zh: '罗马' },
    country: { ar: 'إيطاليا', en: 'Italy', tr: 'İtalya', fr: 'Italie', de: 'Italien', es: 'Italia', ru: 'Италия', zh: '意大利' },
    tagline: { ar: 'المدينة الأبدية لا تزال تأسر القلوب', en: 'The Eternal City still captivates', tr: 'Ebedi Şehir büyülemeye devam ediyor', fr: 'La Ville Éternelle continue de captiver', de: 'Die Ewige Stadt fesselt noch immer', es: 'La Ciudad Eterna sigue cautivando', ru: 'Вечный Город всё ещё пленяет', zh: '永恒之城依然令人心醉' },
    searchCount: '2.8K', trendPercent: 19, badgeType: 'rising',
  },
};

// Locale-aware trending order
const LOCALE_TRENDING_SLUGS: Record<string, string[]> = {
  ar: ['maldives', 'dubai', 'istanbul', 'riyadh', 'cairo', 'london'],
  en: ['tokyo', 'bali', 'maldives', 'london', 'new-york', 'paris'],
  tr: ['istanbul', 'dubai', 'london', 'paris', 'rome', 'bali'],
  fr: ['paris', 'dubai', 'rome', 'bali', 'istanbul', 'london'],
  de: ['london', 'paris', 'dubai', 'istanbul', 'tokyo', 'bali'],
  es: ['dubai', 'bali', 'london', 'paris', 'tokyo', 'new-york'],
  ru: ['istanbul', 'dubai', 'cairo', 'maldives', 'bali', 'london'],
  zh: ['tokyo', 'singapore', 'bali', 'dubai', 'london', 'paris'],
};

export function getTrendingDestinations(locale: string): TrendingDestination[] {
  const slugs = LOCALE_TRENDING_SLUGS[locale] ?? LOCALE_TRENDING_SLUGS.en;
  return slugs.map((s) => ALL_TRENDING[s]).filter(Boolean);
}

export type { LangKey, LocalizedText };
