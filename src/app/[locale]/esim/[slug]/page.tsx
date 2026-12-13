import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getDestinationBySlug, listActiveDestinations, listPlansForDestination } from '@/lib/db/destinations';
import { tagPlans } from '@/lib/plans/pricing-display';
import {
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
  buildDestinationWebPageJsonLd,
} from '@/lib/seo/structured-data';
import { buildDestinationMeta } from '@/lib/seo/meta-templates';
import { buildDestinationCopy } from '@/lib/seo/destination-copy';
import { buildDestinationFacts } from '@/lib/seo/destination-facts';
import { localizedDestinationName } from '@/lib/i18n/destination-name';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumb } from '@/components/seo/breadcrumb';
import { DestinationHero } from '@/components/seo/destination-hero';
import { DestinationQuickFacts } from '@/components/seo/destination-quick-facts';
import { FAQSection } from '@/components/seo/faq-section';
import { PlanCard } from '@/components/browse/plan-card';
import { PageCurrencyBar } from '@/components/layout/page-currency-bar';
import { LiveActivity } from '@/components/activity/live-activity';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const destinations = await listActiveDestinations();
  return routing.locales.flatMap((locale) =>
    destinations.map((d) => ({ locale, slug: d.slug }))
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return {};
  const plans = await listPlansForDestination(destination.id);
  const countryName = localizedDestinationName(destination.iso_code, destination.name, locale);
  const facts = buildDestinationFacts(destination, plans, countryName);
  const copy = buildDestinationCopy(locale, facts);
  const meta = buildDestinationMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    slug: destination.slug,
    locale,
    imageUrl: destination.image_url ?? '',
  });
  // Nothing to buy → keep the page out of search and AI answers, so nobody is
  // sent to a destination page without a purchasable plan.
  return facts.cheapest ? meta : { ...meta, robots: { index: false, follow: true } };
}

export const revalidate = 3600; // ISR: 1 hour

export default async function DestinationPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  const plans = await listPlansForDestination(destination.id);
  const taggedPlans = tagPlans(plans);
  // Locale-aware display name: France / França / Francia / フランス. Used in
  // every customer-visible string and in the JSON-LD output (search engines
  // pick up the right language for that locale's URL).
  const displayName = localizedDestinationName(destination.iso_code, destination.name, locale);
  const facts = buildDestinationFacts(destination, plans, displayName);
  const copy = buildDestinationCopy(locale, facts);
  const pageUrlPath = `/${locale}/esim/${destination.slug}`;

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(locale, { name: displayName, slug: destination.slug })} />
      <JsonLd
        data={buildDestinationWebPageJsonLd({
          path: pageUrlPath,
          locale,
          name: copy.h1,
          description: copy.metaDescription,
        })}
      />

      {/* Product JSON-LD for each plan */}
      {taggedPlans.map((plan) => (
        <JsonLd
          key={plan.id}
          data={buildProductJsonLd(plan, displayName, destination.image_url ?? undefined, pageUrlPath)}
        />
      ))}

      {/* Records this view and shows the live activity feed for this
          destination. Everything it displays comes from real orders and real
          recorded views — see lib/activity/feed.ts. */}
      <LiveActivity destinationId={destination.id} />

      <Breadcrumb locale={locale} destinationName={displayName} />

      <div className="max-w-[1200px] mx-auto px-4">
        <DestinationHero
          title={copy.h1}
          intro={copy.intro}
          countryName={displayName}
          isoCode={destination.iso_code}
          isRegional={facts.isRegional}
        />

        {/* Plan cards section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold dark:text-gray-100">{copy.plansHeading}</h2>
            <PageCurrencyBar />
          </div>
          {taggedPlans.length === 0 ? (
            <div className="text-center py-8">
              <p className="font-bold text-gray-600 dark:text-gray-400">{copy.noPlansTitle}</p>
              <p className="text-gray-400 text-sm mt-1">{copy.noPlansBody}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {taggedPlans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  id={plan.id}
                  data_gb={plan.data_gb}
                  duration_days={plan.duration_days}
                  retail_price_cents={plan.retail_price_cents}
                  isBestValue={plan.isBestValue}
                  isMostPopular={plan.isMostPopular}
                />
              ))}
            </div>
          )}
        </section>

        {/* Direct answer + fact table. Below the plan cards so buyers see prices
            first; still server-rendered high in the HTML for AI crawlers. */}
        <div className="mt-12">
          <DestinationQuickFacts
            heading={copy.quickHeading}
            answer={copy.quickAnswer}
            facts={copy.facts}
            footnote={copy.footnote}
          />
        </div>

        {/* FAQ section */}
        <div className="mt-12 mb-16">
          <FAQSection heading={copy.faqHeading} faqs={copy.faqs} />
        </div>
      </div>
    </>
  );
}
