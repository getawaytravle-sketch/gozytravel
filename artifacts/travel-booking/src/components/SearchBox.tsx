'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plane, Building2, CalendarIcon, Users, MapPin, Search, ChevronDown, HeartHandshake } from 'lucide-react';
import { SearchFlightsCabin, SearchFlightsTripType } from '@workspace/api-client-react/src/generated/api.schemas';
import { useTranslations } from 'next-intl';

const ASSISTANCE_OPTS = [
  'wheelchair',
  'medicalAssistance',
  'elderlyAssistance',
  'accessibility',
  'travelingWithPets',
  'extraBaggage',
] as const;

type AssistanceKey = typeof ASSISTANCE_OPTS[number];

interface TravellerSelectorProps {
  adults: number;
  setAdults: (n: number) => void;
  children: number;
  setChildren: (n: number) => void;
  infants: number;
  setInfants: (n: number) => void;
}

function TravellerSelector({ adults, setAdults, children, setChildren, infants, setInfants }: TravellerSelectorProps) {
  const t = useTranslations('search');
  const [open, setOpen] = useState(false);
  const [showAssistance, setShowAssistance] = useState(false);
  const [assistance, setAssistance] = useState<AssistanceKey[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const total = adults + children + infants;
  const label = total === 1 ? t('travelerCount', { count: total }) : t('travelersCount', { count: total });

  const toggleAssistance = (key: AssistanceKey) => {
    setAssistance((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  const Counter = ({ value, onDec, onInc, min = 0 }: { value: number; onDec: () => void; onInc: () => void; min?: number }) => (
    <div className="flex items-center gap-2.5">
      <button type="button" onClick={onDec} disabled={value <= min}
        className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-base font-medium hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
        −
      </button>
      <span className="w-5 text-center text-sm font-bold tabular-nums">{value}</span>
      <button type="button" onClick={onInc}
        className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-base font-medium hover:bg-muted transition-colors">
        +
      </button>
    </div>
  );

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-9 px-3 text-sm bg-muted/50 rounded-lg hover:bg-muted transition-colors border border-transparent focus:outline-none focus:ring-2 focus:ring-primary/30">
        <Users className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="font-medium">{label}</span>
        {assistance.length > 0 && (
          <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shrink-0">
            {assistance.length}
          </span>
        )}
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full start-0 mt-2 z-50 bg-card border border-border rounded-2xl shadow-xl p-4 w-76 min-w-[300px]">
          <div className="flex items-center justify-between py-3 border-b border-border/60">
            <div>
              <div className="text-sm font-semibold">{t('adults')}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t('adultsDesc')}</div>
            </div>
            <Counter value={adults} min={1} onDec={() => setAdults(Math.max(1, adults - 1))} onInc={() => setAdults(Math.min(9, adults + 1))} />
          </div>

          <div className="flex items-center justify-between py-3 border-b border-border/60">
            <div>
              <div className="text-sm font-semibold">{t('children')}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t('childrenDesc')}</div>
            </div>
            <Counter value={children} onDec={() => setChildren(Math.max(0, children - 1))} onInc={() => setChildren(Math.min(8, children + 1))} />
          </div>

          <div className="flex items-center justify-between py-3 border-b border-border/60">
            <div>
              <div className="text-sm font-semibold">{t('infants')}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t('infantsDesc')}</div>
            </div>
            <Counter value={infants} onDec={() => setInfants(Math.max(0, infants - 1))} onInc={() => setInfants(Math.min(adults, infants + 1))} />
          </div>

          <div className="pt-3 mt-1">
            <button type="button" onClick={() => setShowAssistance((p) => !p)}
              className="w-full flex items-center justify-between text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors py-1">
              <span className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-primary" />
                {t('specialAssistance')}
                {assistance.length > 0 && (
                  <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {assistance.length}
                  </span>
                )}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAssistance ? 'rotate-180' : ''}`} />
            </button>

            {showAssistance && (
              <div className="mt-3 space-y-1.5">
                {ASSISTANCE_OPTS.map((key) => (
                  <label key={key} className="flex items-center gap-2.5 cursor-pointer hover:bg-muted/50 rounded-lg px-2 py-1.5 transition-colors">
                    <input type="checkbox" className="h-4 w-4 rounded border-border accent-primary"
                      checked={assistance.includes(key)}
                      onChange={() => toggleAssistance(key)} />
                    <span className="text-sm">{t(key)}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <Button type="button" className="w-full mt-4 rounded-xl h-10 font-semibold" onClick={() => setOpen(false)}>
            {t('done')}
          </Button>
        </div>
      )}
    </div>
  );
}

export function SearchBox() {
  const router = useRouter();
  const t = useTranslations('search');
  const tNav = useTranslations('nav');

  const [fOrigin, setFOrigin] = useState('');
  const [fDestination, setFDestination] = useState('');
  const [fDepart, setFDepart] = useState('');
  const [fReturn, setFReturn] = useState('');
  const [fAdults, setFAdults] = useState(1);
  const [fChildren, setFChildren] = useState(0);
  const [fInfants, setFInfants] = useState(0);
  const [fCabin, setFCabin] = useState<SearchFlightsCabin>('economy');
  const [fTripType, setFTripType] = useState<SearchFlightsTripType>('round_trip');

  const [hDestination, setHDestination] = useState('');
  const [hCheckin, setHCheckin] = useState('');
  const [hCheckout, setHCheckout] = useState('');
  const [hGuests, setHGuests] = useState('2');

  const handleFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (fOrigin) params.append('origin', fOrigin);
    if (fDestination) params.append('destination', fDestination);
    if (fDepart) params.append('departDate', fDepart);
    if (fReturn && fTripType === 'round_trip') params.append('returnDate', fReturn);
    params.append('passengers', String(fAdults + fChildren + fInfants));
    params.append('cabin', fCabin);
    params.append('tripType', fTripType);
    router.push(`/flights?${params.toString()}`);
  };

  const handleHotelSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (hDestination) params.append('destination', hDestination);
    if (hCheckin) params.append('checkin', hCheckin);
    if (hCheckout) params.append('checkout', hCheckout);
    params.append('guests', hGuests);
    router.push(`/hotels?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-card/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-border p-4 sm:p-6">
      <Tabs defaultValue="flights" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 rounded-lg p-1 h-12">
          <TabsTrigger value="flights" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm h-10 gap-2 text-base font-semibold">
            <Plane className="w-4 h-4" />{tNav('flights')}
          </TabsTrigger>
          <TabsTrigger value="hotels" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm h-10 gap-2 text-base font-semibold">
            <Building2 className="w-4 h-4" />{tNav('hotels')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="flights">
          <form onSubmit={handleFlightSearch} className="space-y-4">
            <div className="flex flex-wrap gap-2 mb-2">
              <Select value={fTripType} onValueChange={(v) => setFTripType(v as SearchFlightsTripType)}>
                <SelectTrigger className="w-auto min-w-[150px] h-9 border-none bg-muted/50 rounded-lg text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="round_trip">{t('roundTrip')}</SelectItem>
                  <SelectItem value="one_way">{t('oneWay')}</SelectItem>
                </SelectContent>
              </Select>

              <TravellerSelector
                adults={fAdults} setAdults={setFAdults}
                children={fChildren} setChildren={setFChildren}
                infants={fInfants} setInfants={setFInfants}
              />

              <Select value={fCabin} onValueChange={(v) => setFCabin(v as SearchFlightsCabin)}>
                <SelectTrigger className="w-auto min-w-[160px] h-9 border-none bg-muted/50 rounded-lg text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="economy">{t('economy')}</SelectItem>
                  <SelectItem value="premium_economy">{t('premiumEconomy')}</SelectItem>
                  <SelectItem value="business">{t('business')}</SelectItem>
                  <SelectItem value="first">{t('firstClass')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="relative">
                <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input placeholder={t('whereFrom')} className="ps-10 h-12 text-base rounded-xl" value={fOrigin} onChange={(e) => setFOrigin(e.target.value)} required />
              </div>
              <div className="relative">
                <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input placeholder={t('whereTo')} className="ps-10 h-12 text-base rounded-xl" value={fDestination} onChange={(e) => setFDestination(e.target.value)} required />
              </div>
              <div className="relative">
                <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={fDepart} onChange={(e) => setFDepart(e.target.value)} required />
              </div>
              {fTripType === 'round_trip' && (
                <div className="relative">
                  <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={fReturn} onChange={(e) => setFReturn(e.target.value)} />
                </div>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" size="lg" className="w-full md:w-auto rounded-xl px-8 font-bold text-base gap-2 h-12">
                <Search className="w-5 h-5" />{t('searchFlights')}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="hotels">
          <form onSubmit={handleHotelSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
              <div className="relative md:col-span-4">
                <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input placeholder={t('whereGoing')} className="ps-10 h-12 text-base rounded-xl" value={hDestination} onChange={(e) => setHDestination(e.target.value)} required />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={hCheckin} onChange={(e) => setHCheckin(e.target.value)} required />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={hCheckout} onChange={(e) => setHCheckout(e.target.value)} required />
              </div>
              <div className="relative md:col-span-2">
                <Users className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="number" min="1" placeholder={t('guests')} className="ps-10 h-12 text-base rounded-xl" value={hGuests} onChange={(e) => setHGuests(e.target.value)} required />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <Button type="submit" size="lg" className="w-full md:w-auto rounded-xl px-8 font-bold text-base gap-2 h-12">
                <Search className="w-5 h-5" />{t('searchHotels')}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
