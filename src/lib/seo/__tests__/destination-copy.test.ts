import { describe, it, expect } from 'vitest';
import {
  buildDestinationCopy,
  summarizePlans,
  DESTINATION_LOCALES,
  type DestinationFacts,
} from '@/lib/seo/destination-copy';
import { buildDestinationFacts } from '@/lib/seo/destination-facts';
import { DESTINATION_NETWORKS } from '@/data/destination-networks';
import type { Destination } from '@/lib/db/destinations';

const NOW = new Date('2026-12-13T12:00:00Z');

const japanFacts: DestinationFacts = {
  name: 'Japan',
  isRegional: false,
  networks: ['KDDI'],
  generation: '5G',
  countryCount: null,
  cheapest: { gb: 3, cents: 1159 },
  bestPerGb: { gb: 50, cents: 6399 },
  sizesGb: [3, 5, 8, 20, 50],
};

function destination(over: Partial<Destination>): Destination {
  return {
    id: 'd1',
    name: 'Japan',
    slug: 'japan',
    iso_code: 'JP',
    region: 'country',
    region_bucket: null,
    image_url: null,
    popularity_rank: 1,
    is_active: true,
    ...over,
  };
}

describe('summarizePlans', () => {
  it('picks the cheapest plan, the best price per GB and sorted unique sizes', () => {
    const s = summarizePlans([
      { data_gb: 20, retail_price_cents: 3199 },
      { data_gb: 3, retail_price_cents: 1159 },
      { data_gb: 50, retail_price_cents: 6399 },
      { data_gb: 3, retail_price_cents: 1159 },
    ]);
    expect(s.cheapest).toEqual({ gb: 3, cents: 1159 });
    expect(s.bestPerGb).toEqual({ gb: 50, cents: 6399 });
    expect(s.sizesGb).toEqual([3, 20, 50]);
  });

  it('returns nulls for an empty plan list', () => {
    expect(summarizePlans([])).toEqual({ cheapest: null, bestPerGb: null, sizesGb: [] });
  });
});

describe('buildDestinationFacts', () => {
  it('excludes sold-out tiers from the quoted prices', () => {
    const f = buildDestinationFacts(
      destination({}),
      [
        { data_gb: 2, retail_price_cents: 999 }, // sold out
        { data_gb: 3, retail_price_cents: 1159 },
      ],
      'Japan',
    );
    expect(f.cheapest).toEqual({ gb: 3, cents: 1159 });
    expect(f.sizesGb).toEqual([3]);
  });

  it('attaches the supplier network for countries', () => {
    const f = buildDestinationFacts(destination({}), [], 'Japan');
    expect(f.networks).toEqual(['KDDI']);
    expect(f.generation).toBe('5G');
    expect(f.isRegional).toBe(false);
  });

  it('treats multi-country rows as regional and reads the country count', () => {
    const f = buildDestinationFacts(
      destination({ name: 'Europe (44 countries)', iso_code: 'EUROPE', region: 'region' }),
      [],
      'Europe (44 countries)',
    );
    expect(f.isRegional).toBe(true);
    expect(f.networks).toBeNull();
    expect(f.countryCount).toBe(44);
  });
});

describe('buildDestinationCopy', () => {
  it('states the real price, network and validity in the English answer', () => {
    const c = buildDestinationCopy('en', japanFacts, NOW);
    expect(c.h1).toBe('Japan eSIM');
    expect(c.quickAnswer).toContain('$11.59 for 3 GB');
    expect(c.quickAnswer).toContain('KDDI');
    expect(c.quickAnswer).toContain('30 days');
    expect(c.metaTitle).toBe('Japan eSIM from $11.59 — 30-Day Data Plans');
  });

  it('never tells buyers a carrier-locked phone works', () => {
    for (const locale of DESTINATION_LOCALES) {
      const c = buildDestinationCopy(locale, japanFacts, NOW);
      const all = [c.quickAnswer, ...c.faqs.map((f) => f.answer)].join(' ');
      expect(all).not.toMatch(/regardless of carrier lock|don't need to unlock/i);
    }
  });

  it('localizes every visible string for all six locales', () => {
    const english = buildDestinationCopy('en', japanFacts, NOW);
    for (const locale of DESTINATION_LOCALES.filter((l) => l !== 'en')) {
      const c = buildDestinationCopy(locale, { ...japanFacts, name: 'X' }, NOW);
      expect(c.faqHeading).not.toBe(english.faqHeading);
      expect(c.plansHeading).not.toBe(english.plansHeading);
      expect(c.faqs).toHaveLength(english.faqs.length);
      expect(c.facts.length).toBe(english.facts.length);
    }
  });

  it('omits network claims when the supplier list has none', () => {
    const c = buildDestinationCopy('en', { ...japanFacts, networks: null, generation: null }, NOW);
    expect(c.quickAnswer).not.toContain('connects to');
    expect(c.facts.find((r) => r.label === 'Networks')).toBeUndefined();
    expect(c.faqs).toHaveLength(6);
  });

  it('does not invent prices when nothing is on sale', () => {
    const c = buildDestinationCopy(
      'pt',
      { ...japanFacts, cheapest: null, bestPerGb: null, sizesGb: [] },
      NOW,
    );
    expect(c.quickAnswer).not.toMatch(/\d+,\d{2}/);
    expect(c.metaTitle).toBe('eSIM X — Planos de Dados para Viagem'.replace('X', japanFacts.name));
  });
});

describe('DESTINATION_NETWORKS', () => {
  it('uses current retail brand names', () => {
    expect(DESTINATION_NETWORKS.PT.networks).toEqual(['Vodafone', 'NOS']);
    expect(DESTINATION_NETWORKS.PRA.networks).toContain('MEO');
    expect(DESTINATION_NETWORKS.ES.networks).toContain('Movistar');
    expect(DESTINATION_NETWORKS.DE.networks).not.toContain('E-Plus');
  });
});
