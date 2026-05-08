import { Metadata } from 'next';
import { DestinationClient } from '@/components/DestinationClient';

export const metadata: Metadata = {
  title: 'Explore Destination | SkyBook',
  description: 'Discover your next perfect travel destination.',
};

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DestinationClient slug={slug} />;
}
