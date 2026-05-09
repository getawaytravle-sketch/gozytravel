import { Router, type IRouter } from "express";
import { GetDestinationParams } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_DESTINATIONS = [
  {
    id: "dest-001",
    name: "الرياض",
    slug: "riyadh",
    country: "المملكة العربية السعودية",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?w=800&q=80",
    description: "عاصمة المملكة العربية السعودية تجمع بين التراث الأصيل والتطور العمراني المذهل — برج المملكة وحديقة الحيوان وأسواق التراث وأرقى المطاعم العالمية.",
    flightPrice: 199,
    currency: "USD",
    popular: true,
    highlights: ["برج المملكة", "حديقة الحيوان", "العليا ومركز الترفيه", "الدرعية التراثية", "أسواق الذهب"],
    bestTimeToVisit: "أكتوبر حتى مارس",
    climate: "صحراوي جاف، شتاء معتدل",
  },
  {
    id: "dest-002",
    name: "دبي",
    slug: "dubai",
    country: "الإمارات العربية المتحدة",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
    description: "مدينة الأحلام الحديثة — من أطول برج في العالم إلى سفاري الصحراء، تجمع دبي بين الطموح المستقبلي والتراث العربي الأصيل.",
    flightPrice: 299,
    currency: "USD",
    popular: true,
    highlights: ["برج خليفة", "نخلة جميرا", "دبي مول", "سفاري الصحراء", "دبي القديمة والأسواق"],
    bestTimeToVisit: "نوفمبر حتى أبريل",
    climate: "صحراوي، حار ومشمس",
  },
  {
    id: "dest-003",
    name: "إسطنبول",
    slug: "istanbul",
    country: "تركيا",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80",
    description: "مدينة تجمع بين قارتين — إسطنبول بتاريخها العريق ومساجدها الشامخة وأسواقها الملونة وطعامها اللذيذ وجهة لا تُنسى لكل عربي.",
    flightPrice: 280,
    currency: "USD",
    popular: true,
    highlights: ["آيا صوفيا", "السوق الكبير", "قصر توبقابي", "البوسفور", "منطقة السلطان أحمد"],
    bestTimeToVisit: "أبريل حتى أكتوبر",
    climate: "معتدل، أربعة فصول",
  },
  {
    id: "dest-004",
    name: "لندن",
    slug: "london",
    country: "المملكة المتحدة",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80",
    description: "عاصمة عالمية تجمع بين التاريخ الملكي والثقافة المعاصرة — استكشف المعالم الأيقونية والمتاحف العالمية والمطبخ الدولي المتنوع.",
    flightPrice: 350,
    currency: "USD",
    popular: true,
    highlights: ["بيغ بن", "برج لندن", "قصر باكنغهام", "المتحف البريطاني", "أكسفورد ستريت"],
    bestTimeToVisit: "يونيو حتى أغسطس",
    climate: "معتدل محيطي، ممطر",
  },
  {
    id: "dest-005",
    name: "جزر المالديف",
    slug: "maldives",
    country: "جزر المالديف",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80",
    description: "جنة المحيط الهندي — منازل عائمة فوق المياه الفيروزية الصافية، شعاب مرجانية رائعة، وهدوء لا مثيل له. الوجهة المثالية لشهر العسل.",
    flightPrice: 650,
    currency: "USD",
    popular: true,
    highlights: ["المنازل العائمة فوق الماء", "الغوص وركوب الأمواج", "الشعاب المرجانية", "الغروب الخلاب", "العزلة التامة"],
    bestTimeToVisit: "نوفمبر حتى أبريل",
    climate: "استوائي، دافئ ومشمس",
  },
  {
    id: "dest-006",
    name: "جدة",
    slug: "jeddah",
    country: "المملكة العربية السعودية",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&q=80",
    description: "بوابة الحرمين الشريفين وعروس البحر الأحمر — تاريخ عريق في البلد القديم وكورنيش بحري رائع وتجارة تقليدية وحداثة متجانسة.",
    flightPrice: 149,
    currency: "USD",
    popular: true,
    highlights: ["البلد القديم (يونسكو)", "كورنيش جدة", "نافورة الملك فهد", "سوق الجوهرة", "المول وترفيه"],
    bestTimeToVisit: "أكتوبر حتى فبراير",
    climate: "ساحلي رطب، دافئ طوال العام",
  },
  {
    id: "dest-007",
    name: "باريس",
    slug: "paris",
    country: "فرنسا",
    continent: "Europe",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
    description: "مدينة النور تسحر الزوار ببرج إيفل والمطبخ العالمي والأزياء الراقية والمتاحف الأسطورية على ضفاف نهر السين.",
    flightPrice: 380,
    currency: "USD",
    popular: true,
    highlights: ["برج إيفل", "متحف اللوفر", "كاتدرائية نوتردام", "مونمارتر", "قصر فرساي"],
    bestTimeToVisit: "أبريل حتى يونيو، سبتمبر حتى نوفمبر",
    climate: "معتدل، ربيع جميل",
  },
  {
    id: "dest-008",
    name: "أبوظبي",
    slug: "abudhabi",
    country: "الإمارات العربية المتحدة",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80",
    description: "عاصمة الإمارات تبهر بجامع الشيخ زايد الكبير وسباق الفورمولا 1 وجزيرة السعديات الثقافية وأرقى الفنادق العالمية.",
    flightPrice: 249,
    currency: "USD",
    popular: true,
    highlights: ["جامع الشيخ زايد", "حلبة الفورمولا 1", "جزيرة السعديات", "برج قصر الإمارات", "سوق الوطنية"],
    bestTimeToVisit: "نوفمبر حتى مارس",
    climate: "صحراوي، شتاء معتدل",
  },
  {
    id: "dest-009",
    name: "القاهرة",
    slug: "cairo",
    country: "مصر",
    continent: "Africa",
    image: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?w=800&q=80",
    description: "أم الدنيا وعاصمة الحضارات — الأهرامات الخالدة وأبو الهول الشهير والمتحف المصري وخان الخليلي التاريخي، مدينة تأسر قلبك للأبد.",
    flightPrice: 220,
    currency: "USD",
    popular: true,
    highlights: ["أهرامات الجيزة وأبو الهول", "المتحف المصري", "خان الخليلي", "قلعة صلاح الدين", "النيل والمراكب"],
    bestTimeToVisit: "أكتوبر حتى أبريل",
    climate: "صحراوي، شتاء معتدل وجميل",
  },
  {
    id: "dest-010",
    name: "طوكيو",
    slug: "tokyo",
    country: "اليابان",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    description: "عاصمة المستقبل — مزيج ساحر بين التقنية الأكثر تطوراً والتراث العريق، من معابد أساكوسا إلى ناطحات شينجوكو وزهر الكرز الرائع.",
    flightPrice: 580,
    currency: "USD",
    popular: true,
    highlights: ["برج طوكيو وسكاي تري", "حي شيبويا وشينجوكو", "معبد أساكوسا", "أكيهابارا", "جبل فوجي"],
    bestTimeToVisit: "مارس حتى مايو، سبتمبر حتى نوفمبر",
    climate: "معتدل، ربيع بديع وخريف ملون",
  },
  {
    id: "dest-011",
    name: "نيويورك",
    slug: "new-york",
    country: "الولايات المتحدة",
    continent: "North America",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80",
    description: "المدينة التي لا تنام أبداً — ناطحات السحاب الأيقونية، برودواي، سنترال بارك، وأفضل المطاعم والمتاحف في العالم في مدينة واحدة.",
    flightPrice: 450,
    currency: "USD",
    popular: true,
    highlights: ["تمثال الحرية", "سنترال بارك", "برودواي", "مانهاتن وتايمز سكوير", "متحف المتروبوليتان"],
    bestTimeToVisit: "أبريل حتى يونيو، سبتمبر حتى نوفمبر",
    climate: "معتدل قاري، أربعة فصول واضحة",
  },
  {
    id: "dest-012",
    name: "بالي",
    slug: "bali",
    country: "إندونيسيا",
    continent: "Asia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    description: "جزيرة الآلهة — طبيعة استوائية خلابة تتنفس بمعابد عريقة وحقول أرز خضراء وشواطئ فاخرة وشعاب مرجانية رائعة. الوجهة الأكثر سحراً.",
    flightPrice: 520,
    currency: "USD",
    popular: true,
    highlights: ["معبد تاناه لوت", "أوبود وحقول الأرز", "شاطئ سيمينياك", "كليف أولوواتو", "الغوص وركوب الأمواج"],
    bestTimeToVisit: "أبريل حتى أكتوبر",
    climate: "استوائي، موسم جاف ممتاز من أبريل إلى سبتمبر",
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
