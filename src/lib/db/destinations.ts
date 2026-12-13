import 'server-only'; // build-time guard: a client component importing this fails the build
import { cache } from 'react';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getDiscountPercent, isSoldOut } from '@/lib/plans/pricing-display';

// Cookieless anon client for public catalog reads. The destinations/plans
// tables are public-readable under RLS, so no auth cookie is needed — and a
// cookieless client is the ONLY option that works in `generateStaticParams`
// (build-time, no request scope; `cookies()` throws there).
function catalogClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

// ── Row shapes ──────────────────────────────────────────────────────────────
// Match the destinations / plans tables after Phase 10 migration 00003.
// Structurally identical to MockDestination / MockPlan; destinations gains
// region_bucket, and popularity_rank / image_url are now real columns.

export interface Destination {
  id: string;
  name: string;
  slug: string;
  iso_code: string;
  region: string | null; // Celitech classifier: 'country' | 'region'
  region_bucket: string | null; // curation bucket: 'europe' | 'asia' | 'europe-wide' | 'asia-wide' | 'global' | ...
  image_url: string | null; // NULL for uncurated rows + possible curated gaps → typographic fallback
  popularity_rank: number; // NOT NULL DEFAULT 9999
  is_active: boolean;
}

export interface Plan {
  id: string;
  destination_id: string;
  wholesale_plan_id: string;
  provider: string;
  name: string;
  data_gb: number; // Postgres NUMERIC → JS number (eSIM sizes are safe integers)
  duration_days: number;
  wholesale_price_cents: number;
  retail_price_cents: number;
  currency: string; // assume 'USD'; Phase 12 verifies
  is_active: boolean;
  // Optional timestamp columns — present on synced rows, absent on the
  // `getPlanById` projection. Optional so MockPlan importers (which carry
  // these as required fields) compile against the canonical Plan after the
  // Phase 12 MockPlan→Plan rename.
  synced_at?: string;
  created_at?: string;
  updated_at?: string;
  // Populated by getPlanById's join so checkout can name the destination.
  // Null when the plan row has no matching destination.
  destination_name?: string | null;
  destination_slug?: string | null;
  destination_iso?: string | null;
}

// Browse-grid destination enriched with per-destination pricing computed
// server-side so DestinationCard never fetches plans client-side.
export interface CatalogDestination extends Destination {
  startingPriceCents: number; // min retail_price_cents of its active plans; 0 if none
  bestDiscountPercent: number; // max getDiscountPercent across its plans; 0 if none
}

export interface Catalog {
  destinations: CatalogDestination[]; // country cards, popularity-sorted
  regionalPlans: CatalogDestination[]; // EU/AS/GL hero cards
  error: boolean; // true if the destinations query errored — drives UXD-06 banner in 11-02
}

// region_bucket values that mean a multi-country regional hero card.
const REGIONAL_BUCKETS = new Set(['europe-wide', 'asia-wide', 'global']);

// Catalog plan curation (business decision): the storefront only sells 30-day
// plans, and the entry-level 1GB plan is dropped. Applied at the query layer so
// browse pricing, the destination plan grid, and discount badges all stay
// consistent. The underlying `plans` table is untouched — the daily Celitech
// sync still ingests every plan; these filters just decide what is shown.
const CATALOG_PLAN_DURATION_DAYS = 30;
const CATALOG_PLAN_MIN_DATA_GB = 1; // plans with data_gb <= this are hidden (drops 1GB)

// Column list reused across destination queries — keeps Destination shape exact.
const DESTINATION_COLUMNS =
  'id, name, slug, iso_code, region, region_bucket, image_url, popularity_rank, is_active';

/**
 * All active destinations, popularity-sorted. Public read for callers that do
 * not need the error flag (getCatalog runs its own destinations query inline so
 * it can surface the error precisely — see getCatalog).
 */
export async function listActiveDestinations(): Promise<Destination[]> {
  const supabase = catalogClient();
  const { data, error } = await supabase
    .from('destinations')
    .select(DESTINATION_COLUMNS)
    .eq('is_active', true)
    .order('popularity_rank', { ascending: true });
  if (error) {
    console.error('listActiveDestinations error:', error);
    return [];
  }
  return data ?? [];
}

/**
 * Active plans for a single destination, cheapest first. [] on error.
 *
 * Wrapped in React.cache so a single request that resolves the same destination
 * twice (generateMetadata + the RSC body of `[slug]/page.tsx`) hits Supabase
 * exactly once.
 */
export const listPlansForDestination = cache(
  async (destinationId: string): Promise<Plan[]> => {
    const supabase = catalogClient();
    const { data, error } = await supabase
      .from('plans')
      .select('*')
      .eq('destination_id', destinationId)
      .eq('is_active', true)
      .eq('duration_days', CATALOG_PLAN_DURATION_DAYS)
      .gt('data_gb', CATALOG_PLAN_MIN_DATA_GB)
      .order('retail_price_cents', { ascending: true });
    if (error) {
      console.error('listPlansForDestination error:', error);
      return [];
    }
    return data ?? [];
  },
);

/**
 * Single active destination by slug. null (not throw) when 0 rows.
 * React.cache shares the result across generateMetadata + page body in one request.
 */
export const getDestinationBySlug = cache(
  async (slug: string): Promise<Destination | null> => {
    const supabase = catalogClient();
    const { data, error } = await supabase
      .from('destinations')
      .select(DESTINATION_COLUMNS)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle(); // maybeSingle: 0 rows → null, not an error
    if (error) {
      console.error('getDestinationBySlug error:', error);
      return null;
    }
    return data;
  },
);

/** Single plan by id. null (not throw) when 0 rows. Reused by Phase 12. */
export async function getPlanById(planId: string): Promise<Plan | null> {
  const supabase = catalogClient();
  // Joins the destination so checkout can name what is being bought. Without
  // it the order summary printed the plan name twice ("2GB / 30 days",
  // "2GB / 30 days") and never said Spain — a buyer at the payment step could
  // not confirm which country's eSIM they were about to pay for.
  const { data, error } = await supabase
    .from('plans')
    .select('*, destinations(name, slug, iso_code)')
    .eq('id', planId)
    .maybeSingle();
  if (error) {
    console.error('getPlanById error:', error);
    return null;
  }
  if (!data) return null;

  const { destinations, ...plan } = data as Plan & {
    destinations: { name: string; slug: string; iso_code: string } | null;
  };

  return {
    ...plan,
    destination_name: destinations?.name ?? null,
    destination_slug: destinations?.slug ?? null,
    destination_iso: destinations?.iso_code ?? null,
  };
}

/**
 * Single browse entry point. INF-08: called by the browse RSC.
 * - CAT-05: curated rows only (popularity_rank < 9999 OR region_bucket set).
 * - INF-07: partitions regional heroes vs country cards; enriches per-destination
 *   pricing server-side so cards never fetch plans client-side.
 * - UXD-06: `error` is true only if the destinations query itself errored.
 *
 * Runs the destinations query inline (rather than delegating to
 * listActiveDestinations) so the query's `error` can be read precisely.
 */
export async function getCatalog(): Promise<Catalog> {
  const supabase = catalogClient();

  const { data: destinationRows, error: destinationsError } = await supabase
    .from('destinations')
    .select(DESTINATION_COLUMNS)
    .eq('is_active', true)
    .order('popularity_rank', { ascending: true });

  if (destinationsError) {
    console.error('getCatalog destinations error:', destinationsError);
    return { destinations: [], regionalPlans: [], error: true };
  }

  const all: Destination[] = destinationRows ?? [];

  // CAT-05: hide uncurated rows (decision from 10-CONTEXT.md).
  const curated = all.filter((d) => d.popularity_rank < 9999 || d.region_bucket !== null);
  if (curated.length === 0) {
    return { destinations: [], regionalPlans: [], error: false };
  }

  // One batched plans query for all curated destinations (avoids N round-trips).
  const ids = curated.map((d) => d.id);
  const { data: plans, error: plansError } = await supabase
    .from('plans')
    .select('id, destination_id, data_gb, retail_price_cents, is_active')
    .in('destination_id', ids)
    .eq('is_active', true)
    .eq('duration_days', CATALOG_PLAN_DURATION_DAYS)
    .gt('data_gb', CATALOG_PLAN_MIN_DATA_GB);
  if (plansError) {
    // Non-fatal: still return destinations with 0 pricing. The error flag is
    // reserved for a destinations-query failure (drives the UXD-06 banner).
    console.error('getCatalog plans error:', plansError);
  }

  // Index plans by destination for O(1) enrichment.
  const byDest = new Map<string, { data_gb: number; retail_price_cents: number }[]>();
  for (const p of plans ?? []) {
    const arr = byDest.get(p.destination_id) ?? [];
    arr.push({ data_gb: p.data_gb, retail_price_cents: p.retail_price_cents });
    byDest.set(p.destination_id, arr);
  }

  const enrich = (d: Destination): CatalogDestination => {
    // "From $X" must be a price someone can actually pay — sold-out 2GB plans
    // are usually the cheapest, so they are left out of the headline numbers.
    const ps = (byDest.get(d.id) ?? []).filter((p) => !isSoldOut(p.data_gb));
    const startingPriceCents = ps.length
      ? Math.min(...ps.map((p) => p.retail_price_cents))
      : 0;
    const bestDiscountPercent = ps.length
      ? Math.max(...ps.map((p) => getDiscountPercent(p.retail_price_cents, p.data_gb)))
      : 0;
    return { ...d, startingPriceCents, bestDiscountPercent };
  };

  const enriched = curated.map(enrich);
  return {
    destinations: enriched.filter((d) => !REGIONAL_BUCKETS.has(d.region_bucket ?? '')),
    regionalPlans: enriched.filter((d) => REGIONAL_BUCKETS.has(d.region_bucket ?? '')),
    error: false,
  };
}

/**
 * Every active destination with its purchasable catalog plans, in one batched
 * read. Used by machine-readable surfaces (/llms.txt) that list the whole
 * catalog; storefront pages keep using getCatalog / listPlansForDestination.
 */
export async function listDestinationsWithPlans(): Promise<
  { destination: Destination; plans: Pick<Plan, 'data_gb' | 'retail_price_cents'>[] }[]
> {
  const supabase = catalogClient();
  const { data: destinationRows, error } = await supabase
    .from('destinations')
    .select(DESTINATION_COLUMNS)
    .eq('is_active', true)
    .order('popularity_rank', { ascending: true });
  if (error || !destinationRows) {
    console.error('listDestinationsWithPlans destinations error:', error);
    return [];
  }
  // PostgREST caps a response at 1000 rows and the full catalog is larger, so
  // read plans in destination chunks (in parallel) instead of one query.
  const ids = destinationRows.map((d) => d.id);
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 40) chunks.push(ids.slice(i, i + 40));
  const results = await Promise.all(
    chunks.map((chunk) =>
      supabase
        .from('plans')
        .select('destination_id, data_gb, retail_price_cents')
        .in('destination_id', chunk)
        .eq('is_active', true)
        .eq('duration_days', CATALOG_PLAN_DURATION_DAYS)
        .gt('data_gb', CATALOG_PLAN_MIN_DATA_GB),
    ),
  );
  const plans = results.flatMap((r) => {
    if (r.error) console.error('listDestinationsWithPlans plans error:', r.error);
    return r.data ?? [];
  });
  const byDest = new Map<string, Pick<Plan, 'data_gb' | 'retail_price_cents'>[]>();
  for (const p of plans ?? []) {
    const arr = byDest.get(p.destination_id) ?? [];
    arr.push({ data_gb: p.data_gb, retail_price_cents: p.retail_price_cents });
    byDest.set(p.destination_id, arr);
  }
  return destinationRows.map((destination) => ({
    destination,
    plans: byDest.get(destination.id) ?? [],
  }));
}
