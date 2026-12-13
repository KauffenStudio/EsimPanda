function isoToFlag(isoCode: string): string {
  return isoCode
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join('');
}

interface DestinationHeroProps {
  /** Localized H1, e.g. "Japan eSIM" / "eSIM Japão" / "日本 eSIM". */
  title: string;
  intro: string;
  countryName: string;
  isoCode: string;
  isRegional?: boolean;
}

export function DestinationHero({ title, intro, countryName, isoCode, isRegional }: DestinationHeroProps) {
  // Only real ISO-3166 alpha-2 codes map to a flag emoji; synthetic codes
  // (EUROPE, PRA, BES2…) would render as stray regional-indicator letters.
  const flag = isRegional || isoCode.length !== 2 ? null : isoToFlag(isoCode);

  return (
    <section className="pt-12 pb-6">
      <div className="flex items-center gap-3 mb-3">
        {flag && (
          <span style={{ fontSize: '3rem' }} role="img" aria-label={countryName}>
            {flag}
          </span>
        )}
        <h1 className="text-[32px] font-bold leading-tight dark:text-gray-100">{title}</h1>
      </div>
      <p className="text-base font-normal text-gray-600 dark:text-gray-400 max-w-[640px]">{intro}</p>
    </section>
  );
}
