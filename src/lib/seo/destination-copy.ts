/**
 * Localized, fact-based copy for the /[locale]/esim/[slug] destination pages.
 *
 * Why this exists: the destination pages used to render the same English hero,
 * headings and FAQ on every locale, so /pt/esim/japan, /ja/esim/japan, etc. had
 * nothing to rank or be quoted for outside English. AI answer engines (ChatGPT
 * search, Perplexity, Google AI Overviews) quote short, self-contained passages
 * with concrete facts — price, network, validity — so each page now opens with
 * a direct answer and a fact table built from live catalog data.
 *
 * Every claim here must stay true for every destination:
 *  - plans are 30-day (catalog curation in lib/db/destinations.ts)
 *  - data-only, no local number (Celitech)
 *  - validity starts on first connection at the destination (help.faq.q4)
 *  - refund only before activation (help.faq.q6)
 *  - a carrier-locked phone cannot use a third-party eSIM
 *
 * French and Portuguese need an article before most country names ("au Japon",
 * "no Japão"), so sentences use the noun form "eSIM {name}" instead of
 * "eSIM pour/para {name}" to stay grammatical for all ~215 destinations.
 */
import type { FaqItem } from '@/lib/seo/faq-templates';
import type { NetworkGeneration } from '@/data/destination-networks';

export const DESTINATION_LOCALES = ['en', 'pt', 'es', 'fr', 'zh', 'ja'] as const;

export interface DestinationFacts {
  name: string; // localized display name
  isRegional: boolean;
  networks: readonly string[] | null;
  generation: NetworkGeneration | null;
  /** Cheapest purchasable plan (sold-out tiers excluded). */
  cheapest: { gb: number; cents: number } | null;
  /** Plan with the lowest price per GB. */
  bestPerGb: { gb: number; cents: number } | null;
  /** Purchasable plan sizes in GB, ascending. */
  sizesGb: number[];
  /** Countries covered, for multi-country plans when known. */
  countryCount: number | null;
}

export interface FactRow {
  label: string;
  value: string;
}

export interface DestinationCopy {
  h1: string;
  intro: string;
  quickHeading: string;
  quickAnswer: string;
  facts: FactRow[];
  footnote: string;
  plansHeading: string;
  noPlansTitle: string;
  noPlansBody: string;
  faqHeading: string;
  faqs: FaqItem[];
  metaTitle: string;
  metaDescription: string;
}

// ── formatting helpers ──────────────────────────────────────────────────────

const INTL_LOCALE: Record<string, string> = {
  en: 'en-US',
  pt: 'pt-PT',
  es: 'es-ES',
  fr: 'fr-FR',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

function intlLocale(locale: string): string {
  return INTL_LOCALE[locale] ?? 'en-US';
}

export function formatUsd(cents: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

function formatList(items: readonly string[], locale: string): string {
  return new Intl.ListFormat(intlLocale(locale), { style: 'long', type: 'conjunction' }).format(items);
}

function formatMonth(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', year: 'numeric' }).format(date);
}

interface Derived {
  name: string;
  nets: string | null;
  from: string | null;
  fromGb: number | null;
  perGb: string | null;
  perGbPlan: number | null;
  sizes: string;
  month: string;
  count: number | null;
  generation: NetworkGeneration | null;
}

function derive(locale: string, f: DestinationFacts, now: Date): Derived {
  const perGbCents = f.bestPerGb ? f.bestPerGb.cents / f.bestPerGb.gb : null;
  return {
    name: f.name,
    nets: f.networks && f.networks.length ? formatList(f.networks, locale) : null,
    from: f.cheapest ? formatUsd(f.cheapest.cents, locale) : null,
    fromGb: f.cheapest?.gb ?? null,
    perGb: perGbCents !== null ? formatUsd(Math.round(perGbCents), locale) : null,
    perGbPlan: f.bestPerGb?.gb ?? null,
    sizes: f.sizesGb.length ? `${formatList(f.sizesGb.map(String), locale)} GB` : '',
    month: formatMonth(now, locale),
    count: f.countryCount,
    generation: f.generation,
  };
}

// ── per-locale copy ─────────────────────────────────────────────────────────

type Builder = (d: Derived, f: DestinationFacts) => DestinationCopy;

const en: Builder = (d, f) => {
  const gen = d.generation === '5G' ? 'up to 5G' : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const netSentence = d.nets ? ` In ${d.name} it connects to ${d.nets}${gen ? ` (${gen})` : ''}.` : '';
  const coverage = f.isRegional
    ? `${d.count ? ` and covers ${d.count} countries` : ''}. One eSIM works in every covered country, so you don't need a new plan at each border.`
    : '.';
  const priced = d.from
    ? `eSIM Panda's ${d.name} eSIM starts at ${d.from} for ${d.fromGb} GB${coverage} Plans come in ${d.sizes}, each valid for 30 days from activation${d.perGb ? `, and the lowest price per gigabyte is ${d.perGb} on the ${d.perGbPlan} GB plan` : ''}.`
    : `eSIM Panda is adding ${d.name} plans; none are on sale right now.`;
  return {
    h1: `${d.name} eSIM`,
    intro: f.isRegional
      ? `One prepaid eSIM for ${d.name}. Buy online, scan the QR code and stay connected as you cross borders, with no physical SIM and no roaming bill.`
      : `Prepaid mobile data for ${d.name}. Buy online, scan the QR code and you're connected when you land, with no physical SIM and no roaming bill.`,
    quickHeading: `How much does a ${d.name} eSIM cost?`,
    quickAnswer: `${priced}${netSentence} It is data-only: there is no local phone number, and your home SIM can stay on for calls and texts. You need an eSIM-compatible phone that is not locked to a carrier.`,
    facts: [
      ...(d.nets ? [{ label: 'Networks', value: d.nets }] : []),
      ...(gen ? [{ label: 'Network type', value: gen.charAt(0).toUpperCase() + gen.slice(1) }] : []),
      ...(f.isRegional && d.count ? [{ label: 'Coverage', value: `${d.count} countries` }] : []),
      ...(d.sizes ? [{ label: 'Plans', value: `${d.sizes} · 30 days` }] : []),
      ...(d.from ? [{ label: 'Price from', value: `${d.from} (${d.fromGb} GB)` }] : []),
      ...(d.perGb ? [{ label: 'Lowest price per GB', value: `${d.perGb}/GB (${d.perGbPlan} GB plan)` }] : []),
      { label: 'Phone number', value: 'Data only, no local number' },
      { label: 'Delivery', value: 'Instant QR code, on screen and by email' },
      { label: 'Top-ups', value: 'Yes, from your account' },
    ],
    footnote: `Prices in US dollars, before VAT where it applies. Updated ${d.month}.`,
    plansHeading: f.isRegional ? `${d.name} plans` : 'Available plans',
    noPlansTitle: 'No plans available right now',
    noPlansBody: `We're adding plans for ${d.name}. In the meantime, check our regional and Global plans.`,
    faqHeading: 'Frequently asked questions',
    faqs: [
      ...(d.nets
        ? [{
            question: `Which network does the ${d.name} eSIM use?`,
            answer: `eSIM Panda's ${d.name} plans run on ${d.nets}${gen ? `, ${gen}` : ''}. Coverage follows that network, so signal in remote areas can vary.`,
          }]
        : []),
      {
        question: `How do I install the ${d.name} eSIM?`,
        answer: 'After payment the QR code appears on screen and is emailed to you. On your phone open Settings → Mobile Data (Cellular on iPhone) → Add eSIM, scan the code, and turn on data roaming for the eSIM line. It takes about two minutes; do it before you fly while you still have Wi-Fi.',
      },
      {
        question: 'Does my phone need to be unlocked?',
        answer: 'Yes. Your phone must support eSIM and must not be locked to a carrier. That includes iPhone XS/XR and later and most Google Pixel and Samsung Galaxy phones from 2020 onward; look for "Add eSIM" in your settings.',
      },
      {
        question: 'When do the 30 days start?',
        answer: `When the eSIM first connects to a network in ${d.name}, not on the day you buy it. You can buy and install it a few days before the trip.`,
      },
      {
        question: 'Can I keep my WhatsApp and my home number?',
        answer: 'Yes. The eSIM only carries data. Your home SIM stays in the phone for calls and texts, and WhatsApp keeps your usual number because it is tied to your account, not to the SIM. Turn off data roaming on your home line to avoid roaming charges.',
      },
      {
        question: 'What happens if I run out of data?',
        answer: 'Top up from your eSIM Panda account: open My eSIMs, choose the eSIM and pick a top-up. The extra data goes onto the same eSIM, so there is no new QR code to scan.',
      },
      {
        question: 'Can I get a refund?',
        answer: 'Yes, if the eSIM has not been activated: email us and we will refund it. Once a plan is active the data is already live, so it cannot be refunded.',
      },
    ],
    metaTitle: d.from ? `${d.name} eSIM from ${d.from} — 30-Day Data Plans` : `${d.name} eSIM — Travel Data Plans`,
    metaDescription: `Prepaid ${d.name} eSIM${d.from ? ` from ${d.from}` : ''}.${d.nets ? ` Runs on ${d.nets}${gen ? `, ${gen}` : ''}.` : ''} 30-day plans, instant QR code delivery, top up anytime.`,
  };
};

const pt: Builder = (d, f) => {
  const gen = d.generation === '5G' ? 'até 5G' : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const many = (f.networks?.length ?? 0) > 1;
  const netSentence = d.nets ? ` O eSIM ${d.name} liga-se ${many ? 'às redes' : 'à rede'} ${d.nets}${gen ? ` (${gen})` : ''}.` : '';
  const coverage = f.isRegional
    ? `${d.count ? ` e cobre ${d.count} países` : ''}. Um só eSIM funciona em todos os países cobertos, sem precisar de um plano novo em cada fronteira.`
    : '.';
  const priced = d.from
    ? `O eSIM ${d.name} da eSIM Panda custa a partir de ${d.from} por ${d.fromGb} GB${coverage} Há planos de ${d.sizes}, todos válidos durante 30 dias a contar da ativação${d.perGb ? `, e o preço mais baixo por gigabyte é ${d.perGb} no plano de ${d.perGbPlan} GB` : ''}.`
    : `A eSIM Panda está a adicionar planos para o destino ${d.name}; de momento não há nenhum à venda.`;
  return {
    h1: `eSIM ${d.name}`,
    intro: f.isRegional
      ? `Um só eSIM pré-pago para a região ${d.name}. Compre online, leia o código QR e mantenha-se ligado ao atravessar fronteiras, sem cartão SIM físico nem fatura de roaming.`
      : `Dados móveis pré-pagos para viajar. Compre o eSIM ${d.name} online, leia o código QR e fica ligado assim que aterra, sem cartão SIM físico nem fatura de roaming.`,
    quickHeading: `Quanto custa um eSIM ${d.name}?`,
    quickAnswer: `${priced}${netSentence} É só de dados: não inclui número de telefone local, e o seu SIM habitual pode continuar ativo para chamadas e SMS. Precisa de um telemóvel compatível com eSIM e desbloqueado (não bloqueado a uma operadora).`,
    facts: [
      ...(d.nets ? [{ label: 'Redes', value: d.nets }] : []),
      ...(gen ? [{ label: 'Tipo de rede', value: gen.charAt(0).toUpperCase() + gen.slice(1) }] : []),
      ...(f.isRegional && d.count ? [{ label: 'Cobertura', value: `${d.count} países` }] : []),
      ...(d.sizes ? [{ label: 'Planos', value: `${d.sizes} · 30 dias` }] : []),
      ...(d.from ? [{ label: 'Preço desde', value: `${d.from} (${d.fromGb} GB)` }] : []),
      ...(d.perGb ? [{ label: 'Preço mais baixo por GB', value: `${d.perGb}/GB (plano de ${d.perGbPlan} GB)` }] : []),
      { label: 'Número de telefone', value: 'Só dados, sem número local' },
      { label: 'Entrega', value: 'Código QR imediato, no ecrã e por email' },
      { label: 'Carregamentos', value: 'Sim, a partir da sua conta' },
    ],
    footnote: `Preços em dólares americanos, sem IVA quando aplicável. Atualizado em ${d.month}.`,
    plansHeading: f.isRegional ? `Planos ${d.name}` : 'Planos disponíveis',
    noPlansTitle: 'De momento não há planos disponíveis',
    noPlansBody: 'Estamos a adicionar planos para este destino. Entretanto, veja os nossos planos regionais e o plano Global.',
    faqHeading: 'Perguntas frequentes',
    faqs: [
      ...(d.nets
        ? [{
            question: `Que rede usa o eSIM ${d.name}?`,
            answer: `Os planos ${d.name} da eSIM Panda funcionam ${many ? 'nas redes' : 'na rede'} ${d.nets}${gen ? `, ${gen}` : ''}. A cobertura é a ${many ? 'dessas redes' : 'dessa rede'}, por isso o sinal em zonas remotas pode variar.`,
          }]
        : []),
      {
        question: `Como instalo o eSIM ${d.name}?`,
        answer: 'Depois do pagamento, o código QR aparece no ecrã e é enviado por email. No telemóvel abra Definições → Dados móveis → Adicionar eSIM, leia o código e ative o roaming de dados na linha do eSIM. Demora cerca de dois minutos; faça-o antes de viajar, enquanto ainda tem Wi-Fi.',
      },
      {
        question: 'O telemóvel tem de estar desbloqueado?',
        answer: 'Sim. O telemóvel tem de ser compatível com eSIM e não pode estar bloqueado a uma operadora. Isso inclui o iPhone XS/XR e posteriores e a maioria dos Google Pixel e Samsung Galaxy a partir de 2020; procure "Adicionar eSIM" nas definições.',
      },
      {
        question: 'Quando começam a contar os 30 dias?',
        answer: 'Quando o eSIM se liga pela primeira vez a uma rede no destino, e não no dia da compra. Pode comprá-lo e instalá-lo alguns dias antes da viagem.',
      },
      {
        question: 'Posso manter o WhatsApp e o meu número?',
        answer: 'Sim. O eSIM só trata dos dados. O seu SIM habitual fica no telemóvel para chamadas e SMS, e o WhatsApp mantém o número de sempre porque está ligado à sua conta e não ao SIM. Desligue o roaming de dados na linha habitual para evitar custos de roaming.',
      },
      {
        question: 'E se ficar sem dados?',
        answer: 'Carregue a partir da sua conta eSIM Panda: abra Os meus eSIMs, escolha o eSIM e selecione um carregamento. Os dados extra entram no mesmo eSIM, sem novo código QR para ler.',
      },
      {
        question: 'Posso pedir reembolso?',
        answer: 'Sim, se o eSIM ainda não tiver sido ativado: envie-nos um email e fazemos o reembolso. Depois de o plano estar ativo os dados já estão disponíveis, por isso não pode ser reembolsado.',
      },
    ],
    metaTitle: d.from ? `eSIM ${d.name} desde ${d.from} — Planos de Dados de 30 Dias` : `eSIM ${d.name} — Planos de Dados para Viagem`,
    metaDescription: `eSIM ${d.name} pré-pago${d.from ? ` desde ${d.from}` : ''}.${d.nets ? ` ${many ? 'Redes' : 'Rede'} ${d.nets}${gen ? `, ${gen}` : ''}.` : ''} Planos de 30 dias, código QR imediato e carregamentos a qualquer momento.`,
  };
};

const es: Builder = (d, f) => {
  const gen = d.generation === '5G' ? 'hasta 5G' : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const netSentence = d.nets ? ` El eSIM ${d.name} se conecta a ${d.nets}${gen ? ` (${gen})` : ''}.` : '';
  const coverage = f.isRegional
    ? `${d.count ? ` y cubre ${d.count} países` : ''}. Un solo eSIM funciona en todos los países incluidos, sin necesidad de un plan nuevo en cada frontera.`
    : '.';
  const priced = d.from
    ? `El eSIM ${d.name} de eSIM Panda cuesta desde ${d.from} por ${d.fromGb} GB${coverage} Hay planes de ${d.sizes}, todos válidos 30 días desde la activación${d.perGb ? `, y el precio más bajo por gigabyte es ${d.perGb} en el plan de ${d.perGbPlan} GB` : ''}.`
    : `eSIM Panda está añadiendo planes para ${d.name}; ahora mismo no hay ninguno a la venta.`;
  return {
    h1: `eSIM ${d.name}`,
    intro: f.isRegional
      ? `Un solo eSIM prepago para ${d.name}. Cómpralo online, escanea el código QR y sigue conectado al cruzar fronteras, sin SIM física ni factura de roaming.`
      : `Datos móviles prepago para tu viaje. Compra el eSIM ${d.name} online, escanea el código QR y estarás conectado al aterrizar, sin SIM física ni factura de roaming.`,
    quickHeading: `¿Cuánto cuesta un eSIM para ${d.name}?`,
    quickAnswer: `${priced}${netSentence} Es solo de datos: no incluye número de teléfono local y tu SIM de siempre puede seguir activa para llamadas y SMS. Necesitas un móvil compatible con eSIM y libre (no bloqueado por un operador).`,
    facts: [
      ...(d.nets ? [{ label: 'Redes', value: d.nets }] : []),
      ...(gen ? [{ label: 'Tipo de red', value: gen.charAt(0).toUpperCase() + gen.slice(1) }] : []),
      ...(f.isRegional && d.count ? [{ label: 'Cobertura', value: `${d.count} países` }] : []),
      ...(d.sizes ? [{ label: 'Planes', value: `${d.sizes} · 30 días` }] : []),
      ...(d.from ? [{ label: 'Precio desde', value: `${d.from} (${d.fromGb} GB)` }] : []),
      ...(d.perGb ? [{ label: 'Precio más bajo por GB', value: `${d.perGb}/GB (plan de ${d.perGbPlan} GB)` }] : []),
      { label: 'Número de teléfono', value: 'Solo datos, sin número local' },
      { label: 'Entrega', value: 'Código QR al instante, en pantalla y por email' },
      { label: 'Recargas', value: 'Sí, desde tu cuenta' },
    ],
    footnote: `Precios en dólares estadounidenses, sin IVA cuando corresponda. Actualizado en ${d.month}.`,
    plansHeading: f.isRegional ? `Planes ${d.name}` : 'Planes disponibles',
    noPlansTitle: 'Ahora mismo no hay planes disponibles',
    noPlansBody: 'Estamos añadiendo planes para este destino. Mientras tanto, mira nuestros planes regionales y el plan Global.',
    faqHeading: 'Preguntas frecuentes',
    faqs: [
      ...(d.nets
        ? [{
            question: `¿Qué red usa el eSIM ${d.name}?`,
            answer: `Los planes ${d.name} de eSIM Panda funcionan con ${d.nets}${gen ? `, ${gen}` : ''}. La cobertura es la de ${(f.networks?.length ?? 0) > 1 ? 'esas redes' : 'esa red'}, así que la señal en zonas remotas puede variar.`,
          }]
        : []),
      {
        question: `¿Cómo instalo el eSIM ${d.name}?`,
        answer: 'Tras el pago, el código QR aparece en pantalla y te llega por email. En el móvil abre Ajustes → Datos móviles → Añadir eSIM, escanea el código y activa la itinerancia de datos en la línea del eSIM. Tarda unos dos minutos; hazlo antes de volar, mientras tienes Wi-Fi.',
      },
      {
        question: '¿Mi móvil tiene que estar libre?',
        answer: 'Sí. El móvil debe ser compatible con eSIM y no puede estar bloqueado por un operador. Eso incluye el iPhone XS/XR y posteriores y la mayoría de Google Pixel y Samsung Galaxy desde 2020; busca "Añadir eSIM" en los ajustes.',
      },
      {
        question: '¿Cuándo empiezan a contar los 30 días?',
        answer: `Cuando el eSIM se conecta por primera vez a una red en ${d.name}, no el día de la compra. Puedes comprarlo e instalarlo unos días antes del viaje.`,
      },
      {
        question: '¿Puedo mantener WhatsApp y mi número?',
        answer: 'Sí. El eSIM solo lleva los datos. Tu SIM de siempre se queda en el móvil para llamadas y SMS, y WhatsApp mantiene tu número porque está ligado a tu cuenta, no a la SIM. Desactiva la itinerancia de datos en tu línea habitual para evitar cargos de roaming.',
      },
      {
        question: '¿Qué pasa si me quedo sin datos?',
        answer: 'Recarga desde tu cuenta de eSIM Panda: abre Mis eSIMs, elige el eSIM y selecciona una recarga. Los datos extra se añaden al mismo eSIM, sin nuevo código QR.',
      },
      {
        question: '¿Puedo pedir un reembolso?',
        answer: 'Sí, si el eSIM no se ha activado: escríbenos y te lo reembolsamos. Una vez activo el plan, los datos ya están en uso y no se puede reembolsar.',
      },
    ],
    metaTitle: d.from ? `eSIM ${d.name} desde ${d.from} — Planes de Datos de 30 Días` : `eSIM ${d.name} — Planes de Datos para Viajar`,
    metaDescription: `eSIM ${d.name} prepago${d.from ? ` desde ${d.from}` : ''}.${d.nets ? ` ${(f.networks?.length ?? 0) > 1 ? 'Redes' : 'Red'} ${d.nets}${gen ? `, ${gen}` : ''}.` : ''} Planes de 30 días, código QR al instante y recargas cuando quieras.`,
  };
};

const fr: Builder = (d, f) => {
  const gen = d.generation === '5G' ? "jusqu'à la 5G" : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const genShort = d.generation === '5G' ? "Jusqu'à 5G" : gen;
  const many = (f.networks?.length ?? 0) > 1;
  const netSentence = d.nets ? ` L'eSIM ${d.name} se connecte ${many ? 'aux réseaux' : 'au réseau'} ${d.nets}${gen ? ` (${gen})` : ''}.` : '';
  const coverage = f.isRegional
    ? `${d.count ? ` et couvre ${d.count} pays` : ''}. Une seule eSIM fonctionne dans tous les pays couverts : pas besoin d'un nouveau forfait à chaque frontière.`
    : '.';
  const priced = d.from
    ? `L'eSIM ${d.name} d'eSIM Panda coûte à partir de ${d.from} pour ${d.fromGb} Go${coverage} Les forfaits existent en ${d.sizes.replace(/ GB$/, ' Go')}, tous valables 30 jours à partir de l'activation${d.perGb ? `, et le prix le plus bas par gigaoctet est de ${d.perGb} avec le forfait ${d.perGbPlan} Go` : ''}.`
    : `eSIM Panda ajoute des forfaits pour la destination ${d.name} ; aucun n'est en vente pour le moment.`;
  return {
    h1: `eSIM ${d.name}`,
    intro: f.isRegional
      ? `Une seule eSIM prépayée pour la zone ${d.name}. Achetez en ligne, scannez le QR code et restez connecté en passant les frontières, sans carte SIM physique ni facture d'itinérance.`
      : `Data mobile prépayée pour voyager. Achetez l'eSIM ${d.name} en ligne, scannez le QR code et soyez connecté dès l'atterrissage, sans carte SIM physique ni facture d'itinérance.`,
    quickHeading: `Combien coûte une eSIM ${d.name} ?`,
    quickAnswer: `${priced}${netSentence} C'est une eSIM data uniquement : pas de numéro local, et votre SIM habituelle peut rester active pour les appels et SMS. Il faut un téléphone compatible eSIM et désimlocké (non bloqué par un opérateur).`,
    facts: [
      ...(d.nets ? [{ label: 'Réseaux', value: d.nets }] : []),
      ...(genShort ? [{ label: 'Type de réseau', value: genShort }] : []),
      ...(f.isRegional && d.count ? [{ label: 'Couverture', value: `${d.count} pays` }] : []),
      ...(d.sizes ? [{ label: 'Forfaits', value: `${d.sizes.replace(/ GB$/, ' Go')} · 30 jours` }] : []),
      ...(d.from ? [{ label: 'Prix à partir de', value: `${d.from} (${d.fromGb} Go)` }] : []),
      ...(d.perGb ? [{ label: 'Prix le plus bas par Go', value: `${d.perGb}/Go (forfait ${d.perGbPlan} Go)` }] : []),
      { label: 'Numéro de téléphone', value: 'Data uniquement, sans numéro local' },
      { label: 'Livraison', value: 'QR code immédiat, à l’écran et par e-mail' },
      { label: 'Recharges', value: 'Oui, depuis votre compte' },
    ],
    footnote: `Prix en dollars américains, hors TVA le cas échéant. Mis à jour en ${d.month}.`,
    plansHeading: f.isRegional ? `Forfaits ${d.name}` : 'Forfaits disponibles',
    noPlansTitle: 'Aucun forfait disponible pour le moment',
    noPlansBody: 'Nous ajoutons des forfaits pour cette destination. En attendant, consultez nos forfaits régionaux et le forfait Mondial.',
    faqHeading: 'Questions fréquentes',
    faqs: [
      ...(d.nets
        ? [{
            question: `Quel réseau utilise l'eSIM ${d.name} ?`,
            answer: `Les forfaits ${d.name} d'eSIM Panda fonctionnent sur ${many ? 'les réseaux' : 'le réseau'} ${d.nets}${gen ? `, ${gen}` : ''}. La couverture est celle de ${many ? 'ces réseaux' : 'ce réseau'} : le signal peut varier dans les zones isolées.`,
          }]
        : []),
      {
        question: `Comment installer l'eSIM ${d.name} ?`,
        answer: "Après le paiement, le QR code s'affiche à l'écran et vous est envoyé par e-mail. Sur le téléphone, ouvrez Réglages → Données cellulaires → Ajouter une eSIM, scannez le code et activez l'itinérance des données sur la ligne eSIM. Comptez environ deux minutes ; faites-le avant le départ, tant que vous avez du Wi-Fi.",
      },
      {
        question: 'Mon téléphone doit-il être désimlocké ?',
        answer: "Oui. Le téléphone doit être compatible eSIM et ne pas être bloqué par un opérateur. C'est le cas de l'iPhone XS/XR et des modèles suivants, et de la plupart des Google Pixel et Samsung Galaxy depuis 2020 ; cherchez « Ajouter une eSIM » dans les réglages.",
      },
      {
        question: 'Quand commencent les 30 jours ?',
        answer: "Lorsque l'eSIM se connecte pour la première fois à un réseau à destination, et non le jour de l'achat. Vous pouvez l'acheter et l'installer quelques jours avant le voyage.",
      },
      {
        question: 'Puis-je garder WhatsApp et mon numéro ?',
        answer: "Oui. L'eSIM ne gère que la data. Votre SIM habituelle reste dans le téléphone pour les appels et SMS, et WhatsApp garde votre numéro car il est lié à votre compte, pas à la SIM. Désactivez l'itinérance des données sur votre ligne habituelle pour éviter les frais.",
      },
      {
        question: "Que se passe-t-il si je n'ai plus de data ?",
        answer: "Rechargez depuis votre compte eSIM Panda : ouvrez Mes eSIM, choisissez l'eSIM et sélectionnez une recharge. La data supplémentaire s'ajoute à la même eSIM, sans nouveau QR code.",
      },
      {
        question: 'Puis-je être remboursé ?',
        answer: "Oui, si l'eSIM n'a pas été activée : écrivez-nous et nous la remboursons. Une fois le forfait activé, la data est déjà en service et ne peut plus être remboursée.",
      },
    ],
    metaTitle: d.from ? `eSIM ${d.name} dès ${d.from} — Forfaits Data 30 Jours` : `eSIM ${d.name} — Forfaits Data pour Voyager`,
    metaDescription: `eSIM ${d.name} prépayée${d.from ? ` dès ${d.from}` : ''}.${d.nets ? ` ${many ? 'Réseaux' : 'Réseau'} ${d.nets}${gen ? `, ${gen}` : ''}.` : ''} Forfaits 30 jours, QR code immédiat, recharge à tout moment.`,
  };
};

const zh: Builder = (d, f) => {
  const gen = d.generation === '5G' ? '最高 5G' : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const netSentence = d.nets ? `${d.name} eSIM 接入 ${d.nets} 网络${gen ? `（${gen}）` : ''}。` : '';
  const coverage = f.isRegional
    ? `${d.count ? `，覆盖 ${d.count} 个国家和地区` : ''}。一张 eSIM 通用于所有覆盖国家，跨境无需另购套餐。`
    : '。';
  const priced = d.from
    ? `eSIM Panda 的 ${d.name} eSIM 起价 ${d.from}（${d.fromGb} GB）${coverage}套餐有 ${d.sizes} 可选，均自激活起有效 30 天${d.perGb ? `；每 GB 最低价为 ${d.perGb}（${d.perGbPlan} GB 套餐）` : ''}。`
    : `eSIM Panda 正在为${d.name}添加套餐，目前暂无在售。`;
  return {
    h1: `${d.name} eSIM`,
    intro: f.isRegional
      ? `一张预付费 eSIM 畅游${d.name}。在线购买，扫描二维码，跨境保持联网，无需实体 SIM 卡，也没有漫游账单。`
      : `${d.name}旅行预付费流量。在线购买，扫描二维码，落地即可上网，无需实体 SIM 卡，也没有漫游账单。`,
    quickHeading: `${d.name} eSIM 多少钱？`,
    quickAnswer: `${priced}${netSentence}这是纯流量 eSIM：不含当地电话号码，你原来的 SIM 卡可以继续用于通话和短信。手机需支持 eSIM 且未被运营商锁定（无网络锁）。`,
    facts: [
      ...(d.nets ? [{ label: '网络', value: d.nets }] : []),
      ...(gen ? [{ label: '网络类型', value: gen }] : []),
      ...(f.isRegional && d.count ? [{ label: '覆盖范围', value: `${d.count} 个国家和地区` }] : []),
      ...(d.sizes ? [{ label: '套餐', value: `${d.sizes} · 30 天` }] : []),
      ...(d.from ? [{ label: '起价', value: `${d.from}（${d.fromGb} GB）` }] : []),
      ...(d.perGb ? [{ label: '每 GB 最低价', value: `${d.perGb}/GB（${d.perGbPlan} GB 套餐）` }] : []),
      { label: '电话号码', value: '纯流量，无当地号码' },
      { label: '交付', value: '即时二维码，页面显示并发送邮件' },
      { label: '充值', value: '支持，在账户中操作' },
    ],
    footnote: `价格以美元计，适用时不含增值税。更新于 ${d.month}。`,
    plansHeading: f.isRegional ? `${d.name}套餐` : '可选套餐',
    noPlansTitle: '暂无可用套餐',
    noPlansBody: '我们正在为该目的地添加套餐。你可以先看看区域套餐和全球套餐。',
    faqHeading: '常见问题',
    faqs: [
      ...(d.nets
        ? [{
            question: `${d.name} eSIM 使用哪家运营商网络？`,
            answer: `eSIM Panda 的${d.name}套餐使用 ${d.nets} 网络${gen ? `（${gen}）` : ''}。覆盖范围以该网络为准，偏远地区信号可能有所不同。`,
          }]
        : []),
      {
        question: `如何安装${d.name} eSIM？`,
        answer: '付款后二维码会显示在页面上并发送到你的邮箱。在手机上打开 设置 → 蜂窝网络 → 添加 eSIM，扫描二维码，并为 eSIM 线路开启数据漫游。大约两分钟即可完成；建议出发前在有 Wi-Fi 时安装。',
      },
      {
        question: '手机需要解锁吗？',
        answer: '需要。手机必须支持 eSIM，并且没有被运营商锁定。包括 iPhone XS/XR 及之后的机型，以及 2020 年以后的大多数 Google Pixel 和三星 Galaxy 手机；可在设置中查找“添加 eSIM”。注意：中国大陆、香港和澳门销售的大多数 iPhone 不支持 eSIM。',
      },
      {
        question: '30 天从什么时候开始计算？',
        answer: '从 eSIM 首次在目的地连接网络时开始计算，而不是从购买当天开始。你可以在出行前几天购买并安装。',
      },
      {
        question: '可以保留微信、WhatsApp 和原来的号码吗？',
        answer: '可以。eSIM 只提供流量。原来的 SIM 卡留在手机里用于通话和短信，WhatsApp 和微信与账户绑定而不是与 SIM 卡绑定，所以号码不变。关闭原号码的数据漫游即可避免漫游费用。',
      },
      {
        question: '流量用完了怎么办？',
        answer: '在 eSIM Panda 账户中充值：打开“我的 eSIM”，选择该 eSIM 并选择充值套餐。新增流量直接加到同一张 eSIM 上，无需重新扫码。',
      },
      {
        question: '可以退款吗？',
        answer: '可以，前提是 eSIM 尚未激活：给我们发邮件即可退款。套餐一旦激活，流量已开始生效，无法退款。',
      },
    ],
    metaTitle: d.from ? `${d.name} eSIM 低至 ${d.from} — 30 天流量套餐` : `${d.name} eSIM — 旅行流量套餐`,
    metaDescription: `${d.name}预付费 eSIM${d.from ? `，低至 ${d.from}` : ''}。${d.nets ? `使用 ${d.nets} 网络${gen ? `，${gen}` : ''}。` : ''}30 天套餐，即时二维码交付，随时充值。`,
  };
};

const ja: Builder = (d, f) => {
  const gen = d.generation === '5G' ? '最大 5G' : d.generation === 'LTE' ? '4G LTE' : d.generation === '3G' ? '3G' : null;
  const netSentence = d.nets ? `${d.name}では ${d.nets} の回線${gen ? `（${gen}）` : ''}に接続します。` : '';
  const coverage = f.isRegional
    ? `${d.count ? `で、${d.count} か国をカバーします` : 'です'}。1 枚の eSIM で対象国すべてで使えるため、国境を越えるたびに新しいプランを買う必要はありません。`
    : 'です。';
  const priced = d.from
    ? `eSIM Panda の${d.name} eSIM は ${d.fromGb} GB ${d.from}から${coverage}プランは ${d.sizes} から選べ、いずれも開通から 30 日間有効${d.perGb ? `、1 GB あたりの最安値は ${d.perGbPlan} GB プランの ${d.perGb} です` : 'です'}。`
    : `eSIM Panda は${d.name}のプランを準備中で、現在販売中のプランはありません。`;
  return {
    h1: `${d.name} eSIM`,
    intro: f.isRegional
      ? `${d.name}で使えるプリペイド eSIM 1 枚。オンラインで購入して QR コードを読み取れば、国境を越えてもつながったまま。物理 SIM もローミング料金も不要です。`
      : `${d.name}旅行用のプリペイドデータ通信。オンラインで購入して QR コードを読み取れば、到着後すぐにつながります。物理 SIM もローミング料金も不要です。`,
    quickHeading: `${d.name} eSIM の料金は？`,
    quickAnswer: `${priced}${netSentence}データ通信専用のため現地の電話番号は付きません。いつもの SIM は通話と SMS 用にそのまま使えます。eSIM 対応で、キャリアの SIM ロックがかかっていない端末が必要です。`,
    facts: [
      ...(d.nets ? [{ label: '回線', value: d.nets }] : []),
      ...(gen ? [{ label: '通信方式', value: gen }] : []),
      ...(f.isRegional && d.count ? [{ label: '対応エリア', value: `${d.count} か国` }] : []),
      ...(d.sizes ? [{ label: 'プラン', value: `${d.sizes} · 30 日間` }] : []),
      ...(d.from ? [{ label: '最安料金', value: `${d.from}（${d.fromGb} GB）` }] : []),
      ...(d.perGb ? [{ label: '1 GB あたりの最安値', value: `${d.perGb}/GB（${d.perGbPlan} GB プラン）` }] : []),
      { label: '電話番号', value: 'データ専用、現地番号なし' },
      { label: '受け取り', value: 'QR コードを即時表示・メール送信' },
      { label: 'チャージ', value: '可能（アカウントから）' },
    ],
    footnote: `価格は米ドル表示、該当する場合は付加価値税別。${d.month}更新。`,
    plansHeading: f.isRegional ? `${d.name}のプラン` : '販売中のプラン',
    noPlansTitle: '現在ご利用いただけるプランはありません',
    noPlansBody: 'この目的地のプランを準備中です。地域プランやグローバルプランもご覧ください。',
    faqHeading: 'よくある質問',
    faqs: [
      ...(d.nets
        ? [{
            question: `${d.name} eSIM はどの回線を使いますか？`,
            answer: `eSIM Panda の${d.name}プランは ${d.nets} の回線${gen ? `（${gen}）` : ''}を使います。エリアはこの回線に準じるため、山間部などでは電波が弱い場合があります。`,
          }]
        : []),
      {
        question: `${d.name} eSIM の設定方法は？`,
        answer: '決済後、QR コードが画面に表示され、メールでも届きます。端末の 設定 → モバイル通信 → eSIM を追加 で QR コードを読み取り、eSIM 回線のデータローミングをオンにします。所要時間は約 2 分です。Wi-Fi がある出発前の設定がおすすめです。',
      },
      {
        question: 'SIM ロック解除は必要ですか？',
        answer: 'はい。eSIM 対応で、キャリアの SIM ロックがかかっていない端末が必要です。iPhone XS/XR 以降、2020 年以降の多くの Google Pixel と Samsung Galaxy が対応しています。設定に「eSIM を追加」があるか確認してください。',
      },
      {
        question: '30 日間はいつから数えますか？',
        answer: '購入日ではなく、渡航先で eSIM が初めて回線に接続した時点から数えます。出発の数日前に購入・設定しておけます。',
      },
      {
        question: 'LINE や WhatsApp、いつもの番号はそのまま使えますか？',
        answer: 'はい。eSIM はデータ通信のみを担当します。いつもの SIM は端末に入れたまま通話と SMS に使え、LINE や WhatsApp はアカウントに紐づいているため番号は変わりません。ローミング料金を避けるため、いつもの回線のデータローミングはオフにしてください。',
      },
      {
        question: 'データを使い切ったらどうなりますか？',
        answer: 'eSIM Panda のアカウントからチャージできます。「マイ eSIM」で対象の eSIM を選び、チャージプランを選択してください。追加データは同じ eSIM に加算されるので、QR コードの再読み取りは不要です。',
      },
      {
        question: '返金はできますか？',
        answer: 'eSIM が未開通であれば可能です。メールでご連絡いただければ返金します。開通後はデータが利用可能になっているため返金できません。',
      },
    ],
    metaTitle: d.from ? `${d.name} eSIM ${d.from}から — 30日間データプラン` : `${d.name} eSIM — 旅行用データプラン`,
    metaDescription: `${d.name}のプリペイド eSIM${d.from ? `、${d.from}から` : ''}。${d.nets ? `${d.nets} 回線${gen ? `・${gen}` : ''}。` : ''}30 日間プラン、QR コード即時発行、いつでもチャージ可能。`,
  };
};

const BUILDERS: Record<string, Builder> = { en, pt, es, fr, zh, ja };

export function buildDestinationCopy(
  locale: string,
  facts: DestinationFacts,
  now: Date = new Date(),
): DestinationCopy {
  const builder = BUILDERS[locale] ?? en;
  return builder(derive(locale, facts, now), facts);
}

/**
 * Turn the plan list into the facts the copy needs. Sold-out tiers are passed
 * in already filtered out by the caller.
 */
export function summarizePlans(plans: { data_gb: number; retail_price_cents: number }[]): Pick<
  DestinationFacts,
  'cheapest' | 'bestPerGb' | 'sizesGb'
> {
  if (!plans.length) return { cheapest: null, bestPerGb: null, sizesGb: [] };
  const cheapest = plans.reduce((a, b) => (b.retail_price_cents < a.retail_price_cents ? b : a));
  const bestPerGb = plans.reduce((a, b) =>
    b.retail_price_cents / b.data_gb < a.retail_price_cents / a.data_gb ? b : a,
  );
  const sizesGb = [...new Set(plans.map((p) => p.data_gb))].sort((a, b) => a - b);
  return {
    cheapest: { gb: cheapest.data_gb, cents: cheapest.retail_price_cents },
    bestPerGb: { gb: bestPerGb.data_gb, cents: bestPerGb.retail_price_cents },
    sizesGb,
  };
}
