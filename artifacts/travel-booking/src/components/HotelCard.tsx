'use client';

import { Hotel } from '@workspace/api-client-react/src/generated/api.schemas';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, Check } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface HotelCardProps {
  hotel: Hotel;
}

export function HotelCard({ hotel }: HotelCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow bg-card flex flex-col md:flex-row h-full">
      {/* Image */}
      <div className="relative w-full md:w-[280px] h-[200px] md:h-auto flex-shrink-0">
        <Image 
          src={hotel.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'} 
          alt={hotel.name}
          fill
          unoptimized
          className="object-cover"
        />
        {hotel.trending && (
          <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600 text-white border-none shadow-md">
            Trending
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-1 mb-1">
              {Array.from({ length: hotel.stars }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <h3 className="text-xl font-bold line-clamp-2">{hotel.name}</h3>
            <p className="text-sm text-muted-foreground flex items-center mt-1">
              <MapPin className="w-4 h-4 mr-1" />
              {hotel.location}, {hotel.city}
            </p>
          </div>

          <div className="text-right flex flex-col items-end">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium">
                {hotel.rating >= 4.5 ? 'Excellent' : hotel.rating >= 4 ? 'Very Good' : 'Good'}
                <p className="text-xs text-muted-foreground font-normal">{hotel.reviewCount} reviews</p>
              </div>
              <div className="bg-primary text-primary-foreground font-bold rounded-lg p-2 flex items-center justify-center min-w-10">
                {hotel.rating.toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex-1">
          <p className="text-sm line-clamp-2 text-muted-foreground mb-3">{hotel.description}</p>
          
          <div className="flex flex-wrap gap-2">
            {hotel.amenities?.slice(0, 4).map(amenity => (
              <div key={amenity} className="text-xs flex items-center text-foreground/80">
                <Check className="w-3 h-3 mr-1 text-green-500" />
                {amenity}
              </div>
            ))}
            {hotel.amenities && hotel.amenities.length > 4 && (
              <div className="text-xs text-muted-foreground">+{hotel.amenities.length - 4} more</div>
            )}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t flex items-end justify-between">
          <div>
            <p className="text-sm text-muted-foreground line-through decoration-muted-foreground/50">${Math.round(hotel.price * 1.2)}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-primary">${hotel.price}</span>
              <span className="text-sm text-muted-foreground mb-1">/ night</span>
            </div>
          </div>
          <Button asChild size="lg" className="rounded-xl px-8">
            <Link href={hotel.travelpayoutsUrl || `/hotels/${hotel.id}`}>
              View Deal
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
