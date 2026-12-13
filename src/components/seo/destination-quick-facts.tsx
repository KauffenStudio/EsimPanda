import type { FactRow } from '@/lib/seo/destination-copy';

interface DestinationQuickFactsProps {
  heading: string;
  answer: string;
  facts: FactRow[];
  footnote: string;
}

/**
 * Direct answer + fact table near the top of every destination page.
 *
 * Server-rendered on purpose: AI search crawlers (OAI-SearchBot, PerplexityBot)
 * read raw HTML without running JavaScript, and they favour a short,
 * self-contained passage with concrete numbers early on the page.
 */
export function DestinationQuickFacts({ heading, answer, facts, footnote }: DestinationQuickFactsProps) {
  return (
    <section
      aria-labelledby="quick-facts-heading"
      className="rounded-2xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark p-5 md:p-6"
    >
      <h2 id="quick-facts-heading" className="text-xl md:text-2xl font-bold tracking-tight dark:text-gray-100">
        {heading}
      </h2>
      <p className="quick-answer mt-3 text-base leading-relaxed text-gray-700 dark:text-gray-300 max-w-[72ch]">
        {answer}
      </p>
      <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 text-sm">
        {facts.map((row) => (
          <div
            key={row.label}
            className="flex justify-between gap-4 py-2.5 border-b border-border dark:border-border-dark"
          >
            <dt className="text-gray-500 dark:text-gray-400">{row.label}</dt>
            <dd className="font-semibold text-right dark:text-gray-100">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{footnote}</p>
    </section>
  );
}
