import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FlightsClient } from '@/components/FlightsClient';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('flightsTitle'), description: t('flightsDesc') };
}

export default function FlightsPage() {
  return <FlightsClient />;
}
