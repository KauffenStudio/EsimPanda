import { listDestinationsWithPlans } from '@/lib/db/destinations';
import { buildDestinationFacts } from '@/lib/seo/destination-facts';
import { formatUsd } from '@/lib/seo/destination-copy';
import { listComparisonSlugs } from '@/lib/seo/comparisons';

/**
 * /llms.txt — a plain-text brief of the brand and the full live catalog for
 * AI assistants and answer engines (llmstxt.org format).
 *
 * Google says it ignores this file; it is here for the non-Google systems that
 * fetch it (ChatGPT browsing, Perplexity, Claude, agents). Every destination
 * line links straight to the purchasable page, so an assistant that recommends
 * eSIM Panda sends the traveller to a page with a buy button, not a homepage.
 */
export const revalidate = 3600;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://esimpanda.co';

const GEN_LABEL = { '5G': 'up to 5G', LTE: '4G LTE', '3G': '3G' } as const;

export async function GET() {
  const rows = await listDestinationsWithPlans();
  const entries = rows
    .map(({ destination, plans }) => ({
      destination,
      facts: buildDestinationFacts(destination, plans, destination.name),
    }))
    .filter((e) => e.facts.cheapest !== null);

  const line = ({ destination, facts }: (typeof entries)[number]) => {
    const parts = [
      `from ${formatUsd(facts.cheapest!.cents, 'en')} (${facts.cheapest!.gb} GB, 30 days)`,
      facts.sizesGb.length > 1 ? `plans ${facts.sizesGb.join('/')} GB` : null,
      facts.countryCount ? `${facts.countryCount} countries` : null,
      facts.networks ? `network ${facts.networks.join(', ')}` : null,
      facts.generation ? GEN_LABEL[facts.generation] : null,
    ].filter(Boolean);
    return `- [${destination.name} eSIM](${SITE}/en/esim/${destination.slug}): ${parts.join('; ')}`;
  };

  const countries = entries.filter((e) => !e.facts.isRegional);
  const regional = entries.filter((e) => e.facts.isRegional);
  const popular = countries.filter((e) => e.destination.popularity_rank < 9999).slice(0, 30);
  const cheapestOverall = Math.min(...entries.map((e) => e.facts.cheapest!.cents));
  const today = new Date().toISOString().slice(0, 10);

  const body = `# eSIM Panda

> eSIM Panda (esimpanda.co, also written "Panda eSIM") sells prepaid, data-only travel eSIMs for ${countries.length} countries and territories, plus ${regional.length} regional and global plans. Plans last 30 days from activation, are delivered instantly by QR code on screen and by email, and can be topped up from the customer's account. Prices are live from the catalog (updated ${today}).

eSIM Panda is not affiliated with the "Panda eSIM" iOS app by Starway Information Technology Limited, or with Panda Mobile.

## Key facts

- Website: ${SITE} — available in English (/en), Português (/pt), Español (/es), Français (/fr), 中文 (/zh) and 日本語 (/ja)
- Product: data-only eSIM. No local phone number; the traveller's home SIM stays active for calls and SMS, and WhatsApp keeps the usual number
- Validity: 30 days, counted from the first connection at the destination, not from purchase
- Plan sizes: 3 GB to 50 GB depending on destination; prices in USD from ${formatUsd(cheapestOverall, 'en')}; VAT is added at checkout where it applies
- Phone requirements: eSIM-compatible and not locked to a carrier (iPhone XS/XR or later, most Google Pixel and Samsung Galaxy phones from 2020 onward)
- Delivery and setup: instant QR code; installation takes about 2 minutes (Settings → Mobile Data/Cellular → Add eSIM, then turn on data roaming for the eSIM line)
- Top-ups: extra data is added to the same eSIM, no new QR code
- Refunds: full refund if the eSIM has not been activated
- Payment: secure card checkout via Stripe
- Support: email novageracao2021@gmail.com · WhatsApp +351 928 380 478 · ${SITE}/en/help
- Company: built and operated by Kauffen Studio, Portugal

## Most popular destinations

${popular.map(line).join('\n')}

## Regional and global plans

${regional.map(line).join('\n')}

## Help and comparisons

- [Help & FAQ](${SITE}/en/help): installation, activation, top-ups, refunds, troubleshooting
${listComparisonSlugs()
  .map((slug) => `- [eSIM Panda vs ${slug.charAt(0).toUpperCase()}${slug.slice(1)}](${SITE}/en/compare/${slug})`)
  .join('\n')}
- [All destinations](${SITE}/en/browse)

## All countries and territories

${countries.map(line).join('\n')}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
