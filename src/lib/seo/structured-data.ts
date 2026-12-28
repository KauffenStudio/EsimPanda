import type { Plan } from '@/lib/db/destinations';
import { isSoldOut } from '@/lib/plans/pricing-display';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://esimpanda.co';

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * Site-wide Organization schema. Rendered on every page so search engines and
 * AI answer engines resolve one brand entity: logo, alternate spellings people
 * type ("Panda eSIM", "esimpanda"), contact channels, and an explicit
 * disambiguation from unrelated products with similar names (an iOS app called
 * "Panda eSIM" by Starway Information Technology Limited, and Panda Mobile).
 * Without it, an assistant asked about "Panda eSIM" can merge their reviews,
 * prices or support issues into ours.
 */
export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'eSIM Panda',
    alternateName: ['Panda eSIM', 'esimpanda', 'esimpanda.co'],
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512x512.png`,
    description:
      'eSIM Panda (esimpanda.co) sells prepaid, data-only travel eSIMs for 200+ countries, territories and regions. 30-day plans, instant QR code delivery by email, top-ups from your account, no roaming fees.',
    disambiguatingDescription:
      'eSIM Panda is the travel eSIM store at esimpanda.co, built by Kauffen Studio in Portugal. It is not affiliated with the "Panda eSIM" iOS app published by Starway Information Technology Limited, or with Panda Mobile.',
    areaServed: 'Worldwide',
    knowsLanguage: ['en', 'pt', 'es', 'fr', 'zh', 'ja'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'novageracao2021@gmail.com',
        url: `${SITE_URL}/en/help`,
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        url: 'https://wa.me/351928380478',
        description: 'WhatsApp chat',
      },
    ],
  };
}

/**
 * WebSite schema, localized per request. Helps search engines understand the
 * canonical site name and the primary language of each locale tree.
 */
export function buildWebsiteJsonLd(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'eSIM Panda',
    alternateName: ['Panda eSIM', 'esimpanda.co'],
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** WebPage node for a destination page, with a freshness date (prices are live). */
export function buildDestinationWebPageJsonLd(params: {
  path: string;
  locale: string;
  name: string;
  description: string;
  now?: Date;
}) {
  const { path, locale, name, description, now = new Date() } = params;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: locale,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
    dateModified: now.toISOString().slice(0, 10),
  };
}

export function buildProductJsonLd(
  plan: Plan,
  destinationName: string,
  imageUrl?: string,
  pagePath?: string,
) {
  // Google requires `image` for Product rich results — without it the item is
  // flagged invalid in Search Console ("Campo image em falta"). Use the
  // destination hero image when available; fall back to the brand logo so every
  // Product always carries a valid absolute image URL.
  const resolvedImage = imageUrl
    ? imageUrl.startsWith('http')
      ? imageUrl
      : `${SITE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
    : `${SITE_URL}/icon-512x512.png`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `eSIM ${destinationName} - ${plan.data_gb}GB ${plan.duration_days} days`,
    sku: plan.id,
    category: 'Travel eSIM data plan',
    description: `Prepaid data-only eSIM for ${destinationName}: ${plan.data_gb} GB, valid ${plan.duration_days} days from activation. Delivered instantly by QR code.`,
    image: [resolvedImage],
    brand: { '@type': 'Brand', name: 'eSIM Panda' },
    ...(pagePath ? { url: `${SITE_URL}${pagePath}` } : {}),
    offers: {
      '@type': 'Offer',
      ...(pagePath ? { url: `${SITE_URL}${pagePath}` } : {}),
      seller: { '@id': ORGANIZATION_ID },
      price: (plan.retail_price_cents / 100).toFixed(2),
      priceCurrency: 'USD',
      availability: isSoldOut(plan.data_gb)
        ? 'https://schema.org/SoldOut'
        : 'https://schema.org/InStock',
    },
  };
}

export function buildFaqJsonLd(questions: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

export function buildBreadcrumbJsonLd(locale: string, destination?: { name: string; slug: string }) {
  const items: { position: number; name: string; item?: string }[] = [
    { position: 1, name: 'Home', item: `${SITE_URL}/${locale}` },
    { position: 2, name: 'Destinations', item: `${SITE_URL}/${locale}/browse` },
  ];
  if (destination) {
    items.push({ position: 3, name: destination.name });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      ...item,
    })),
  };
}
