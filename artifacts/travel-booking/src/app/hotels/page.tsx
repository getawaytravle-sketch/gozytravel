import { Metadata } from 'next';
import { HotelsClient } from '@/components/HotelsClient';

export const metadata: Metadata = {
  title: 'Search Hotels | SkyBook',
  description: 'Find the best luxury hotels and accommodations.',
};

export default function HotelsPage() {
  return <HotelsClient />;
}
