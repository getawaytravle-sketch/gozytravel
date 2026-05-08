'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';

interface FilterSidebarProps {
  type: 'flights' | 'hotels';
}

export function FilterSidebar({ type }: FilterSidebarProps) {
  const { t } = useLanguage();
  const { formatPrice } = useCurrency();

  const flightStops = [
    { key: 'direct', label: t('direct') },
    { key: '1_stop', label: `1 ${t('stop')}` },
    { key: '2_stops', label: `2+ ${t('stops')}` },
  ];

  const airlineOptions = ['Emirates', 'Qatar Airways', 'Saudia', 'flyadeal', 'Air Arabia'];
  const amenityOptions = ['Pool', 'Spa', 'Gym', 'Free WiFi', 'Restaurant', 'Parking'];

  return (
    <div className="bg-card rounded-xl border border-border p-4 sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">{t('filters')}</h3>
        <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">{t('clear_all')}</Button>
      </div>

      <Accordion type="multiple" defaultValue={['price', 'stops', 'stars']} className="w-full">
        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('price_range')}</AccordionTrigger>
          <AccordionContent>
            <div className="pt-4 px-2 space-y-4">
              <Slider defaultValue={[1000]} max={5000} step={10} className="w-full" />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatPrice(0)}</span>
                <span>{formatPrice(5000)}+</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {type === 'flights' && (
          <>
            <AccordionItem value="stops">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('stops')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {flightStops.map((stop) => (
                    <div key={stop.key} className="flex items-center gap-2">
                      <Checkbox id={`stop-${stop.key}`} />
                      <Label htmlFor={`stop-${stop.key}`} className="text-sm font-normal cursor-pointer flex-1">{stop.label}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="airlines">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('airlines')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {airlineOptions.map((airline, i) => (
                    <div key={airline} className="flex items-center gap-2">
                      <Checkbox id={`airline-${i}`} />
                      <Label htmlFor={`airline-${i}`} className="text-sm font-normal cursor-pointer flex-1">{airline}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </>
        )}

        {type === 'hotels' && (
          <>
            <AccordionItem value="stars">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('star_rating')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {[5, 4, 3, 2].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <Checkbox id={`star-${star}`} />
                      <Label htmlFor={`star-${star}`} className="text-sm font-normal cursor-pointer flex-1">
                        {star} {t('stars')}{star === 2 ? '+' : ''}
                      </Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="amenities">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('amenities')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {amenityOptions.map((amenity, i) => (
                    <div key={amenity} className="flex items-center gap-2">
                      <Checkbox id={`amenity-${i}`} />
                      <Label htmlFor={`amenity-${i}`} className="text-sm font-normal cursor-pointer flex-1">{amenity}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </>
        )}
      </Accordion>

      <div className="mt-6 pt-4 border-t">
        <Button className="w-full">{t('apply_filters')}</Button>
      </div>
    </div>
  );
}
