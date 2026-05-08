'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plane, Building2, CalendarIcon, Users, MapPin, Search } from 'lucide-react';
import { SearchFlightsCabin, SearchFlightsTripType } from '@workspace/api-client-react/src/generated/api.schemas';

export function SearchBox() {
  const router = useRouter();

  // Flight State
  const [fOrigin, setFOrigin] = useState('');
  const [fDestination, setFDestination] = useState('');
  const [fDepart, setFDepart] = useState('');
  const [fReturn, setFReturn] = useState('');
  const [fPassengers, setFPassengers] = useState('1');
  const [fCabin, setFCabin] = useState<SearchFlightsCabin>('economy');
  const [fTripType, setFTripType] = useState<SearchFlightsTripType>('round_trip');

  // Hotel State
  const [hDestination, setHDestination] = useState('');
  const [hCheckin, setHCheckin] = useState('');
  const [hCheckout, setHCheckout] = useState('');
  const [hGuests, setHGuests] = useState('2');
  const [hRooms, setHRooms] = useState('1');

  const handleFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (fOrigin) params.append('origin', fOrigin);
    if (fDestination) params.append('destination', fDestination);
    if (fDepart) params.append('departDate', fDepart);
    if (fReturn && fTripType === 'round_trip') params.append('returnDate', fReturn);
    params.append('passengers', fPassengers);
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
    params.append('rooms', hRooms);

    router.push(`/hotels?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-card rounded-2xl shadow-xl border border-border p-4 sm:p-6">
      <Tabs defaultValue="flights" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 rounded-lg p-1">
          <TabsTrigger value="flights" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Plane className="w-4 h-4 mr-2" />
            Flights
          </TabsTrigger>
          <TabsTrigger value="hotels" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Building2 className="w-4 h-4 mr-2" />
            Hotels
          </TabsTrigger>
        </TabsList>

        <TabsContent value="flights">
          <form onSubmit={handleFlightSearch} className="space-y-4">
            <div className="flex flex-wrap gap-4 mb-4">
              <Select value={fTripType} onValueChange={(v) => setFTripType(v as SearchFlightsTripType)}>
                <SelectTrigger className="w-[140px] h-9 border-none bg-transparent hover:bg-muted focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="round_trip">Round Trip</SelectItem>
                  <SelectItem value="one_way">One Way</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={fPassengers} onValueChange={setFPassengers}>
                <SelectTrigger className="w-[120px] h-9 border-none bg-transparent hover:bg-muted focus:ring-0">
                  <SelectValue placeholder="Passengers" />
                </SelectTrigger>
                <SelectContent>
                  {[1,2,3,4,5,6].map(n => (
                    <SelectItem key={n} value={n.toString()}>{n} Passenger{n>1?'s':''}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={fCabin} onValueChange={(v) => setFCabin(v as SearchFlightsCabin)}>
                <SelectTrigger className="w-[140px] h-9 border-none bg-transparent hover:bg-muted focus:ring-0">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="economy">Economy</SelectItem>
                  <SelectItem value="premium_economy">Premium Economy</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="first">First</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Where from?" 
                  className="pl-10 h-12 text-base rounded-xl"
                  value={fOrigin}
                  onChange={(e) => setFOrigin(e.target.value)}
                  required
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Where to?" 
                  className="pl-10 h-12 text-base rounded-xl"
                  value={fDestination}
                  onChange={(e) => setFDestination(e.target.value)}
                  required
                />
              </div>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="date"
                  className="pl-10 h-12 text-base rounded-xl"
                  value={fDepart}
                  onChange={(e) => setFDepart(e.target.value)}
                  required
                />
              </div>
              {fTripType === 'round_trip' && (
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="date"
                    className="pl-10 h-12 text-base rounded-xl"
                    value={fReturn}
                    onChange={(e) => setFReturn(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" size="lg" className="w-full md:w-auto rounded-xl px-8 font-semibold text-lg">
                <Search className="w-5 h-5 mr-2" />
                Search Flights
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="hotels">
          <form onSubmit={handleHotelSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
              <div className="relative md:col-span-4">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Where are you going?" 
                  className="pl-10 h-12 text-base rounded-xl"
                  value={hDestination}
                  onChange={(e) => setHDestination(e.target.value)}
                  required
                />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="date"
                  className="pl-10 h-12 text-base rounded-xl"
                  value={hCheckin}
                  onChange={(e) => setHCheckin(e.target.value)}
                  required
                />
              </div>
              <div className="relative md:col-span-3">
                <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="date"
                  className="pl-10 h-12 text-base rounded-xl"
                  value={hCheckout}
                  onChange={(e) => setHCheckout(e.target.value)}
                  required
                />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <div className="relative flex-1">
                  <Users className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="number"
                    min="1"
                    placeholder="Guests"
                    className="pl-10 h-12 text-base rounded-xl"
                    value={hGuests}
                    onChange={(e) => setHGuests(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" size="lg" className="w-full md:w-auto rounded-xl px-8 font-semibold text-lg">
                <Search className="w-5 h-5 mr-2" />
                Search Hotels
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
