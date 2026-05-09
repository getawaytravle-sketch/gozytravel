'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTranslations } from 'next-intl';
import { useCurrency } from '@/contexts/CurrencyContext';

export function FilterSidebar({ type }: { type: 'flights' | 'hotels' }) {
  const t = useTranslations('filters');
  const tCommon = useTranslations('common');
  const { formatPrice } = useCurrency();

  const stops = [{ key: 'direct', label: tCommon('direct') }, { key: '1', label: `1 ${tCommon('stop')}` }, { key: '2+', label: `2+ ${tCommon('stops')}` }];
  const airlines = ['Emirates', 'Qatar Airways', 'Saudia', 'flyadeal', 'Air Arabia'];
  const amenities = ['Pool', 'Spa', 'Gym', 'Free WiFi', 'Restaurant', 'Parking'];

  return (
    <div className="bg-card rounded-xl border border-border p-4 sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">{t('title')}</h3>
        <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">{t('clearAll')}</Button>
      </div>

      <Accordion type="multiple" defaultValue={['price', 'stops', 'stars']} className="w-full">
        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('priceRange')}</AccordionTrigger>
          <AccordionContent>
            <div className="pt-4 px-2 space-y-4">
              <Slider defaultValue={[1000]} max={5000} step={10} className="w-full" />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatPrice(0)}</span><span>{formatPrice(5000)}+</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {type === 'flights' && (
          <>
            <AccordionItem value="stops">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{tCommon('stops')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {stops.map((s) => (
                    <div key={s.key} className="flex items-center gap-2">
                      <Checkbox id={`stop-${s.key}`} />
                      <Label htmlFor={`stop-${s.key}`} className="text-sm font-normal cursor-pointer flex-1">{s.label}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="airlines">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('airlines')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {airlines.map((a, i) => (
                    <div key={a} className="flex items-center gap-2">
                      <Checkbox id={`airline-${i}`} />
                      <Label htmlFor={`airline-${i}`} className="text-sm font-normal cursor-pointer flex-1">{a}</Label>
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
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('starRating')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {[5,4,3,2].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <Checkbox id={`star-${star}`} />
                      <Label htmlFor={`star-${star}`} className="text-sm font-normal cursor-pointer flex-1">{star} {t('stars')}{star === 2 ? '+' : ''}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="amenities">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">{t('amenities')}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {amenities.map((a, i) => (
                    <div key={a} className="flex items-center gap-2">
                      <Checkbox id={`amenity-${i}`} />
                      <Label htmlFor={`amenity-${i}`} className="text-sm font-normal cursor-pointer flex-1">{a}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </>
        )}
      </Accordion>

      <div className="mt-6 pt-4 border-t">
        <Button className="w-full">{t('apply')}</Button>
      </div>
    </div>
  );
}
