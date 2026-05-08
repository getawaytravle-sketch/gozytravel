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

export default function HomeClient() {
  const { data: destinations, isLoading: destLoading } = useGetPopularDestinations();
  const { data: hotels, isLoading: hotelsLoading } = useGetTrendingHotels();
  const subscribe = useSubscribeNewsletter();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    subscribe.mutate({ data: { email } }, {
      onSuccess: () => {
        toast.success("Successfully subscribed to newsletter!");
        setEmail('');
      },
      onError: () => {
        toast.error("Failed to subscribe. Please try again.");
      }
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full h-[85vh] min-h-[600px] flex items-center justify-center pt-16">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/hero-bg.jpg)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/60 via-blue-900/40 to-background/90" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10 max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
              Find Your <span className="text-sky-300">Perfect Journey</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100/90 font-medium">
              Discover extraordinary destinations, exclusive flight deals, and luxury accommodations curated just for you.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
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
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">Popular Destinations</h2>
              <p className="text-muted-foreground text-lg">Explore the most loved cities around the world</p>
            </div>
            <Button variant="ghost" className="hidden md:flex text-primary hover:text-primary/80">View all</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {destLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-full h-[300px] rounded-2xl bg-muted animate-pulse" />
              ))
            ) : destinations?.slice(0, 8).map((dest, i) => (
              <motion.div 
                key={dest.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <DestinationCard destination={dest} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Why Choose SkyBook</h2>
            <p className="text-muted-foreground text-lg">We provide a premium, hassle-free booking experience with exclusive perks.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: ShieldCheck, title: 'Best Price Guarantee', desc: 'Find a lower price? We\'ll match it and give you a discount.' },
              { icon: Clock, title: '24/7 Support', desc: 'Our dedicated concierge team is always here to help you.' },
              { icon: CheckCircle2, title: 'Easy Cancellation', desc: 'Flexible booking options with hassle-free refund policies.' },
              { icon: Globe2, title: 'Trusted Partners', desc: 'We partner only with the most reputable airlines and hotels.' }
            ].map((feature, i) => (
              <div key={i} className="bg-card p-6 rounded-2xl border border-border text-center flex flex-col items-center hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Hotels */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">Trending Hotels</h2>
              <p className="text-muted-foreground text-lg">Luxurious stays highly rated by our travelers</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {hotelsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-full h-[400px] rounded-2xl bg-muted animate-pulse" />
              ))
            ) : hotels?.slice(0, 6).map((hotel, i) => (
              <motion.div 
                key={hotel.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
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
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 opacity-20">
          <Plane className="w-96 h-96 text-white" />
        </div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 opacity-10">
          <Globe2 className="w-[500px] h-[500px] text-white" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center text-primary-foreground">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Unlock Exclusive Deals</h2>
            <p className="text-primary-foreground/80 text-lg mb-10">
              Subscribe to our newsletter and be the first to know about special flight discounts, hidden gems, and travel inspiration.
            </p>
            
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input 
                type="email" 
                placeholder="Enter your email address" 
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-14 px-6 rounded-xl focus-visible:ring-white/50"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" size="lg" className="h-14 px-8 rounded-xl bg-white text-primary hover:bg-white/90 font-bold whitespace-nowrap" disabled={subscribe.isPending}>
                {subscribe.isPending ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
