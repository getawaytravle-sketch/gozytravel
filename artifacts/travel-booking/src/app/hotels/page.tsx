import { Metadata } from 'next';
import { HotelsClient } from '@/components/HotelsClient';

export const metadata: Metadata = {
  title: 'البحث عن فنادق | GetAwayTravle',
  description: 'ابحث عن أفضل الفنادق الفاخرة في السعودية والخليج وحول العالم على GetAwayTravle',
  openGraph: {
    title: 'البحث عن فنادق | GetAwayTravle',
    description: 'أفضل عروض الفنادق في المملكة العربية السعودية والخليج والعالم',
    locale: 'ar_SA',
  },
};

export default function HotelsPage() {
  return <HotelsClient />;
}
