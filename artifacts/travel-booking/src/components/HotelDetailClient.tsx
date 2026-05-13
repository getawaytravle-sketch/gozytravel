'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  Star,
  MapPin,
  Wifi,
  Waves,
  Dumbbell,
  Utensils,
  Sparkles,
  Coffee,
  Car,
  Wind,
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Hotel {
  id: string;
  slug: string;
  name: string;
  location: string;
  city: string;
  country: string;
  stars: number;
  rating: number;
  reviewCount: number;
  price: number;
  currency: string;
  image: string;
  images: string[];
  amenities: string[];
  description: string;
  trending: boolean;
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  'Pool': <Waves className="h-4 w-4" />,
  'Infinity Pool': <Waves className="h-4 w-4" />,
  'Private Pool': <Waves className="h-4 w-4" />,
  'Waterpark': <Waves className="h-4 w-4" />,
  'Spa': <Sparkles className="h-4 w-4" />,
  'Gym': <Dumbbell className="h-4 w-4" />,
  'Restaurant': <Utensils className="h-4 w-4" />,
  'Multiple Restaurants': <Utensils className="h-4 w-4" />,
  'Bar': <Coffee className="h-4 w-4" />,
  'WiFi': <Wifi className="h-4 w-4" />,
  'Valet Parking': <Car className="h-4 w-4" />,
  'Concierge': <ShieldCheck className="h-4 w-4" />,
  'Butler Service': <ShieldCheck className="h-4 w-4" />,
  'Room Service': <Coffee className="h-4 w-4" />,
  'Private Beach': <Waves className="h-4 w-4" />,
  'Beach Access': <Waves className="h-4 w-4" />,
  'Air Conditioning': <Wind className="h-4 w-4" />,
};

function AmenityIcon({ name }: { name: string }) {
  const icon = AMENITY_ICONS[name];
  return icon ? (
    <>{icon}</>
  ) : (
    <ShieldCheck className="h-4 w-4" />
  );
}

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function RatingBadge({ rating }: { rating: number }) {
  const label =
    rating >= 4.8 ? 'Exceptional' :
    rating >= 4.5 ? 'Excellent' :
    rating >= 4.0 ? 'Very Good' : 'Good';
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-md bg-primary px-2.5 py-1 text-sm font-bold text-white">
        {rating.toFixed(1)}
      </span>
      <span className="text-sm font-medium text-foreground/80">{label}</span>
    </div>
  );
}

export function HotelDetailClient({ slug }: { slug: string }) {
  const locale = useLocale();
  const t = useTranslations('common');

  const { data: hotel, isLoading, error } = useQuery<Hotel>({
    queryKey: ['hotel-detail', slug, locale],
    queryFn: async () => {
      const res = await fetch(`/api/hotels/${slug}?lang=${locale}`);
      if (!res.ok) throw new Error('Hotel not found');
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading hotel details…</p>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold">Hotel not found</p>
        <Button asChild variant="outline">
          <Link href={`/${locale === 'ar' ? '' : locale + '/'}hotels`}>
            <ArrowLeft className="me-2 h-4 w-4" /> Back to Hotels
          </Link>
        </Button>
      </div>
    );
  }

  const heroImage = hotel.image;
  const galleryImages = hotel.images?.slice(0, 3) ?? [hotel.image];

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-72 w-full overflow-hidden md:h-96 lg:h-[480px]">
        <Image
          src={heroImage}
          alt={hotel.name}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="absolute bottom-0 start-0 end-0 px-4 pb-6 md:px-8 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <nav className="mb-3 flex items-center gap-1.5 text-xs text-white/70">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href={`${locale === 'ar' ? '' : `/${locale}`}/hotels`} className="hover:text-white transition-colors">Hotels</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-white">{hotel.name}</span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <StarRating count={hotel.stars} />
                {hotel.trending && (
                  <Badge className="bg-amber-500 text-white text-xs">Trending</Badge>
                )}
              </div>
              <h1 className="text-2xl font-bold text-white md:text-3xl lg:text-4xl leading-tight">
                {hotel.name}
              </h1>
              <div className="mt-2 flex items-center gap-1.5 text-white/80">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="text-sm">{hotel.location}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="rounded-2xl border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <RatingBadge rating={hotel.rating} />
                <span className="text-sm text-muted-foreground">
                  {hotel.reviewCount.toLocaleString()} reviews
                </span>
              </div>
              <p className="text-foreground/80 leading-relaxed">{hotel.description}</p>
            </motion.div>

            {galleryImages.length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <h2 className="text-lg font-semibold mb-3">Photo Gallery</h2>
                <div className="grid grid-cols-2 gap-3">
                  {galleryImages.slice(1).map((src, i) => (
                    <div key={i} className="relative aspect-video overflow-hidden rounded-xl">
                      <Image
                        src={src}
                        alt={`${hotel.name} — photo ${i + 2}`}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 50vw, 33vw"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <h2 className="text-lg font-semibold mb-4">Amenities</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {hotel.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3 py-2.5 text-sm"
                  >
                    <span className="text-primary">
                      <AmenityIcon name={amenity} />
                    </span>
                    <span className="font-medium text-foreground/80">{amenity}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="rounded-2xl border bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold mb-3">Location</h2>
              <div className="flex items-start gap-2 text-foreground/80">
                <MapPin className="h-5 w-5 mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{hotel.city}, {hotel.country}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{hotel.location}</p>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="sticky top-24 rounded-2xl border bg-card p-6 shadow-md"
            >
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-primary">
                    ${hotel.price.toLocaleString()}
                  </span>
                  <span className="text-sm text-muted-foreground">/ night</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Average price, taxes may apply</p>
              </div>

              <div className="space-y-2 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stars</span>
                  <StarRating count={hotel.stars} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating</span>
                  <span className="font-semibold">{hotel.rating}/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reviews</span>
                  <span className="font-semibold">{hotel.reviewCount.toLocaleString()}</span>
                </div>
              </div>

              <Button asChild size="lg" className="w-full font-semibold">
                <a
                  href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotel.name + ' ' + hotel.city)}`}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                >
                  {t('bookNow')}
                  <ExternalLink className="ms-2 h-4 w-4" />
                </a>
              </Button>

              <Button asChild variant="outline" size="lg" className="w-full mt-2">
                <a
                  href={`https://www.hotels.com/search.do?q-destination=${encodeURIComponent(hotel.city)}&q-hotel-name=${encodeURIComponent(hotel.name)}`}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                >
                  {t('viewDeal')}
                </a>
              </Button>

              <p className="mt-4 text-center text-xs text-muted-foreground">
                Free cancellation available on most rates
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
