'use client';

import { useQuery } from '@tanstack/react-query';
import { SearchBox } from '@/components/SearchBox';
import { DestinationCard } from '@/components/DestinationCard';
import { HotelCard } from '@/components/HotelCard';
import { ShieldCheck, Clock, CheckCircle2, Globe2, Plane, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useSubscribeNewsletter } from '@workspace/api-client-react';
import { SeasonalRecommendations } from '@/components/SeasonalRecommendations';
import { TrendingNow } from '@/components/TrendingNow';
import type { Hotel, Destination } from '@workspace/api-client-react/src/generated/api.schemas';

const LOCALE_DEST_ORDER: Record<string, string[]> = {
  ar: ['riyadh', 'jeddah', 'dubai', 'istanbul', 'cairo', 'maldives', 'abudhabi', 'paris'],
  en: ['london', 'paris', 'tokyo', 'dubai', 'new-york', 'bali', 'istanbul', 'maldives'],
  tr: ['istanbul', 'dubai', 'cairo', 'london', 'paris', 'bali', 'maldives', 'riyadh'],
  fr: ['paris', 'dubai', 'bali', 'london', 'istanbul', 'tokyo', 'cairo', 'maldives'],
  de: ['london', 'paris', 'dubai', 'istanbul', 'tokyo', 'bali', 'cairo', 'maldives'],
  es: ['dubai', 'bali', 'london', 'paris', 'tokyo', 'maldives', 'istanbul', 'cairo'],
  ru: ['istanbul', 'dubai', 'cairo', 'maldives', 'london', 'paris', 'tokyo', 'bali'],
  zh: ['tokyo', 'dubai', 'maldives', 'bali', 'singapore', 'london', 'paris', 'istanbul'],
};

const TESTIMONIALS = [
  { name: 'سارة الأحمد', location: 'الرياض، السعودية', initials: 'سا', color: 'bg-blue-500', rating: 5, text: 'تجربة حجز رائعة من البداية للنهاية! وجدت أفضل سعر لرحلتي إلى دبي وكان الدعم ممتازاً طوال الوقت. سأحجز دائماً من خلال Gozy Travel.', trip: 'الرياض → دبي' },
  { name: 'James Wilson', location: 'London, UK', initials: 'JW', color: 'bg-emerald-500', rating: 5, text: 'Booked a dream Maldives holiday for our anniversary. The price was unbeatable and everything was seamless. The concierge team went above and beyond!', trip: 'London → Maldives' },
  { name: 'Mehmet Yılmaz', location: 'İstanbul, Türkiye', initials: 'MY', color: 'bg-orange-500', rating: 5, text: 'Paris seyahatimi Gozy Travel üzerinden planladım. Fiyatlar çok uygundu ve her şey mükemmel organize edilmişti. Harika bir deneyimdi!', trip: 'İstanbul → Paris' },
  { name: 'María González', location: 'Madrid, España', initials: 'MG', color: 'bg-rose-500', rating: 5, text: '¡Increíble experiencia! Conseguí el mejor precio para Dubai y el servicio al cliente fue excepcional. ¡Totalmente recomendada!', trip: 'Madrid → Dubai' },
  { name: '陈伟', location: '北京，中国', initials: '陈', color: 'bg-purple-500', rating: 5, text: '通过Gozy Travel预订了东京之旅，价格非常实惠，服务周到。整个预订过程非常顺畅，强烈推荐！', trip: '北京 → 东京' },
  { name: 'Ahmed Hassan', location: 'Cairo, Egypt', initials: 'AH', color: 'bg-teal-500', rating: 5, text: 'Best travel platform I have used. Booked Istanbul trip with amazing hotel deal. Customer support was available 24/7 and resolved all my queries instantly.', trip: 'Cairo → Istanbul' },
];

function TestimonialsSection() {
  const t = useTranslations('testimonials');
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="py-20 bg-muted/20 border-y border-border overflow-hidden">
      <div className="container mx-auto px-4 mb-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{t('title')}</h2>
          <p className="text-muted-foreground text-lg">{t('subtitle')}</p>
        </div>
      </div>
      <div className="relative w-full">
        <div className="flex gap-5 w-max"
          style={{ animation: `marquee-${isRTL ? 'rtl' : 'ltr'} 45s linear infinite` }}>
          {doubled.map((review, i) => (
            <div key={i} className="w-80 shrink-0 bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-11 h-11 rounded-full ${review.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>{review.initials}</div>
                <div>
                  <div className="font-semibold text-sm">{review.name}</div>
                  <div className="text-xs text-muted-foreground">{review.location}</div>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: review.rating }).map((_, s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{review.text}</p>
              <div className="mt-4 pt-3 border-t border-border/50">
                <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">{review.trip}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 start-0 w-20 bg-gradient-to-r from-muted/20 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 end-0 w-20 bg-gradient-to-l from-muted/20 to-transparent pointer-events-none z-10" />
      </div>
      <style jsx>{`
        @keyframes marquee-ltr { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes marquee-rtl { from { transform: translateX(-50%); } to { transform: translateX(0); } }
      `}</style>
    </section>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

export function HomeClient() {
  const subscribe = useSubscribeNewsletter();
  const [email, setEmail] = useState('');
  const locale = useLocale();
  const tHero = useTranslations('hero');
  const tHome = useTranslations('home');
  const tNL = useTranslations('newsletter');

  const { data: destinations, isLoading: destLoading } = useQuery<Destination[]>({
    queryKey: ['destinations', 'popular', locale],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/popular?lang=${locale}`);
      if (!res.ok) throw new Error('Failed to load destinations');
      return res.json();
    },
  });

  const { data: hotels, isLoading: hotelsLoading } = useQuery<Hotel[]>({
    queryKey: ['hotels', 'trending', locale],
    queryFn: async () => {
      const res = await fetch(`/api/hotels/trending?lang=${locale}`);
      if (!res.ok) throw new Error('Failed to load hotels');
      return res.json();
    },
  });

  const sortedDestinations = useMemo(() => {
    if (!destinations || destinations.length === 0) return [];
    const order = LOCALE_DEST_ORDER[locale] ?? LOCALE_DEST_ORDER.en;
    return [...destinations].sort((a, b) => {
      const ia = order.indexOf(a.slug);
      const ib = order.indexOf(b.slug);
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [destinations, locale]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    subscribe.mutate({ data: { email } }, {
      onSuccess: () => { toast.success(tNL('success')); setEmail(''); },
      onError: () => { toast.error('Error. Please try again.'); }
    });
  };

  const features = [
    { icon: ShieldCheck, title: tHome('bestPrice'), desc: tHome('bestPriceDesc') },
    { icon: Clock, title: tHome('support24'), desc: tHome('support24Desc') },
    { icon: CheckCircle2, title: tHome('easyCancel'), desc: tHome('easyCancelDesc') },
    { icon: Globe2, title: tHome('trustedPartners'), desc: tHome('trustedPartnersDesc') },
  ];

  const displayedDestinations = sortedDestinations.slice(0, 8);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative w-full min-h-[700px] flex items-center justify-center py-20">
        <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1600&q=80)' }}>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/75 via-blue-900/55 to-blue-950/40" />
        </div>
        <div className="container relative z-10 mx-auto px-4 flex flex-col items-center">
          <motion.div initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}
            className="text-center mb-10 max-w-3xl">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-5 leading-tight">{tHero('title')}</h1>
            <p className="text-lg md:text-xl text-blue-100/90 font-medium max-w-2xl mx-auto">{tHero('subtitle')}</p>
          </motion.div>
          <div className="w-full max-w-4xl"><SearchBox /></div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{tHome('popularDests')}</h2>
              <p className="text-muted-foreground text-lg">{tHome('popularDestsSubtitle')}</p>
            </div>
            <Button variant="ghost" className="hidden md:flex text-primary font-semibold" asChild>
              <Link href="/destinations">{tHome('viewAll')} →</Link>
            </Button>
          </div>

          {destLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-full h-[280px] rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              {displayedDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </motion.div>
          )}

          <div className="flex justify-center mt-10 md:hidden">
            <Button variant="outline" className="text-primary border-primary/30" asChild>
              <Link href="/destinations">{tHome('viewAll')}</Link>
            </Button>
          </div>
        </div>
      </section>

      <SeasonalRecommendations />

      <TrendingNow />

      {/* Why Choose */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{tHome('whyChoose')}</h2>
            <p className="text-muted-foreground text-lg">{tHome('whyChooseSubtitle')}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="bg-card p-6 rounded-2xl border border-border text-center flex flex-col items-center hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-5">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection />

      {/* Trending Hotels */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{tHome('trendingHotels')}</h2>
            <p className="text-muted-foreground text-lg">{tHome('trendingHotelsSubtitle')}</p>
          </div>
          {hotelsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-full h-[360px] rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
              variants={stagger}
              initial="hidden"
              animate="show"
            >
              {hotels?.slice(0, 6).map((hotel) => (
                <motion.div key={hotel.id} variants={fadeUp} className="h-full">
                  <HotelCard hotel={hotel} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute top-0 end-0 -translate-y-12 translate-x-1/3 opacity-15"><Plane className="w-96 h-96 text-white" /></div>
        <div className="absolute bottom-0 start-0 translate-y-1/3 -translate-x-1/4 opacity-10"><Globe2 className="w-[500px] h-[500px] text-white" /></div>
        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center text-primary-foreground">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6">{tNL('title')}</h2>
            <p className="text-primary-foreground/80 text-lg mb-10 leading-relaxed">{tNL('subtitle')}</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input type="email" placeholder={tNL('placeholder')}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-14 px-6 rounded-xl focus-visible:ring-white/50 flex-1"
                value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" />
              <Button type="submit" size="lg" className="h-14 px-8 rounded-xl bg-white text-primary hover:bg-white/90 font-bold whitespace-nowrap shrink-0" disabled={subscribe.isPending}>
                {subscribe.isPending ? tNL('subscribing') : tNL('subscribe')}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
