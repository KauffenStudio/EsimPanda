import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { AboutSection, getAboutMeta } from '@/components/about/about-section';
import { buildAlternates } from '@/lib/seo/meta-templates';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = getAboutMeta(locale);
  return { title, description, alternates: buildAlternates(locale, '/about') };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AboutSection locale={locale} />;
}
