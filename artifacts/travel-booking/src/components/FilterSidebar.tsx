'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface FilterSidebarProps {
  type: 'flights' | 'hotels';
}

export function FilterSidebar({ type }: FilterSidebarProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Filters</h3>
        <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">Clear all</Button>
      </div>

      <Accordion type="multiple" defaultValue={["price", "stops", "stars"]} className="w-full">
        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-semibold hover:no-underline">Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="pt-4 px-2 space-y-4">
              <Slider defaultValue={[1000]} max={5000} step={10} className="w-full" />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>$0</span>
                <span>$5000+</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {type === 'flights' && (
          <>
            <AccordionItem value="stops">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">Stops</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {['Direct', '1 Stop', '2+ Stops'].map((stop, i) => (
                    <div key={stop} className="flex items-center space-x-2">
                      <Checkbox id={`stop-${i}`} />
                      <Label htmlFor={`stop-${i}`} className="text-sm font-normal cursor-pointer flex-1">{stop}</Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="airlines">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">Airlines</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {['Emirates', 'Qatar Airways', 'Lufthansa', 'British Airways', 'Delta'].map((airline, i) => (
                    <div key={airline} className="flex items-center space-x-2">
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
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">Star Rating</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {[5, 4, 3, 2].map((star) => (
                    <div key={star} className="flex items-center space-x-2">
                      <Checkbox id={`star-${star}`} />
                      <Label htmlFor={`star-${star}`} className="text-sm font-normal cursor-pointer flex-1">
                        {star} Stars {star === 2 && ' & below'}
                      </Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="amenities">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">Amenities</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {['Pool', 'Spa', 'Gym', 'Free WiFi', 'Restaurant', 'Parking'].map((amenity, i) => (
                    <div key={amenity} className="flex items-center space-x-2">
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
        <Button className="w-full">Apply Filters</Button>
      </div>
    </div>
  );
}
