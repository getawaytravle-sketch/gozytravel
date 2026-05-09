export type LangKey = 'ar' | 'en' | 'tr' | 'fr' | 'de' | 'es' | 'ru' | 'zh';
export type LocalizedText = Record<LangKey, string>;

export interface DestinationInfo {
  slug: string;
  image: string;
  fromPrice: number;
  name: LocalizedText;
  country: LocalizedText;
}

export interface SeasonalFlavor {
  weatherEmoji: string;
  weatherTag: LocalizedText;
  description: LocalizedText;
}

export interface SeasonalDestination extends DestinationInfo, SeasonalFlavor {}

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export interface MonthEntry {
  season: Season;
  slugs: string[];
}

const DEST_INFO: Record<string, DestinationInfo> = {
  dubai: {
    slug: 'dubai',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
    fromPrice: 299,
    name: { ar: 'دبي', en: 'Dubai', tr: 'Dubai', fr: 'Dubaï', de: 'Dubai', es: 'Dubái', ru: 'Дубай', zh: '迪拜' },
    country: { ar: 'الإمارات', en: 'UAE', tr: 'BAE', fr: 'EAU', de: 'VAE', es: 'EAU', ru: 'ОАЭ', zh: '阿联酋' },
  },
  maldives: {
    slug: 'maldives',
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80',
    fromPrice: 750,
    name: { ar: 'المالديف', en: 'Maldives', tr: 'Maldivler', fr: 'Maldives', de: 'Malediven', es: 'Maldivas', ru: 'Мальдивы', zh: '马尔代夫' },
    country: { ar: 'المالديف', en: 'Maldives', tr: 'Maldivler', fr: 'Maldives', de: 'Malediven', es: 'Maldivas', ru: 'Мальдивы', zh: '马尔代夫' },
  },
  tokyo: {
    slug: 'tokyo',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    fromPrice: 580,
    name: { ar: 'طوكيو', en: 'Tokyo', tr: 'Tokyo', fr: 'Tokyo', de: 'Tokio', es: 'Tokio', ru: 'Токио', zh: '东京' },
    country: { ar: 'اليابان', en: 'Japan', tr: 'Japonya', fr: 'Japon', de: 'Japan', es: 'Japón', ru: 'Япония', zh: '日本' },
  },
  bali: {
    slug: 'bali',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    fromPrice: 520,
    name: { ar: 'بالي', en: 'Bali', tr: 'Bali', fr: 'Bali', de: 'Bali', es: 'Bali', ru: 'Бали', zh: '巴厘岛' },
    country: { ar: 'إندونيسيا', en: 'Indonesia', tr: 'Endonezya', fr: 'Indonésie', de: 'Indonesien', es: 'Indonesia', ru: 'Индонезия', zh: '印度尼西亚' },
  },
  paris: {
    slug: 'paris',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
    fromPrice: 380,
    name: { ar: 'باريس', en: 'Paris', tr: 'Paris', fr: 'Paris', de: 'Paris', es: 'París', ru: 'Париж', zh: '巴黎' },
    country: { ar: 'فرنسا', en: 'France', tr: 'Fransa', fr: 'France', de: 'Frankreich', es: 'Francia', ru: 'Франция', zh: '法国' },
  },
  rome: {
    slug: 'rome',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80',
    fromPrice: 360,
    name: { ar: 'روما', en: 'Rome', tr: 'Roma', fr: 'Rome', de: 'Rom', es: 'Roma', ru: 'Рим', zh: '罗马' },
    country: { ar: 'إيطاليا', en: 'Italy', tr: 'İtalya', fr: 'Italie', de: 'Italien', es: 'Italia', ru: 'Италия', zh: '意大利' },
  },
  istanbul: {
    slug: 'istanbul',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80',
    fromPrice: 280,
    name: { ar: 'إسطنبول', en: 'Istanbul', tr: 'İstanbul', fr: 'Istanbul', de: 'Istanbul', es: 'Estambul', ru: 'Стамбул', zh: '伊斯坦布尔' },
    country: { ar: 'تركيا', en: 'Turkey', tr: 'Türkiye', fr: 'Turquie', de: 'Türkei', es: 'Turquía', ru: 'Турция', zh: '土耳其' },
  },
  london: {
    slug: 'london',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80',
    fromPrice: 350,
    name: { ar: 'لندن', en: 'London', tr: 'Londra', fr: 'Londres', de: 'London', es: 'Londres', ru: 'Лондон', zh: '伦敦' },
    country: { ar: 'المملكة المتحدة', en: 'United Kingdom', tr: 'Birleşik Krallık', fr: 'Royaume-Uni', de: 'Ver. Königreich', es: 'Reino Unido', ru: 'Великобритания', zh: '英国' },
  },
  'new-york': {
    slug: 'new-york',
    image: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800&q=80',
    fromPrice: 450,
    name: { ar: 'نيويورك', en: 'New York', tr: 'New York', fr: 'New York', de: 'New York', es: 'Nueva York', ru: 'Нью-Йорк', zh: '纽约' },
    country: { ar: 'الولايات المتحدة', en: 'United States', tr: 'ABD', fr: 'États-Unis', de: 'USA', es: 'EE.UU.', ru: 'США', zh: '美国' },
  },
  cairo: {
    slug: 'cairo',
    image: 'https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=800&q=80',
    fromPrice: 220,
    name: { ar: 'القاهرة', en: 'Cairo', tr: 'Kahire', fr: 'Le Caire', de: 'Kairo', es: 'El Cairo', ru: 'Каир', zh: '开罗' },
    country: { ar: 'مصر', en: 'Egypt', tr: 'Mısır', fr: 'Égypte', de: 'Ägypten', es: 'Egipto', ru: 'Египет', zh: '埃及' },
  },
  singapore: {
    slug: 'singapore',
    image: 'https://images.unsplash.com/photo-1508964942454-1a56651d54ac?w=800&q=80',
    fromPrice: 490,
    name: { ar: 'سنغافورة', en: 'Singapore', tr: 'Singapur', fr: 'Singapour', de: 'Singapur', es: 'Singapur', ru: 'Сингапур', zh: '新加坡' },
    country: { ar: 'سنغافورة', en: 'Singapore', tr: 'Singapur', fr: 'Singapour', de: 'Singapur', es: 'Singapur', ru: 'Сингапур', zh: '新加坡' },
  },
  bangkok: {
    slug: 'bangkok',
    image: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=800&q=80',
    fromPrice: 420,
    name: { ar: 'بانكوك', en: 'Bangkok', tr: 'Bangkok', fr: 'Bangkok', de: 'Bangkok', es: 'Bangkok', ru: 'Бангкок', zh: '曼谷' },
    country: { ar: 'تايلاند', en: 'Thailand', tr: 'Tayland', fr: 'Thaïlande', de: 'Thailand', es: 'Tailandia', ru: 'Таиланд', zh: '泰国' },
  },
  'kuala-lumpur': {
    slug: 'kuala-lumpur',
    image: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80',
    fromPrice: 390,
    name: { ar: 'كوالالمبور', en: 'Kuala Lumpur', tr: 'Kuala Lumpur', fr: 'Kuala Lumpur', de: 'Kuala Lumpur', es: 'Kuala Lumpur', ru: 'Куала-Лумпур', zh: '吉隆坡' },
    country: { ar: 'ماليزيا', en: 'Malaysia', tr: 'Malezya', fr: 'Malaisie', de: 'Malaysia', es: 'Malasia', ru: 'Малайзия', zh: '马来西亚' },
  },
};

const SEASONAL_FLAVOR: Record<Season, Record<string, SeasonalFlavor>> = {
  winter: {
    dubai: {
      weatherEmoji: '☀️',
      weatherTag: { ar: 'طقس مثالي', en: 'Perfect Weather', tr: 'Mükemmel Hava', fr: 'Temps Parfait', de: 'Perfektes Wetter', es: 'Clima Perfecto', ru: 'Идеальная погода', zh: '完美天气' },
      description: { ar: 'الطقس المثالي للاستمتاع بناطحات السحاب والشواطئ الذهبية', en: 'Ideal weather for skyscrapers, desert safaris and golden beaches', tr: 'Gökdelenler, çöl safarileri ve altın kumsallar için ideal hava', fr: 'Temps idéal pour les gratte-ciels, safaris et plages dorées', de: 'Ideales Wetter für Wolkenkratzer, Wüstensafaris und goldene Strände', es: 'Clima ideal para rascacielos, safaris desérticos y playas doradas', ru: 'Идеальная погода для небоскрёбов, сафари и золотых пляжей', zh: '探索摩天大楼、沙漠safari和金色海滩的理想天气' },
    },
    maldives: {
      weatherEmoji: '🌊',
      weatherTag: { ar: 'موسم الذروة', en: 'Peak Season', tr: 'Pik Sezonu', fr: 'Haute Saison', de: 'Hochsaison', es: 'Temporada Alta', ru: 'Пиковый сезон', zh: '旺季' },
      description: { ar: 'مياه فيروزية صافية في أفضل حالاتها — موسم الغوص المثالي', en: 'Crystal-clear turquoise waters at their finest — perfect diving season', tr: 'Berrak turkuaz sular en iyi halinde — mükemmel dalış sezonu', fr: 'Eaux turquoise cristallines au meilleur — saison parfaite pour plonger', de: 'Kristallklares türkisfarbenes Wasser in Bestform — perfekte Tauchsaison', es: 'Aguas turquesas cristalinas en su mejor momento — temporada perfecta de buceo', ru: 'Кристально чистые бирюзовые воды — идеальный сезон для дайвинга', zh: '清澈见底的蓝绿色海水——完美的潜水季节' },
    },
    tokyo: {
      weatherEmoji: '✨',
      weatherTag: { ar: 'إضاءات الشتاء', en: 'Winter Illuminations', tr: 'Kış Işıkları', fr: 'Illuminations d\'Hiver', de: 'Winterlichter', es: 'Iluminaciones Invernales', ru: 'Зимние иллюминации', zh: '冬日灯光节' },
      description: { ar: 'مدينة تتلألأ بإضاءات الشتاء الساحرة وتقدم أفضل رامين ساخن', en: 'A city sparkling with magical winter illuminations and the best hot ramen', tr: 'Büyülü kış ışıklarıyla parıldayan ve en iyi sıcak ramen sunan şehir', fr: 'Une ville scintillant d\'illuminations hivernales magiques et du meilleur ramen chaud', de: 'Eine Stadt, die mit magischen Winterlichtern glitzert und das beste heiße Ramen bietet', es: 'Una ciudad brillante con iluminaciones invernales y el mejor ramen caliente', ru: 'Город, сверкающий зимними огнями и предлагающий лучший горячий рамэн', zh: '闪耀着冬日神奇灯光并供应最美味热拉面的城市' },
    },
    singapore: {
      weatherEmoji: '🎊',
      weatherTag: { ar: 'موسم الأعياد', en: 'Festive Season', tr: 'Festival Sezonu', fr: 'Saison Festive', de: 'Festsaison', es: 'Temporada Festiva', ru: 'Праздничный сезон', zh: '节日季节' },
      description: { ar: 'مدينة المستقبل تتزين بأضواء الأعياد الساحرة والفعاليات الاحتفالية', en: 'The city of the future adorned with spectacular festive lights and events', tr: 'Geleceğin şehri muhteşem festival ışıkları ve etkinlikleriyle süsleniyor', fr: 'La ville du futur parée de spectaculaires lumières festives et événements', de: 'Die Stadt der Zukunft mit spektakulären Festlichtern und Veranstaltungen geschmückt', es: 'La ciudad del futuro adornada con espectaculares luces festivas y eventos', ru: 'Город будущего, украшенный праздничными огнями и событиями', zh: '装点节日盛装的未来之城——灯光与活动交相辉映' },
    },
    bangkok: {
      weatherEmoji: '🌤️',
      weatherTag: { ar: 'موسم جاف بارد', en: 'Cool Dry Season', tr: 'Serin Kuru Sezon', fr: 'Saison Fraîche Sèche', de: 'Kühle Trockenzeit', es: 'Temporada Fresca y Seca', ru: 'Прохладный сухой сезон', zh: '凉爽干燥季节' },
      description: { ar: 'أفضل وقت لاستكشاف المعابد الذهبية والأسواق العائمة والطبخ المذهل', en: 'The best time to explore golden temples, floating markets and incredible street food', tr: 'Altın tapınakları, yüzen pazarları ve inanılmaz sokak yemeklerini keşfetmek için en iyi zaman', fr: 'Le meilleur moment pour explorer temples dorés, marchés flottants et street food incroyable', de: 'Die beste Zeit, goldene Tempel, schwimmende Märkte und Street Food zu erkunden', es: 'El mejor momento para explorar templos dorados, mercados flotantes y street food increíble', ru: 'Лучшее время для исследования золотых храмов, плавучих рынков и уличной еды', zh: '探索金色寺庙、水上市场和街头美食的最佳时节' },
    },
    'kuala-lumpur': {
      weatherEmoji: '🏙️',
      weatherTag: { ar: 'جو معتدل ممتع', en: 'Mild & Pleasant', tr: 'Ilık ve Güzel', fr: 'Doux et Agréable', de: 'Mild und Angenehm', es: 'Suave y Agradable', ru: 'Мягкий и приятный', zh: '温和宜人' },
      description: { ar: 'برج بتروناس يتألق فوق أفق مذهل بأسعار في متناول الجميع', en: 'Petronas Twin Towers gleam over a vibrant city with unbeatable value', tr: 'Petronas Kuleleri, rakipsiz değerli canlı bir şehrin üzerinde parlıyor', fr: 'Les Tours Petronas brillent sur une ville vibrante au rapport qualité-prix imbattable', de: 'Petronas Towers glänzen über einer lebhaften Stadt mit unschlagbarem Preis-Leistungs-Verhältnis', es: 'Las Torres Petronas brillan sobre una ciudad vibrante con un valor inmejorable', ru: 'Башни Петронас сверкают над оживлённым городом с непревзойдённым соотношением цены и качества', zh: '双子塔在充满活力的城市上方闪耀，性价比无与伦比' },
    },
  },
  spring: {
    paris: {
      weatherEmoji: '🌸',
      weatherTag: { ar: 'موسم الأزهار', en: 'Bloom Season', tr: 'Çiçek Sezonu', fr: 'Saison des Fleurs', de: 'Blütezeit', es: 'Temporada en Flor', ru: 'Сезон цветения', zh: '花开季节' },
      description: { ar: 'باريس في أبهى صورها — أزهار الكرز والكافيهات المفتوحة وجسور السين', en: 'Paris at its most beautiful — cherry blossoms, open terraces and the Seine', tr: 'Paris en güzel halinde — kiraz çiçekleri, açık teraslar ve Sen Nehri', fr: 'Paris dans toute sa splendeur — fleurs de cerisier, terrasses ouvertes et la Seine', de: 'Paris von seiner schönsten Seite — Kirschblüten, offene Terrassen und die Seine', es: 'París en su máximo esplendor — cerezos en flor, terrazas abiertas y el Sena', ru: 'Париж в своей красе — сакура, открытые террасы и Сена', zh: '巴黎最美时刻——樱花、露台和塞纳河' },
    },
    istanbul: {
      weatherEmoji: '🌷',
      weatherTag: { ar: 'مهرجان التوليب', en: 'Tulip Festival', tr: 'Lale Festivali', fr: 'Festival des Tulipes', de: 'Tulpenfestival', es: 'Festival de Tulipanes', ru: 'Фестиваль тюльпанов', zh: '郁金香节' },
      description: { ar: 'المدينة الواقعة بين قارتين تتزهر بملايين التوليب في أبريل', en: 'The city bridging two continents blooms with millions of tulips in April', tr: 'İki kıtayı birleştiren şehir Nisan\'da milyonlarca laleyle çiçek açıyor', fr: 'La ville entre deux continents fleurit avec des millions de tulipes en avril', de: 'Die Stadt zwischen zwei Kontinenten erblüht im April mit Millionen Tulpen', es: 'La ciudad que une dos continentes florece con millones de tulipanes en abril', ru: 'Город, соединяющий два континента, расцветает миллионами тюльпанов в апреле', zh: '连接两大洲的城市在四月盛开着数百万朵郁金香' },
    },
    rome: {
      weatherEmoji: '☀️',
      weatherTag: { ar: 'ربيع دافئ', en: 'Warm Spring', tr: 'Sıcak İlkbahar', fr: 'Printemps Chaud', de: 'Warmer Frühling', es: 'Primavera Cálida', ru: 'Тёплая весна', zh: '温暖的春天' },
      description: { ar: 'المدينة الأبدية تستقبل الربيع بمهرجانات وازدهار روماني أصيل', en: 'The Eternal City welcomes spring with festivals and authentic Roman flair', tr: 'Ebedi Şehir, festivallerle ve özgün Roma cazibesıyla baharı karşılıyor', fr: 'La Ville Éternelle accueille le printemps avec festivals et charme romain authentique', de: 'Die Ewige Stadt begrüßt den Frühling mit Festivals und authentischem römischen Flair', es: 'La Ciudad Eterna da la bienvenida a la primavera con festivales y auténtico encanto romano', ru: 'Вечный город встречает весну фестивалями и подлинным римским колоритом', zh: '永恒之城以节日和正宗罗马风情迎接春天' },
    },
    bali: {
      weatherEmoji: '🌿',
      weatherTag: { ar: 'موسم جاف مثالي', en: 'Ideal Dry Season', tr: 'İdeal Kuru Sezon', fr: 'Saison Sèche Idéale', de: 'Ideale Trockenzeit', es: 'Temporada Seca Ideal', ru: 'Идеальный сухой сезон', zh: '理想旱季' },
      description: { ar: 'الغابات الخضراء والحقول المدرجة في ذروة جمالها قبل الأمطار', en: 'Lush green forests and terraced rice fields at their absolute best', tr: 'Yemyeşil ormanlar ve pirinç tarlaları en güzel halinde', fr: 'Forêts luxuriantes et rizières en terrasses à leur apogée absolue', de: 'Üppige Wälder und terrassenförmige Reisfelder in ihrer absoluten Bestform', es: 'Bosques exuberantes y campos de arroz en terrazas en su mejor momento absoluto', ru: 'Пышные леса и рисовые террасы в своём абсолютном лучшем виде', zh: '郁郁葱葱的森林和梯田稻田处于最佳状态' },
    },
    london: {
      weatherEmoji: '🌷',
      weatherTag: { ar: 'لندن في الربيع', en: 'London Spring', tr: 'Londra Baharı', fr: 'Printemps Londonien', de: 'Londoner Frühling', es: 'Primavera Londinense', ru: 'Лондонская весна', zh: '伦敦之春' },
      description: { ar: 'الحدائق الملكية تتفتح والشوارع تنبض بالحياة مع طقس معتدل رائع', en: 'Royal gardens bloom and the streets buzz with life in glorious mild weather', tr: 'Kraliyet bahçeleri çiçek açıyor ve sokaklar muhteşem ılıman havada hayat buluyor', fr: 'Les jardins royaux s\'épanouissent et les rues bourdonnent de vie sous un doux soleil', de: 'Königliche Gärten blühen und Straßen summen vor Leben bei herrlichem Wetter', es: 'Los jardines reales florecen y las calles vibran de vida con un tiempo suave glorioso', ru: 'Королевские сады цветут, а улицы оживают в прекрасную мягкую погоду', zh: '皇家花园盛开，街道在温和天气中生机勃勃' },
    },
    tokyo: {
      weatherEmoji: '🌸',
      weatherTag: { ar: 'أزهار الكرز', en: 'Cherry Blossoms', tr: 'Kiraz Çiçekleri', fr: 'Fleurs de Cerisier', de: 'Kirschblüten', es: 'Flores de Cerezo', ru: 'Цветение сакуры', zh: '樱花盛开' },
      description: { ar: 'أزهار الكرز تحوّل طوكيو إلى تحفة فنية وردية لا تُنسى', en: 'Cherry blossoms transform Tokyo into an unforgettable pink masterpiece', tr: 'Kiraz çiçekleri Tokyo\'yu unutulmaz pembe bir şahesere dönüştürüyor', fr: 'Les fleurs de cerisier transforment Tokyo en un chef-d\'œuvre rose inoubliable', de: 'Kirschblüten verwandeln Tokio in ein unvergessliches rosa Meisterwerk', es: 'Los cerezos en flor transforman Tokio en una obra maestra rosa inolvidable', ru: 'Цветение сакуры превращает Токио в незабываемый розовый шедевр', zh: '樱花将东京变成令人难忘的粉色杰作' },
    },
  },
  summer: {
    maldives: {
      weatherEmoji: '🏖️',
      weatherTag: { ar: 'عروض الصيف', en: 'Summer Deals', tr: 'Yaz İndirimleri', fr: 'Offres Estivales', de: 'Sommerangebote', es: 'Ofertas de Verano', ru: 'Летние предложения', zh: '夏季优惠' },
      description: { ar: 'أسعار خاصة مع مياه دافئة وشروق شمس لا يُنسى فوق المحيط', en: 'Special prices with warm waters and unforgettable sunsets over the ocean', tr: 'Sıcak sularla ve okyanus üzerinde unutulmaz günbatımlarıyla özel fiyatlar', fr: 'Prix spéciaux avec eaux chaudes et couchers de soleil inoubliables sur l\'océan', de: 'Sonderpreise mit warmem Wasser und unvergesslichen Sonnenuntergängen über dem Ozean', es: 'Precios especiales con aguas cálidas y puestas de sol inolvidables sobre el océano', ru: 'Специальные цены с тёплыми водами и незабываемыми закатами над океаном', zh: '特惠价格，温暖海水与海洋上难忘的日落' },
    },
    bali: {
      weatherEmoji: '☀️',
      weatherTag: { ar: 'ذروة الموسم الجاف', en: 'Dry Season Peak', tr: 'Kuru Sezon Zirvesi', fr: 'Pic de Saison Sèche', de: 'Trockenzeit-Höhepunkt', es: 'Pico de Temporada Seca', ru: 'Пик сухого сезона', zh: '旱季高峰' },
      description: { ar: 'أجمل فترة لاكتشاف شواطئ بالي وغروبها الأسطوري والحياة الليلية', en: 'The finest time to discover Bali\'s beaches, legendary sunsets and nightlife', tr: 'Bali\'nin plajlarını, efsanevi günbatımlarını ve gece hayatını keşfetmek için en iyi zaman', fr: 'Le meilleur moment pour découvrir les plages, couchers de soleil légendaires et la nuit de Bali', de: 'Die beste Zeit, Balis Strände, legendäre Sonnenuntergänge und Nachtleben zu entdecken', es: 'El mejor momento para descubrir las playas, puestas de sol legendarias y vida nocturna de Bali', ru: 'Лучшее время для открытия пляжей, легендарных закатов и ночной жизни Бали', zh: '探索巴厘岛海滩、传奇日落和夜生活的最佳时节' },
    },
    istanbul: {
      weatherEmoji: '🌞',
      weatherTag: { ar: 'ذروة الصيف', en: 'Summer Peak', tr: 'Yaz Zirvesi', fr: 'Apogée de l\'Été', de: 'Sommer-Höhepunkt', es: 'Pico de Verano', ru: 'Летний пик', zh: '夏日高峰' },
      description: { ar: 'الأسواق العريقة والبوسفور اللامع في أوج جمالهما الصيفي', en: 'Ancient bazaars and the glittering Bosphorus at the height of summer glory', tr: 'Antik çarşılar ve parlak Boğaz, yaz ihtişamının zirvesinde', fr: 'Bazars anciens et Bosphore scintillant à l\'apogée de la gloire estivale', de: 'Antike Basare und glitzernder Bosporus auf dem Höhepunkt des Sommerruhms', es: 'Bazares antiguos y el reluciente Bósforo en el apogeo del esplendor veraniego', ru: 'Древние базары и сверкающий Босфор в апогее летнего великолепия', zh: '古老集市和波光粼粼的博斯普鲁斯海峡在夏日荣光的顶峰' },
    },
    london: {
      weatherEmoji: '🌞',
      weatherTag: { ar: 'أيام طويلة مشمسة', en: 'Long Sunny Days', tr: 'Uzun Güneşli Günler', fr: 'Longues Journées Ensoleillées', de: 'Lange Sonnige Tage', es: 'Días Largos y Soleados', ru: 'Долгие солнечные дни', zh: '漫长阳光天' },
      description: { ar: 'مهرجانات في الهواء الطلق وحدائق ملكية خضراء تحت شمس لندن الصيفية', en: 'Open-air festivals and lush royal parks under London\'s generous summer sun', tr: 'Londra\'nın cömert yaz güneşi altında açık hava festivalleri ve yemyeşil kraliyet parkları', fr: 'Festivals en plein air et parcs royaux luxuriants sous le généreux soleil estival londonien', de: 'Open-Air-Festivals und üppige königliche Parks unter Londons großzügiger Sommersonne', es: 'Festivales al aire libre y exuberantes parques reales bajo el generoso sol veraniego londinense', ru: 'Фестивали на открытом воздухе и пышные королевские парки под щедрым лондонским летним солнцем', zh: '伦敦慷慨夏日阳光下的露天节日和郁郁葱葱的皇家公园' },
    },
    'new-york': {
      weatherEmoji: '🗽',
      weatherTag: { ar: 'صيف المدينة', en: 'City Summer Vibes', tr: 'Şehir Yaz Havası', fr: 'Ambiance Estivale Urbaine', de: 'Städtisches Sommer-Feeling', es: 'Vibras Veraniegas Urbanas', ru: 'Городское летнее настроение', zh: '城市夏日氛围' },
      description: { ar: 'المدينة التي لا تنام تبلغ ذروة نشاطها مع مهرجانات سنترال بارك وبرودواي', en: 'The city that never sleeps peaks with Central Park concerts and Broadway shows', tr: 'Hiç uyumayan şehir, Central Park konserleri ve Broadway gösterileriyle doruğa ulaşıyor', fr: 'La ville qui ne dort jamais atteint son apogée avec concerts de Central Park et Broadway', de: 'Die Stadt, die niemals schläft, erreicht mit Central Park-Konzerten und Broadway-Shows ihren Höhepunkt', es: 'La ciudad que nunca duerme alcanza su cima con conciertos en Central Park y shows de Broadway', ru: 'Город, который никогда не спит, достигает пика с концертами в Центральном парке и Бродвеем', zh: '不夜城以中央公园音乐会和百老汇演出达到顶峰' },
    },
    rome: {
      weatherEmoji: '🍕',
      weatherTag: { ar: 'لا دولتشي إستاتي', en: 'La Dolce Estate', tr: 'La Dolce Estate', fr: 'La Dolce Estate', de: 'La Dolce Estate', es: 'La Dolce Estate', ru: 'La Dolce Estate', zh: '意式甜蜜夏日' },
      description: { ar: 'جلسات في المطاعم الخارجية وليالٍ رومانية مضيئة تحت النجوم', en: 'Vibrant outdoor dining and magical Roman evenings lit by a thousand candles', tr: 'Canlı açık hava yemekleri ve bin mum ışığıyla aydınlatılan büyülü Roma geceleri', fr: 'Restauration animée en plein air et soirées romaines magiques éclairées par mille bougies', de: 'Lebhaftes Freiluftdining und magische römische Abende, beleuchtet von tausend Kerzen', es: 'Animada gastronomía al aire libre y mágicas noches romanas iluminadas por mil velas', ru: 'Оживлённые ужины на воздухе и волшебные римские вечера при тысяче свечей', zh: '充满活力的户外餐饮和千烛照耀的魔幻罗马夜晚' },
    },
  },
  autumn: {
    tokyo: {
      weatherEmoji: '🍂',
      weatherTag: { ar: 'أوراق الخريف', en: 'Autumn Foliage', tr: 'Sonbahar Yaprakları', fr: 'Feuillage d\'Automne', de: 'Herbstlaub', es: 'Follaje Otoñal', ru: 'Осенняя листва', zh: '秋日红叶' },
      description: { ar: 'الحدائق اليابانية تتحول إلى لوحات حمراء وبرتقالية لا تُنسى', en: 'Japanese gardens transform into breathtaking red and amber canvases', tr: 'Japon bahçeleri nefes kesen kırmızı ve kehribar tuvallere dönüşüyor', fr: 'Les jardins japonais se transforment en toiles rouges et ambrées époustouflantes', de: 'Japanische Gärten verwandeln sich in atemberaubende rot-bernsteinfarbene Leinwände', es: 'Los jardines japoneses se transforman en lienzos rojos y ámbar impresionantes', ru: 'Японские сады превращаются в захватывающие красно-янтарные полотна', zh: '日本庭园化为令人叹为观止的红色与琥珀色画卷' },
    },
    istanbul: {
      weatherEmoji: '🍁',
      weatherTag: { ar: 'خريف ذهبي', en: 'Golden Autumn', tr: 'Altın Sonbahar', fr: 'Automne Doré', de: 'Goldener Herbst', es: 'Otoño Dorado', ru: 'Золотая осень', zh: '金色秋天' },
      description: { ar: 'إسطنبول الخريفية في أجمل صورها — أسواق وشاي تركي وأجواء دافئة', en: 'Istanbul in autumn at its most beautiful — bazaars, Turkish tea and warm vibes', tr: 'Sonbaharda İstanbul en güzel halinde — çarşılar, Türk çayı ve sıcak atmosfer', fr: 'Istanbul en automne à son plus beau — bazars, thé turc et ambiances chaleureuses', de: 'Istanbul im Herbst von seiner schönsten Seite — Basare, türkischer Tee und warme Atmosphäre', es: 'Estambul en otoño en su mayor esplendor — bazares, té turco y ambientes cálidos', ru: 'Стамбул осенью в своей красоте — базары, турецкий чай и тёплая атмосфера', zh: '秋日伊斯坦布尔最美——集市、土耳其茶与温暖气息' },
    },
    rome: {
      weatherEmoji: '🌤️',
      weatherTag: { ar: 'مناخ خريفي مثالي', en: 'Perfect Autumn Climate', tr: 'Mükemmel Sonbahar İklimi', fr: 'Climat Automnal Parfait', de: 'Perfektes Herbstklima', es: 'Clima Otoñal Perfecto', ru: 'Идеальный осенний климат', zh: '完美秋日气候' },
      description: { ar: 'روما بدون حرارة الصيف — الوقت المثالي لاستكشاف الآثار والمتاحف', en: 'Rome without summer heat — the perfect time for ancient ruins and museums', tr: 'Yaz sıcağı olmadan Roma — antik harabeler ve müzeler için mükemmel zaman', fr: 'Rome sans la chaleur estivale — le moment idéal pour les ruines et musées', de: 'Rom ohne Sommerhitze — die perfekte Zeit für antike Ruinen und Museen', es: 'Roma sin el calor veraniego — el momento perfecto para ruinas antiguas y museos', ru: 'Рим без летней жары — идеальное время для древних руин и музеев', zh: '没有夏日炎热的罗马——探索古迹和博物馆的完美时机' },
    },
    cairo: {
      weatherEmoji: '🏛️',
      weatherTag: { ar: 'موسم السياحة', en: 'Tourism Season', tr: 'Turizm Sezonu', fr: 'Saison Touristique', de: 'Tourismussaison', es: 'Temporada Turística', ru: 'Туристический сезон', zh: '旅游旺季' },
      description: { ar: 'الأهرامات والتاريخ الفرعوني في ذروة جمالهم مع الطقس المعتدل', en: 'The Pyramids and pharaonic wonders shine in comfortable autumn temperatures', tr: 'Piramitler ve firavun harikaları, rahat sonbahar sıcaklıklarında parlıyor', fr: 'Les Pyramides et merveilles pharaoniques brillent par des températures automnales confortables', de: 'Die Pyramiden und pharaonische Wunder glänzen bei angenehmen Herbsttemperaturen', es: 'Las Pirámides y maravillas faraónicas brillan con agradables temperaturas otoñales', ru: 'Пирамиды и фараоновские чудеса сияют при комфортных осенних температурах', zh: '金字塔与法老奇迹在舒适的秋日气温中熠熠生辉' },
    },
    'new-york': {
      weatherEmoji: '🍂',
      weatherTag: { ar: 'موسم الأوراق الذهبية', en: 'Fall Foliage Season', tr: 'Sonbahar Yaprak Mevsimi', fr: 'Saison du Feuillage', de: 'Herbstlaubsaison', es: 'Temporada de Follaje Otoñal', ru: 'Сезон осенней листвы', zh: '秋叶季节' },
      description: { ar: 'سنترال بارك يتحول إلى بحر من الألوان الخريفية الذهبية الساحرة', en: 'Central Park transforms into a breathtaking sea of golden autumn colors', tr: 'Central Park, nefes kesen altın sonbahar renklerinden oluşan bir denize dönüşüyor', fr: 'Central Park se transforme en une mer époustouflante de couleurs automnales dorées', de: 'Der Central Park verwandelt sich in ein atemberaubendes Meer goldener Herbstfarben', es: 'Central Park se transforma en un impresionante mar de colores otoñales dorados', ru: 'Центральный парк превращается в захватывающее море золотых осенних красок', zh: '中央公园化为令人叹为观止的金色秋叶海洋' },
    },
    bali: {
      weatherEmoji: '🌴',
      weatherTag: { ar: 'موسم الهدوء', en: 'Shoulder Season', tr: 'Omuz Sezonu', fr: 'Basse Saison', de: 'Nebensaison', es: 'Temporada Baja', ru: 'Межсезонье', zh: '淡旺季交替' },
      description: { ar: 'أسعار أقل وضيوف أقل مع طبيعة خضراء زاهية بعد موسم الأمطار', en: 'Lower prices, fewer crowds and lush green nature after the monsoon rains', tr: 'Muson yağmurlarından sonra düşük fiyatlar, daha az kalabalık ve gür yeşil doğa', fr: 'Prix réduits, moins de foule et nature verdoyante après les pluies de mousson', de: 'Niedrigere Preise, weniger Menschenmassen und üppige Natur nach dem Monsunregen', es: 'Precios más bajos, menos aglomeraciones y naturaleza exuberante tras las lluvias monzónicas', ru: 'Более низкие цены, меньше толп и пышная природа после муссонных дождей', zh: '季风雨后价格更低、人潮更少、绿意盎然的大自然' },
    },
  },
};

// Month-by-month data (0 = January, 11 = December)
export const MONTH_DATA: MonthEntry[] = [
  { season: 'winter', slugs: ['maldives', 'dubai', 'bangkok', 'singapore', 'tokyo', 'kuala-lumpur'] },
  { season: 'winter', slugs: ['dubai', 'maldives', 'singapore', 'bangkok', 'kuala-lumpur', 'tokyo'] },
  { season: 'spring', slugs: ['paris', 'istanbul', 'rome', 'bali', 'london', 'tokyo'] },
  { season: 'spring', slugs: ['istanbul', 'tokyo', 'paris', 'rome', 'london', 'bali'] },
  { season: 'spring', slugs: ['rome', 'paris', 'london', 'istanbul', 'bali', 'tokyo'] },
  { season: 'summer', slugs: ['maldives', 'bali', 'istanbul', 'london', 'new-york', 'rome'] },
  { season: 'summer', slugs: ['bali', 'maldives', 'istanbul', 'new-york', 'london', 'rome'] },
  { season: 'summer', slugs: ['bali', 'istanbul', 'london', 'new-york', 'maldives', 'rome'] },
  { season: 'autumn', slugs: ['tokyo', 'istanbul', 'rome', 'cairo', 'new-york', 'bali'] },
  { season: 'autumn', slugs: ['tokyo', 'istanbul', 'cairo', 'rome', 'new-york', 'bali'] },
  { season: 'autumn', slugs: ['cairo', 'tokyo', 'istanbul', 'bali', 'new-york', 'rome'] },
  { season: 'winter', slugs: ['maldives', 'dubai', 'singapore', 'bangkok', 'tokyo', 'kuala-lumpur'] },
];

export function getSeasonalDestinations(month: number): SeasonalDestination[] {
  const entry = MONTH_DATA[month];
  if (!entry) return [];
  const { season, slugs } = entry;
  const flavors = SEASONAL_FLAVOR[season] ?? {};
  return slugs
    .filter((slug) => DEST_INFO[slug] && flavors[slug])
    .map((slug) => ({ ...DEST_INFO[slug], ...flavors[slug] }));
}

export const SEASON_LABEL: Record<Season, LocalizedText> = {
  winter: { ar: 'الشتاء', en: 'Winter', tr: 'Kış', fr: 'Hiver', de: 'Winter', es: 'Invierno', ru: 'Зима', zh: '冬季' },
  spring: { ar: 'الربيع', en: 'Spring', tr: 'İlkbahar', fr: 'Printemps', de: 'Frühling', es: 'Primavera', ru: 'Весна', zh: '春季' },
  summer: { ar: 'الصيف', en: 'Summer', tr: 'Yaz', fr: 'Été', de: 'Sommer', es: 'Verano', ru: 'Лето', zh: '夏季' },
  autumn: { ar: 'الخريف', en: 'Autumn', tr: 'Sonbahar', fr: 'Automne', de: 'Herbst', es: 'Otoño', ru: 'Осень', zh: '秋季' },
};
