import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DestinationsListClient } from '@/components/DestinationsListClient';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('destinationsTitle'), description: t('destinationsDesc') };
}

export default function DestinationsPage() {
  return <DestinationsListClient />;
}
