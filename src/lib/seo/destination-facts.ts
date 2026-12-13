import type { Destination, Plan } from '@/lib/db/destinations';
import { isSoldOut } from '@/lib/plans/pricing-display';
import { getDestinationNetwork, REGION_COUNTRY_COUNT } from '@/data/destination-networks';
import { summarizePlans, type DestinationFacts } from '@/lib/seo/destination-copy';

// Hero buckets — must match `region_bucket` (the curation column), not `region`
// (the Celitech classifier, which is only ever 'country' | 'region').
export const REGIONAL_BUCKETS = ['europe-wide', 'asia-wide', 'global'];

/** "Europe (44 countries)" → 44. */
function countFromName(name: string): number | null {
  const m = name.match(/\((\d+)\s+countries\)/i);
  return m ? Number(m[1]) : null;
}

export function isRegionalDestination(destination: Pick<Destination, 'region' | 'region_bucket' | 'iso_code'>): boolean {
  return (
    REGIONAL_BUCKETS.includes(destination.region_bucket ?? '') ||
    (destination.region === 'region' && !getDestinationNetwork(destination.iso_code))
  );
}

/**
 * Everything the localized destination copy needs, computed from the catalog
 * row, its active plans and the supplier network table. Sold-out tiers are
 * excluded so every quoted price is one a visitor can actually buy.
 */
export function buildDestinationFacts(
  destination: Destination,
  plans: Pick<Plan, 'data_gb' | 'retail_price_cents'>[],
  displayName: string,
): DestinationFacts {
  const isRegional = isRegionalDestination(destination);
  const network = isRegional ? null : getDestinationNetwork(destination.iso_code);
  const buyable = plans.filter((p) => !isSoldOut(p.data_gb));
  return {
    name: displayName,
    isRegional,
    networks: network?.networks ?? null,
    generation: network?.generation ?? null,
    countryCount: isRegional
      ? REGION_COUNTRY_COUNT[destination.iso_code] ?? countFromName(destination.name)
      : null,
    ...summarizePlans(buyable),
  };
}
