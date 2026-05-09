import type { Metadata } from 'next';
import { DestinationClient } from '@/components/DestinationClient';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.charAt(0).toUpperCase() + slug.slice(1)} | Gozy Travel`,
  };
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  return <DestinationClient slug={slug} />;
}
