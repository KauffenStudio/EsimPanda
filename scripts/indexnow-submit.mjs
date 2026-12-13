#!/usr/bin/env node
/**
 * Submit every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam,
 * Naver…). Bing's index is the search backbone ChatGPT search draws on, so
 * telling it about new/changed pages right away shortens the time before
 * ChatGPT can cite them.
 *
 * Usage: node scripts/indexnow-submit.mjs [siteUrl]
 * The key file lives at public/<KEY>.txt (IndexNow ownership proof).
 */
const SITE = (process.argv[2] || process.env.SITE_URL || 'https://esimpanda.co').replace(/\/$/, '');
const KEY = '6cd16523e220ee742d35505f88720dc9';
const BATCH = 10_000; // IndexNow max URLs per request

const res = await fetch(`${SITE}/sitemap.xml`);
if (!res.ok) throw new Error(`sitemap fetch failed: ${res.status}`);
const xml = await res.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
urls.push(`${SITE}/llms.txt`);
console.log(`Submitting ${urls.length} URLs from ${SITE}`);

const host = new URL(SITE).host;
for (let i = 0; i < urls.length; i += BATCH) {
  const batch = urls.slice(i, i + BATCH);
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: batch }),
  });
  console.log(`batch ${i / BATCH + 1}: HTTP ${r.status} ${await r.text()}`);
  if (r.status >= 400) process.exitCode = 1;
}
