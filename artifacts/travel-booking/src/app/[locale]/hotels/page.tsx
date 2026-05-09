import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { HotelsClient } from '@/components/HotelsClient';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('hotelsTitle'), description: t('hotelsDesc') };
}

export default function HotelsPage() {
  return <HotelsClient />;
}
