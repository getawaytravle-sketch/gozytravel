'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plane, Building2, CalendarIcon, Users, MapPin, Search, ChevronDown, X, Plus } from 'lucide-react';
import { SearchFlightsCabin } from '@workspace/api-client-react';
import { useTranslations, useLocale } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';

type TripType = 'one_way' | 'round_trip' | 'multi_city';

interface FlightLeg {
  from: string;
  to: string;
  date: string;
}

interface TravellerSelectorProps {
  adults: number; setAdults: (n: number) => void;
  children: number; setChildren: (n: number) => void;
  infants: number; setInfants: (n: number) => void;
}

function TravellerSelector({ adults, setAdults, children, setChildren, infants, setInfants }: TravellerSelectorProps) {
  const t = useTranslations('search');
  const [open, setOpen] = useState(false);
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
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 h-9 px-3 text-sm bg-muted/50 rounded-lg hover:bg-muted transition-colors border border-transparent focus:outline-none focus:ring-2 focus:ring-primary/30">
        <Users className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="font-medium">{label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.98 }} transition={{ duration: 0.15 }}
            className="absolute top-full start-0 mt-2 z-50 bg-card border border-border rounded-2xl shadow-xl p-4 w-72">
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
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="text-sm font-semibold">{t('infants')}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{t('infantsDesc')}</div>
              </div>
              <Counter value={infants} onDec={() => setInfants(Math.max(0, infants - 1))} onInc={() => setInfants(Math.min(adults, infants + 1))} />
            </div>
            <Button type="button" className="w-full mt-4 rounded-xl h-10 font-semibold" onClick={() => setOpen(false)}>
              {t('done')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SearchBox() {
  const router = useRouter();
  const t = useTranslations('search');
  const tNav = useTranslations('nav');

  const [tripType, setTripType] = useState<TripType>('round_trip');
  const [fOrigin, setFOrigin] = useState('');
  const [fDestination, setFDestination] = useState('');
  const [fDepart, setFDepart] = useState('');
  const [fReturn, setFReturn] = useState('');
  const [legs, setLegs] = useState<FlightLeg[]>([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
  ]);
  const [fAdults, setFAdults] = useState(1);
  const [fChildren, setFChildren] = useState(0);
  const [fInfants, setFInfants] = useState(0);
  const [fCabin, setFCabin] = useState<SearchFlightsCabin>('economy');

  const [hDestination, setHDestination] = useState('');
  const [hCheckin, setHCheckin] = useState('');
  const [hCheckout, setHCheckout] = useState('');
  const [hGuests, setHGuests] = useState('2');

  const updateLeg = (i: number, field: keyof FlightLeg, value: string) => {
    setLegs(prev => prev.map((leg, idx) => idx === i ? { ...leg, [field]: value } : leg));
  };
  const addLeg = () => setLegs(prev => prev.length < 6 ? [...prev, { from: '', to: '', date: '' }] : prev);
  const removeLeg = (i: number) => setLegs(prev => prev.length > 2 ? prev.filter((_, idx) => idx !== i) : prev);
  const locale = useLocale();

  const handleFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const searchOrigin      = tripType === 'multi_city' ? (legs[0]?.from ?? '') : fOrigin;
    const searchDestination = tripType === 'multi_city' ? (legs[legs.length - 1]?.to ?? '') : fDestination;
    if (tripType === 'multi_city') {
      if (legs[0].from) params.append('origin', legs[0].from);
      if (legs[legs.length - 1].to) params.append('destination', legs[legs.length - 1].to);
      if (legs[0].date) params.append('departDate', legs[0].date);
    } else {
      if (fOrigin) params.append('origin', fOrigin);
      if (fDestination) params.append('destination', fDestination);
      if (fDepart) params.append('departDate', fDepart);
      if (fReturn && tripType === 'round_trip') params.append('returnDate', fReturn);
    }
    params.append('passengers', String(fAdults + fChildren + fInfants));
    params.append('cabin', fCabin);
    params.append('tripType', tripType);
    void fetch('/api/analytics/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'flight',
        origin: searchOrigin || undefined,
        destination: searchDestination || undefined,
        departureDate: fDepart || undefined,
        returnDate: tripType === 'round_trip' ? fReturn || undefined : undefined,
        passengers: fAdults + fChildren + fInfants,
        locale,
      }),
      keepalive: true,
    }).catch(() => undefined);
    router.push(`/flights?${params.toString()}`);
  };

  const handleHotelSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (hDestination) params.append('destination', hDestination);
    if (hCheckin) params.append('checkin', hCheckin);
    if (hCheckout) params.append('checkout', hCheckout);
    params.append('guests', hGuests);
    void fetch('/api/analytics/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'hotel',
        destination: hDestination || undefined,
        locale,
      }),
      keepalive: true,
    }).catch(() => undefined);
    router.push(`/hotels?${params.toString()}`);
  };

  const TRIP_TYPES: { value: TripType; label: string }[] = [
    { value: 'round_trip', label: t('roundTrip') },
    { value: 'one_way', label: t('oneWay') },
    { value: 'multi_city', label: t('multiCity') },
  ];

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
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="flex items-center bg-muted/50 rounded-lg p-0.5 gap-0.5">
                {TRIP_TYPES.map(({ value, label }) => (
                  <button key={value} type="button"
                    onClick={() => setTripType(value)}
                    className={`px-3 h-8 text-sm font-medium rounded-[7px] transition-all whitespace-nowrap ${
                      tripType === value
                        ? 'bg-background text-primary shadow-sm font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}>
                    {label}
                  </button>
                ))}
              </div>

              <TravellerSelector
                adults={fAdults} setAdults={setFAdults}
                children={fChildren} setChildren={setFChildren}
                infants={fInfants} setInfants={setFInfants}
              />

              <Select value={fCabin} onValueChange={v => setFCabin(v as SearchFlightsCabin)}>
                <SelectTrigger className="w-auto min-w-[140px] h-9 border-none bg-muted/50 rounded-lg text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="economy">{t('economy')}</SelectItem>
                  <SelectItem value="business">{t('business')}</SelectItem>
                  <SelectItem value="first">{t('firstClass')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <AnimatePresence mode="wait">
              {tripType !== 'multi_city' ? (
                <motion.div key="simple"
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className={`grid grid-cols-1 gap-2 ${tripType === 'round_trip' ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
                  <div className="relative">
                    <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input placeholder={t('whereFrom')} className="ps-10 h-12 text-base rounded-xl" value={fOrigin} onChange={e => setFOrigin(e.target.value)} required />
                  </div>
                  <div className="relative">
                    <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input placeholder={t('whereTo')} className="ps-10 h-12 text-base rounded-xl" value={fDestination} onChange={e => setFDestination(e.target.value)} required />
                  </div>
                  <div className="relative">
                    <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={fDepart} onChange={e => setFDepart(e.target.value)} required />
                  </div>
                  {tripType === 'round_trip' && (
                    <div className="relative">
                      <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                      <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={fReturn} onChange={e => setFReturn(e.target.value)} />
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="multi"
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2">
                  {legs.map((leg, i) => (
                    <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_160px_44px] gap-2 items-center">
                      <div className="relative">
                        <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input placeholder={t('whereFrom')} className="ps-10 h-12 text-base rounded-xl" value={leg.from}
                          onChange={e => updateLeg(i, 'from', e.target.value)} required />
                      </div>
                      <div className="relative">
                        <MapPin className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input placeholder={t('whereTo')} className="ps-10 h-12 text-base rounded-xl" value={leg.to}
                          onChange={e => updateLeg(i, 'to', e.target.value)} required />
                      </div>
                      <div className="relative">
                        <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input type="date" className="ps-10 h-12 text-base rounded-xl w-full" value={leg.date}
                          onChange={e => updateLeg(i, 'date', e.target.value)} required />
                      </div>
                      <button type="button" disabled={legs.length <= 2} onClick={() => removeLeg(i)}
                        className="h-12 w-11 flex items-center justify-center rounded-xl border border-border hover:bg-muted hover:text-destructive transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {legs.length < 6 && (
                    <button type="button" onClick={addLeg}
                      className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors mt-2 px-1 py-1">
                      <Plus className="h-4 w-4" />{t('addFlight')}
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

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
                <Input placeholder={t('whereGoing')} className="ps-10 h-12 text-base rounded-xl" value={hDestination} onChange={e => setHDestination(e.target.value)} required />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={hCheckin} onChange={e => setHCheckin(e.target.value)} required />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="date" className="ps-10 h-12 text-base rounded-xl" value={hCheckout} onChange={e => setHCheckout(e.target.value)} required />
              </div>
              <div className="relative md:col-span-2">
                <Users className="absolute start-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input type="number" min="1" placeholder={t('guests')} className="ps-10 h-12 text-base rounded-xl" value={hGuests} onChange={e => setHGuests(e.target.value)} required />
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
