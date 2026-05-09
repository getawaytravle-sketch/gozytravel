import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ContactContent } from '@/components/ContactContent';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('contactTitle'), description: t('contactDesc') };
}

export default function ContactPage() {
  return <ContactContent />;
}
