import { Metadata } from 'next';
import { FlightsClient } from '@/components/FlightsClient';

export const metadata: Metadata = {
  title: 'البحث عن رحلات | GetAwayTravle',
  description: 'ابحث عن أفضل أسعار الطيران إلى السعودية والخليج وحول العالم على GetAwayTravle',
  openGraph: {
    title: 'البحث عن رحلات | GetAwayTravle',
    description: 'أفضل أسعار الطيران من وإلى المملكة العربية السعودية والخليج',
    locale: 'ar_SA',
  },
};

export default function FlightsPage() {
  return <FlightsClient />;
}
