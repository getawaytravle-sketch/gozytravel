import { Metadata } from 'next';
import { FlightsClient } from '@/components/FlightsClient';

export const metadata: Metadata = {
  title: 'Search Flights | SkyBook',
  description: 'Find the best deals on flights worldwide.',
};

export default function FlightsPage() {
  return <FlightsClient />;
}
