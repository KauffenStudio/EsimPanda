import type { MetadataRoute } from 'next';

// Keep transactional / private / auth routes out of the index so crawl budget
// goes to indexable marketing + destination pages. Patterns use a wildcard for
// the locale segment (e.g. /en/checkout, /pt/dashboard).
const DISALLOW = [
  '/api/',
  '/r/',
  '/*/checkout',
  '/*/dashboard',
  '/*/profile',
  '/*/login',
  '/*/signup',
  '/*/forgot-password',
  '/*/reset-password',
  '/*/admin',
];

// AI search + assistant crawlers, named explicitly. A crawler obeys only the
// most specific group that matches it, so each named group repeats DISALLOW.
// OAI-SearchBot decides whether ChatGPT search can cite us; GPTBot/ClaudeBot
// feed model training (which shapes what assistants know about the brand
// without searching), so both kinds are allowed on purpose.
const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot',
  'Applebot-Extended',
  'bingbot',
  'DuckAssistBot',
  'meta-externalagent',
  'MistralAI-User',
];

export default function robots(): MetadataRoute.Robots {
  const host = process.env.NEXT_PUBLIC_SITE_URL || 'https://esimpanda.co';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: DISALLOW },
    ],
    sitemap: `${host}/sitemap.xml`,
    host,
  };
}
