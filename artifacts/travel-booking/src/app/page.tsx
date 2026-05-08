'use client';

import { useGetPopularDestinations, useGetTrendingHotels, useSubscribeNewsletter } from '@workspace/api-client-react';
import { SearchBox } from '@/components/SearchBox';
import { DestinationCard } from '@/components/DestinationCard';
import { HotelCard } from '@/components/HotelCard';
import { ShieldCheck, Clock, CheckCircle2, Globe2, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HomeClient() {
  const { data: destinations, isLoading: destLoading } = useGetPopularDestinations();
  const { data: hotels, isLoading: hotelsLoading } = useGetTrendingHotels();
  const subscribe = useSubscribeNewsletter();
  const [email, setEmail] = useState('');
  const { t } = useLanguage();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    subscribe.mutate({ data: { email } }, {
      onSuccess: () => {
        toast.success(t('subscribe_success') || 'تم الاشتراك بنجاح!');
        setEmail('');
      },
      onError: () => {
        toast.error('حدث خطأ. يرجى المحاولة مرة أخرى.');
      }
    });
  };

  const features = [
    { icon: ShieldCheck, title: t('best_price'), desc: t('best_price_desc') },
    { icon: Clock, title: t('support_24'), desc: t('support_24_desc') },
    { icon: CheckCircle2, title: t('easy_cancel'), desc: t('easy_cancel_desc') },
    { icon: Globe2, title: t('trusted_partners'), desc: t('trusted_partners_desc') },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full h-[88vh] min-h-[620px] flex items-center justify-center pt-16">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1600&q=80)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/70 via-blue-900/45 to-background/95" />
        </div>

        <div className="container relative z-10 mx-auto px-4 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="text-center mb-10 max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-5 leading-tight">
              {t('hero_title').split(' ').map((word, i) => (
                i === 1
                  ? <span key={i} className="text-sky-300"> {word} </span>
                  : <span key={i}>{word} </span>
              ))}
            </h1>
            <p className="text-lg md:text-xl text-blue-100/90 font-medium max-w-2xl mx-auto">
              {t('hero_subtitle')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="w-full max-w-4xl"
          >
            <SearchBox />
          </motion.div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{t('popular_destinations')}</h2>
              <p className="text-muted-foreground text-lg">{t('popular_destinations_sub')}</p>
            </div>
            <Button variant="ghost" className="hidden md:flex text-primary hover:text-primary/80">{t('view_all')}</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {destLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-full h-[300px] rounded-2xl bg-muted animate-pulse" />
              ))
              : destinations?.slice(0, 8).map((dest, i) => (
                <motion.div
                  key={dest.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                >
                  <DestinationCard destination={dest} />
                </motion.div>
              ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{t('why_choose')}</h2>
            <p className="text-muted-foreground text-lg">{t('why_choose_sub')}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-6 rounded-2xl border border-border text-center flex flex-col items-center hover:shadow-md transition-shadow"
              >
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

      {/* Trending Hotels */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{t('trending_hotels')}</h2>
              <p className="text-muted-foreground text-lg">{t('trending_hotels_sub')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {hotelsLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-full h-[400px] rounded-2xl bg-muted animate-pulse" />
              ))
              : hotels?.slice(0, 6).map((hotel, i) => (
                <motion.div
                  key={hotel.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="h-full"
                >
                  <HotelCard hotel={hotel} />
                </motion.div>
              ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute top-0 end-0 -translate-y-12 translate-x-1/3 opacity-15">
          <Plane className="w-96 h-96 text-white" />
        </div>
        <div className="absolute bottom-0 start-0 translate-y-1/3 -translate-x-1/4 opacity-10">
          <Globe2 className="w-[500px] h-[500px] text-white" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center text-primary-foreground">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6">{t('unlock_deals')}</h2>
            <p className="text-primary-foreground/80 text-lg mb-10 leading-relaxed">
              {t('newsletter_sub')}
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder={t('email_placeholder')}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-14 px-6 rounded-xl focus-visible:ring-white/50 flex-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
              />
              <Button type="submit" size="lg" className="h-14 px-8 rounded-xl bg-white text-primary hover:bg-white/90 font-bold whitespace-nowrap shrink-0" disabled={subscribe.isPending}>
                {subscribe.isPending ? t('subscribing') : t('subscribe')}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
