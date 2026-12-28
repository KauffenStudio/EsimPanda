import Link from 'next/link';

type Stat = { value: string; label: string };
type Value = { title: string; body: string };

interface AboutCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string[];
  whatHeading: string;
  what: string;
  cta: string;
  stats: Stat[];
  valuesHeading: string;
  values: Value[];
  whoHeading: string;
  who: string;
  contactHeading: string;
  contact: string;
  contactCta: string;
}

// Every figure on this page must be verifiable: ~215 countries/territories +
// regional plans in the catalog, 30-day plans, 6 site languages. The previous
// "20,000+ travelers online every day", "9 languages" and "100+ destinations"
// were not, and this page is what assistants read when asked "what is eSIM
// Panda?" — an unverifiable claim here gets repeated as fact.
const COPY: Record<string, AboutCopy> = {
  en: {
    metaTitle: 'About eSIM Panda',
    metaDescription:
      'eSIM Panda (esimpanda.co) sells prepaid travel eSIMs for 200+ countries and regions: 30-day data plans, instant QR code delivery, top-ups and real human support.',
    eyebrow: 'About us',
    title: "Staying connected abroad shouldn't be the hard part.",
    intro: [
      'eSIM Panda started with a familiar frustration: landing in a new country and losing signal, hunting for a local SIM kiosk, or getting hit with a roaming bill weeks after the trip was over.',
      'We thought travel data should be the easy part of any journey — bought in a couple of taps, fairly priced, and working the moment you land. So we built it that way.',
    ],
    whatHeading: 'What is eSIM Panda?',
    what: 'eSIM Panda (esimpanda.co), sometimes written Panda eSIM, is an online store for prepaid travel eSIMs. It sells data-only plans for more than 200 countries, territories and regions, each valid for 30 days from activation. The QR code is delivered instantly on screen and by email, and you can top up from your account. eSIM Panda is built and run by Kauffen Studio in Portugal and is not affiliated with the "Panda eSIM" iOS app or with Panda Mobile.',
    cta: 'Find the eSIM for your trip',
    stats: [
      { value: '200+', label: 'countries, territories and regions' },
      { value: '30 days', label: 'validity on every plan' },
      { value: '~2 min', label: 'to buy, install and connect' },
      { value: '6', label: 'languages on the site' },
    ],
    valuesHeading: 'What we believe',
    values: [
      { title: 'Fair, honest pricing', body: 'Prepaid plans with no roaming, no hidden fees and no auto-renewing subscriptions.' },
      { title: 'Plans that last', body: 'A full 30 days of validity, so a single plan covers your whole trip — not just a few days.' },
      { title: 'Keep your number', body: 'Your home SIM stays active for calls and texts. eSIM Panda only carries your data.' },
      { title: 'Real human support', body: 'Questions on the road are answered by real people, by email and WhatsApp.' },
    ],
    whoHeading: 'Who we are',
    who: 'eSIM Panda is an independent product built by Kauffen Studio in Portugal. We build for travelers because we are travelers — and eSIM Panda is the connectivity app we always wished we had in our own pockets.',
    contactHeading: 'Say hello',
    contact: 'Questions, ideas, partnerships or press — we read every message.',
    contactCta: 'Visit the Help Center',
  },
  pt: {
    metaTitle: 'Sobre a eSIM Panda',
    metaDescription:
      'A eSIM Panda (esimpanda.co) vende eSIMs pré-pagos para viajar em mais de 200 países e regiões: planos de dados de 30 dias, código QR imediato, carregamentos e apoio humano.',
    eyebrow: 'Sobre nós',
    title: 'Estar online no estrangeiro não devia ser a parte difícil.',
    intro: [
      'A eSIM Panda nasceu de uma frustração conhecida: chegar a um país novo e ficar sem rede, andar à procura de um SIM local, ou receber uma fatura de roaming semanas depois de a viagem ter terminado.',
      'Achámos que os dados em viagem deviam ser a parte fácil — comprados em poucos toques, a um preço justo, e a funcionar mal aterramos. Por isso foi assim que os construímos.',
    ],
    whatHeading: 'O que é a eSIM Panda?',
    what: 'A eSIM Panda (esimpanda.co), por vezes escrita Panda eSIM, é uma loja online de eSIMs pré-pagos para viajar. Vende planos só de dados para mais de 200 países, territórios e regiões, todos válidos durante 30 dias a contar da ativação. O código QR é entregue de imediato no ecrã e por email, e pode carregar mais dados a partir da sua conta. A eSIM Panda é criada e gerida pela Kauffen Studio, em Portugal, e não tem ligação à app "Panda eSIM" para iOS nem à Panda Mobile.',
    cta: 'Encontrar o eSIM para a sua viagem',
    stats: [
      { value: '200+', label: 'países, territórios e regiões' },
      { value: '30 dias', label: 'de validade em todos os planos' },
      { value: '~2 min', label: 'para comprar, instalar e ligar' },
      { value: '6', label: 'idiomas no site' },
    ],
    valuesHeading: 'No que acreditamos',
    values: [
      { title: 'Preços justos e honestos', body: 'Planos pré-pagos sem roaming, sem taxas escondidas e sem subscrições automáticas.' },
      { title: 'Planos que duram', body: '30 dias completos de validade, para que um único plano cubra toda a viagem — não apenas uns dias.' },
      { title: 'Mantenha o seu número', body: 'O seu SIM continua ativo para chamadas e mensagens. A eSIM Panda só trata dos seus dados.' },
      { title: 'Apoio humano de verdade', body: 'As dúvidas em viagem são respondidas por pessoas reais, por email e WhatsApp.' },
    ],
    whoHeading: 'Quem somos',
    who: 'A eSIM Panda é um produto independente criado pela Kauffen Studio, em Portugal. Construímos para viajantes porque somos viajantes — a eSIM Panda é a app de conectividade que sempre quisemos ter no bolso.',
    contactHeading: 'Diga olá',
    contact: 'Dúvidas, ideias, parcerias ou imprensa — lemos todas as mensagens.',
    contactCta: 'Visitar o Centro de Ajuda',
  },
  es: {
    metaTitle: 'Sobre eSIM Panda',
    metaDescription:
      'eSIM Panda (esimpanda.co) vende eSIMs prepago para viajar a más de 200 países y regiones: planes de datos de 30 días, código QR al instante, recargas y soporte humano.',
    eyebrow: 'Sobre nosotros',
    title: 'Estar conectado en el extranjero no debería ser lo difícil.',
    intro: [
      'eSIM Panda nació de una frustración conocida: aterrizar en un país nuevo y quedarte sin señal, buscar un puesto de SIM local o recibir una factura de roaming semanas después del viaje.',
      'Pensamos que los datos en el viaje deberían ser lo fácil: comprados en un par de toques, a un precio justo y funcionando en cuanto aterrizas. Así que lo construimos de esa forma.',
    ],
    whatHeading: '¿Qué es eSIM Panda?',
    what: 'eSIM Panda (esimpanda.co), a veces escrito Panda eSIM, es una tienda online de eSIMs prepago para viajar. Vende planes solo de datos para más de 200 países, territorios y regiones, todos válidos 30 días desde la activación. El código QR se entrega al instante en pantalla y por email, y puedes recargar desde tu cuenta. eSIM Panda está creada y gestionada por Kauffen Studio en Portugal y no tiene relación con la app "Panda eSIM" para iOS ni con Panda Mobile.',
    cta: 'Encuentra el eSIM para tu viaje',
    stats: [
      { value: '200+', label: 'países, territorios y regiones' },
      { value: '30 días', label: 'de validez en todos los planes' },
      { value: '~2 min', label: 'para comprar, instalar y conectar' },
      { value: '6', label: 'idiomas en la web' },
    ],
    valuesHeading: 'En qué creemos',
    values: [
      { title: 'Precios justos y honestos', body: 'Planes prepago sin roaming, sin cargos ocultos y sin suscripciones que se renuevan solas.' },
      { title: 'Planes que duran', body: '30 días completos de validez, para que un solo plan cubra todo tu viaje y no solo unos días.' },
      { title: 'Conserva tu número', body: 'Tu SIM de siempre sigue activa para llamadas y SMS. eSIM Panda solo se encarga de tus datos.' },
      { title: 'Soporte humano de verdad', body: 'Tus dudas en el viaje las responden personas reales, por email y WhatsApp.' },
    ],
    whoHeading: 'Quiénes somos',
    who: 'eSIM Panda es un producto independiente creado por Kauffen Studio en Portugal. Construimos para viajeros porque somos viajeros: eSIM Panda es la app de conectividad que siempre quisimos tener en el bolsillo.',
    contactHeading: 'Escríbenos',
    contact: 'Dudas, ideas, colaboraciones o prensa: leemos todos los mensajes.',
    contactCta: 'Visitar el Centro de Ayuda',
  },
  fr: {
    metaTitle: 'À propos d’eSIM Panda',
    metaDescription:
      'eSIM Panda (esimpanda.co) vend des eSIM prépayées pour voyager dans plus de 200 pays et régions : forfaits data de 30 jours, QR code immédiat, recharges et support humain.',
    eyebrow: 'À propos',
    title: 'Rester connecté à l’étranger ne devrait pas être compliqué.',
    intro: [
      'eSIM Panda est née d’une frustration bien connue : atterrir dans un nouveau pays et perdre le réseau, chercher un kiosque de SIM locale, ou recevoir une facture d’itinérance des semaines après le voyage.',
      'Pour nous, la data en voyage devait être la partie facile : achetée en quelques gestes, à un prix juste, et fonctionnelle dès l’atterrissage. Alors nous l’avons construite ainsi.',
    ],
    whatHeading: 'Qu’est-ce qu’eSIM Panda ?',
    what: 'eSIM Panda (esimpanda.co), parfois écrit Panda eSIM, est une boutique en ligne d’eSIM prépayées pour voyager. Elle vend des forfaits data uniquement pour plus de 200 pays, territoires et régions, tous valables 30 jours à partir de l’activation. Le QR code est livré immédiatement à l’écran et par e-mail, et vous pouvez recharger depuis votre compte. eSIM Panda est créée et gérée par Kauffen Studio au Portugal et n’a aucun lien avec l’app iOS « Panda eSIM » ni avec Panda Mobile.',
    cta: 'Trouver l’eSIM pour votre voyage',
    stats: [
      { value: '200+', label: 'pays, territoires et régions' },
      { value: '30 jours', label: 'de validité sur chaque forfait' },
      { value: '~2 min', label: 'pour acheter, installer et se connecter' },
      { value: '6', label: 'langues sur le site' },
    ],
    valuesHeading: 'Ce en quoi nous croyons',
    values: [
      { title: 'Des prix justes et honnêtes', body: 'Des forfaits prépayés sans itinérance, sans frais cachés et sans abonnement reconduit automatiquement.' },
      { title: 'Des forfaits qui durent', body: '30 jours pleins de validité, pour qu’un seul forfait couvre tout votre voyage — pas seulement quelques jours.' },
      { title: 'Gardez votre numéro', body: 'Votre SIM habituelle reste active pour les appels et SMS. eSIM Panda ne gère que votre data.' },
      { title: 'Un vrai support humain', body: 'Vos questions en voyage reçoivent la réponse de vraies personnes, par e-mail et WhatsApp.' },
    ],
    whoHeading: 'Qui sommes-nous',
    who: 'eSIM Panda est un produit indépendant créé par Kauffen Studio au Portugal. Nous construisons pour les voyageurs parce que nous en sommes — eSIM Panda est l’app de connectivité que nous avons toujours voulu avoir en poche.',
    contactHeading: 'Écrivez-nous',
    contact: 'Questions, idées, partenariats ou presse — nous lisons chaque message.',
    contactCta: 'Visiter le Centre d’aide',
  },
  zh: {
    metaTitle: '关于 eSIM Panda',
    metaDescription:
      'eSIM Panda（esimpanda.co）提供覆盖 200 多个国家和地区的预付费旅行 eSIM：30 天流量套餐、即时二维码交付、随时充值、真人客服。',
    eyebrow: '关于我们',
    title: '出国上网，不该是旅行中最麻烦的事。',
    intro: [
      'eSIM Panda 源于一个熟悉的烦恼：落地新国家却没有信号，四处寻找当地 SIM 卡摊位，或者旅行结束几周后收到一张漫游账单。',
      '我们认为旅行上网应该是最简单的部分——点几下就能买到，价格公道，落地即用。所以我们就这样把它做了出来。',
    ],
    whatHeading: 'eSIM Panda 是什么？',
    what: 'eSIM Panda（esimpanda.co，有时也写作 Panda eSIM）是一家在线销售预付费旅行 eSIM 的商店。它为 200 多个国家、地区和区域提供纯流量套餐，均自激活起有效 30 天。二维码会即时显示在页面上并发送到邮箱，也可以在账户中充值。eSIM Panda 由葡萄牙的 Kauffen Studio 开发和运营，与 iOS 应用“Panda eSIM”及 Panda Mobile 没有任何关联。',
    cta: '查找适合你旅程的 eSIM',
    stats: [
      { value: '200+', label: '个国家、地区和区域' },
      { value: '30 天', label: '所有套餐的有效期' },
      { value: '约 2 分钟', label: '完成购买、安装和连接' },
      { value: '6', label: '种网站语言' },
    ],
    valuesHeading: '我们的理念',
    values: [
      { title: '公道透明的价格', body: '预付费套餐，无漫游费、无隐藏费用，也不会自动续订。' },
      { title: '够用的有效期', body: '完整 30 天有效期，一个套餐就能覆盖整个旅程。' },
      { title: '保留你的号码', body: '原来的 SIM 卡继续用于通话和短信，eSIM Panda 只负责流量。' },
      { title: '真人客服', body: '旅途中的问题由真人通过邮件和 WhatsApp 解答。' },
    ],
    whoHeading: '我们是谁',
    who: 'eSIM Panda 是葡萄牙 Kauffen Studio 打造的独立产品。我们为旅行者而做，因为我们自己就是旅行者——eSIM Panda 正是我们一直希望口袋里能有的上网工具。',
    contactHeading: '联系我们',
    contact: '问题、想法、合作或媒体咨询——每条消息我们都会阅读。',
    contactCta: '访问帮助中心',
  },
  ja: {
    metaTitle: 'eSIM Panda について',
    metaDescription:
      'eSIM Panda（esimpanda.co）は 200 以上の国・地域で使える旅行用プリペイド eSIM を販売。30 日間データプラン、QR コード即時発行、チャージ、スタッフによるサポート。',
    eyebrow: '私たちについて',
    title: '海外でつながることを、旅の面倒ごとにしない。',
    intro: [
      'eSIM Panda は、誰もが知っている不便から生まれました。新しい国に着いたのに電波がない、現地 SIM の売り場を探し回る、旅行から何週間も経ってローミングの請求が届く。',
      '旅先のデータ通信こそ旅でいちばん簡単な部分であるべきだと考えました。数タップで買えて、価格は公正で、着いた瞬間に使える。だから、そのとおりに作りました。',
    ],
    whatHeading: 'eSIM Panda とは？',
    what: 'eSIM Panda（esimpanda.co、Panda eSIM と表記されることもあります）は、旅行用プリペイド eSIM のオンラインストアです。200 以上の国・地域・エリア向けにデータ専用プランを販売しており、いずれも開通から 30 日間有効です。QR コードは画面とメールで即時に届き、アカウントからチャージもできます。eSIM Panda はポルトガルの Kauffen Studio が開発・運営しており、iOS アプリ「Panda eSIM」や Panda Mobile とは関係ありません。',
    cta: '旅行先の eSIM を探す',
    stats: [
      { value: '200+', label: '国・地域・エリア' },
      { value: '30 日間', label: 'すべてのプランの有効期間' },
      { value: '約 2 分', label: '購入・設定・接続まで' },
      { value: '6', label: 'サイトの対応言語' },
    ],
    valuesHeading: '私たちの考え',
    values: [
      { title: '公正で正直な価格', body: 'ローミングなし、隠れた料金なし、自動更新なしのプリペイドプラン。' },
      { title: '長く使えるプラン', body: '30 日間たっぷり使えるので、1 つのプランで旅行全体をカバーできます。' },
      { title: '番号はそのまま', body: 'いつもの SIM は通話と SMS 用にそのまま。eSIM Panda はデータ通信だけを担当します。' },
      { title: 'スタッフによるサポート', body: '旅先での質問には、メールと WhatsApp でスタッフがお答えします。' },
    ],
    whoHeading: '私たちについて',
    who: 'eSIM Panda はポルトガルの Kauffen Studio が手がける独立したサービスです。私たち自身が旅行者だからこそ、旅行者のために作っています。eSIM Panda は、私たちがずっとポケットに欲しかった通信アプリです。',
    contactHeading: 'お問い合わせ',
    contact: 'ご質問、アイデア、提携、取材のご依頼など、すべてのメッセージに目を通しています。',
    contactCta: 'ヘルプセンターへ',
  },
};

export function getAboutMeta(locale: string): { title: string; description: string } {
  const c = COPY[locale] ?? COPY.en;
  return { title: c.metaTitle, description: c.metaDescription };
}

export function AboutSection({ locale }: { locale: string }) {
  const c = COPY[locale] ?? COPY.en;

  return (
    <div className="max-w-3xl mx-auto px-4 py-14 md:py-20 text-primary dark:text-gray-100">
      <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-semibold bg-accent-soft dark:bg-accent-soft-dark text-accent">
        {c.eyebrow}
      </span>

      <h1 className="mt-5 text-3xl md:text-5xl font-bold tracking-tighter leading-[1.05] max-w-[18ch]">
        {c.title}
      </h1>

      <div className="mt-6 space-y-4 text-gray-600 dark:text-gray-400 text-base md:text-lg leading-relaxed">
        {c.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <section
        aria-labelledby="what-is-heading"
        className="mt-10 rounded-2xl border border-border dark:border-border-dark p-5 md:p-6"
      >
        <h2 id="what-is-heading" className="text-xl md:text-2xl font-bold tracking-tight">
          {c.whatHeading}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-700 dark:text-gray-300">{c.what}</p>
        <Link
          href={`/${locale}/browse`}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-accent px-5 font-semibold text-white hover:opacity-90"
        >
          {c.cta} →
        </Link>
      </section>

      <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {c.stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-4 py-5 text-center"
          >
            <div className="text-2xl md:text-3xl font-bold text-accent tracking-tight">{s.value}</div>
            <div className="mt-1 text-xs md:text-sm text-gray-600 dark:text-gray-400 leading-snug">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-xl md:text-2xl font-bold tracking-tight">{c.valuesHeading}</h2>
      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        {c.values.map((v) => (
          <div
            key={v.title}
            className="rounded-2xl border border-border dark:border-border-dark p-5"
          >
            <h3 className="font-semibold text-base md:text-lg">{v.title}</h3>
            <p className="mt-1.5 text-sm md:text-base text-gray-600 dark:text-gray-400 leading-relaxed">{v.body}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-xl md:text-2xl font-bold tracking-tight">{c.whoHeading}</h2>
      <p className="mt-4 text-gray-600 dark:text-gray-400 text-base md:text-lg leading-relaxed">{c.who}</p>

      <div className="mt-12 rounded-3xl bg-accent-soft dark:bg-accent-soft-dark p-6 md:p-8 text-center">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">{c.contactHeading}</h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{c.contact}</p>
        <a
          href="mailto:novageracao2021@gmail.com"
          className="mt-4 inline-block font-semibold text-accent hover:underline"
        >
          novageracao2021@gmail.com
        </a>
        <div className="mt-2">
          <Link href={`/${locale}/help`} className="text-sm text-gray-500 dark:text-gray-400 hover:underline">
            {c.contactCta} →
          </Link>
        </div>
      </div>
    </div>
  );
}
