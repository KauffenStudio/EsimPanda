import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { listDestinationsWithPlans } from '@/lib/db/destinations';
import { isSoldOut } from '@/lib/plans/pricing-display';
import { COMPARISON_LOCALES, listComparisonSlugs } from '@/lib/seo/comparisons';

const host = process.env.NEXT_PUBLIC_SITE_URL || 'https://esimpanda.co';

// Build the hreflang map for a path, including x-default (points at the
// default locale) so Google has an explicit fallback for unmatched languages.
function languagesFor(path: string): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${host}/${locale}${path}`])
  );
  languages['x-default'] = `${host}/${routing.defaultLocale}${path}`;
  return languages;
}

// Comparison pages exist only for en + pt (see comparisons.ts).
function comparisonLanguagesFor(path: string): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(
    COMPARISON_LOCALES.map((locale) => [locale, `${host}/${locale}${path}`])
  );
  languages['x-default'] = `${host}/en${path}`;
  return languages;
}

// One <url> per locale version (not just the English one with alternates):
// Bing — whose index feeds ChatGPT search — discovers and indexes far more
// reliably from explicit <loc> entries than from hreflang alternates alone.
function perLocale(
  path: string,
  locales: readonly string[],
  languages: Record<string, string>,
  opts: { changeFrequency: 'weekly' | 'monthly'; priority: number; lastModified: Date },
): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: `${host}/${locale}${path}`,
    lastModified: opts.lastModified,
    changeFrequency: opts.changeFrequency,
    priority: opts.priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only destinations with a purchasable plan: empty pages are noindexed.
  const destinations = (await listDestinationsWithPlans())
    .filter(({ plans }) => plans.some((p) => !isSoldOut(p.data_gb)))
    .map(({ destination }) => destination);
  const now = new Date();

  const staticPages = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/browse', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/help', priority: 0.5, changeFrequency: 'monthly' as const },
    { path: '/about', priority: 0.4, changeFrequency: 'monthly' as const },
  ].flatMap(({ path, priority, changeFrequency }) =>
    perLocale(path, routing.locales, languagesFor(path), { priority, changeFrequency, lastModified: now }),
  );

  const destinationEntries = destinations.flatMap((dest) =>
    perLocale(`/esim/${dest.slug}`, routing.locales, languagesFor(`/esim/${dest.slug}`), {
      priority: 0.8,
      changeFrequency: 'weekly',
      lastModified: now,
    }),
  );

  const comparisonEntries = listComparisonSlugs().flatMap((slug) =>
    perLocale(`/compare/${slug}`, COMPARISON_LOCALES, comparisonLanguagesFor(`/compare/${slug}`), {
      priority: 0.7,
      changeFrequency: 'monthly',
      lastModified: now,
    }),
  );

  return [...staticPages, ...destinationEntries, ...comparisonEntries];
}
