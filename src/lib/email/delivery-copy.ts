/**
 * Copy for the purchase email (thank-you + eSIM delivery), in the locale the
 * customer bought in. The locale travels from the checkout page's URL into the
 * PaymentIntent metadata (create-intent) and from there into provisioning.
 *
 * Facts here must match the site: 30 days from first connection at the
 * destination, data-only, refunds only before activation, top-ups from the
 * account, support by email reply and WhatsApp.
 */

export const EMAIL_LOCALES = ['en', 'pt', 'es', 'fr', 'zh', 'ja'] as const;
export type EmailLocale = (typeof EMAIL_LOCALES)[number];

export function toEmailLocale(value: string | null | undefined): EmailLocale {
  const v = (value ?? '').toLowerCase().slice(0, 2);
  return (EMAIL_LOCALES as readonly string[]).includes(v) ? (v as EmailLocale) : 'en';
}

/** "/pt/checkout?plan=…" or a full referer URL → 'pt'. Falls back to 'en'. */
export function localeFromPath(urlOrPath: string | null | undefined): EmailLocale {
  if (!urlOrPath) return 'en';
  let path = urlOrPath;
  try {
    path = new URL(urlOrPath, 'https://esimpanda.co').pathname;
  } catch {
    /* keep raw value */
  }
  return toEmailLocale(path.split('/').filter(Boolean)[0]);
}

export interface DeliveryCopy {
  subject: (dest: string) => string;
  preview: (dest: string) => string;
  paidBadge: string;
  title: string;
  intro: (dest: string) => string;
  orderLabel: string;
  plan: (gb: string, days: string) => string;
  network: (nets: string, gen: string | null) => string;
  validity: string;
  installTitle: string;
  installIos: string;
  installAndroid: string;
  qrHint: string;
  stepsTitle: string;
  steps: { title: string; body: string }[];
  carrierNote: string;
  manualTitle: string;
  manualBody: string;
  smdpLabel: string;
  codeLabel: string;
  receiptTitle: string;
  receiptDestination: string;
  receiptPlan: string;
  receiptDiscount: string;
  receiptTotal: string;
  receiptNote: string;
  helpTitle: string;
  helpBody: string;
  helpWhatsapp: string;
  helpCenter: string;
  footerWhy: string;
  footerCompany: string;
  gen5g: string;
  genLte: string;
  gen3g: string;
}

const COPY: Record<EmailLocale, DeliveryCopy> = {
  en: {
    subject: (d) => `Thank you! Your ${d} eSIM is ready`,
    preview: (d) => `Thanks for your order. Install your ${d} eSIM in about 2 minutes.`,
    paidBadge: 'Payment confirmed',
    title: 'Thank you for your purchase!',
    intro: (d) =>
      `Your ${d} eSIM is ready. Install it now, ideally before you travel while you're on Wi-Fi. It takes about two minutes.`,
    orderLabel: 'Order',
    plan: (gb, days) => `${gb} GB · ${days} days`,
    network: (n, g) => `Network: ${n}${g ? ` · ${g}` : ''}`,
    validity: 'Your 30 days start when the eSIM first connects at your destination, not today.',
    installTitle: 'Install your eSIM',
    installIos: 'Install on iPhone',
    installAndroid: 'Install on Android',
    qrHint: 'Reading this on another device? On your phone open Settings → Mobile Data → Add eSIM → Use QR Code, and scan this code.',
    stepsTitle: 'Online in 3 steps',
    steps: [
      { title: 'Install the eSIM', body: 'Tap the button above or scan the QR code. Keep the eSIM installed for the whole trip.' },
      { title: 'Turn on Data Roaming for the eSIM line', body: 'Settings → Mobile Data → tap the new line → switch on Data Roaming. Without it the eSIM installs but has no internet.' },
      { title: 'Land and connect', body: 'Choose the eSIM line for mobile data. Your plan starts on its own when you reach your destination.' },
    ],
    carrierNote: 'Your phone may show the new line with a partner carrier name (for example Orange France). That is normal: your data comes from your eSIM Panda plan and there are no roaming charges.',
    manualTitle: 'Manual setup',
    manualBody: 'If the QR code does not work, choose "Enter details manually" and copy these two values.',
    smdpLabel: 'SM-DP+ address',
    codeLabel: 'Activation code',
    receiptTitle: 'Receipt',
    receiptDestination: 'Destination',
    receiptPlan: 'Plan',
    receiptDiscount: 'Discount',
    receiptTotal: 'Total paid',
    receiptNote: 'Data-only eSIM, valid 30 days from activation. Refundable while it has not been activated.',
    helpTitle: 'Need a hand?',
    helpBody: 'Reply to this email or message us on WhatsApp. A real person will help you.',
    helpWhatsapp: 'WhatsApp us',
    helpCenter: 'Help centre',
    footerWhy: 'You are receiving this email because you bought an eSIM at esimpanda.co.',
    footerCompany: 'eSIM Panda · Kauffen Studio, Portugal',
    gen5g: 'up to 5G',
    genLte: '4G LTE',
    gen3g: '3G',
  },
  pt: {
    subject: (d) => `Obrigado! O seu eSIM ${d} está pronto`,
    preview: (d) => `Obrigado pela sua compra. Instale o eSIM ${d} em cerca de 2 minutos.`,
    paidBadge: 'Pagamento confirmado',
    title: 'Obrigado pela sua compra!',
    intro: (d) =>
      `O seu eSIM ${d} está pronto. Instale-o já, de preferência antes de viajar e com Wi-Fi. Demora cerca de dois minutos.`,
    orderLabel: 'Encomenda',
    plan: (gb, days) => `${gb} GB · ${days} dias`,
    network: (n, g) => `Rede: ${n}${g ? ` · ${g}` : ''}`,
    validity: 'Os 30 dias começam quando o eSIM se liga pela primeira vez no destino, e não hoje.',
    installTitle: 'Instale o seu eSIM',
    installIos: 'Instalar no iPhone',
    installAndroid: 'Instalar no Android',
    qrHint: 'Está a ler noutro dispositivo? No telemóvel abra Definições → Dados móveis → Adicionar eSIM → Usar código QR, e leia este código.',
    stepsTitle: 'Online em 3 passos',
    steps: [
      { title: 'Instale o eSIM', body: 'Toque no botão acima ou leia o código QR. Mantenha o eSIM instalado durante toda a viagem.' },
      { title: 'Ative o roaming de dados na linha do eSIM', body: 'Definições → Dados móveis → toque na nova linha → ative Roaming de dados. Sem isto, o eSIM fica instalado mas sem internet.' },
      { title: 'Aterre e ligue-se', body: 'Escolha a linha do eSIM para os dados móveis. O plano começa sozinho quando chegar ao destino.' },
    ],
    carrierNote: 'O telemóvel pode mostrar a nova linha com o nome de uma operadora parceira (por exemplo Orange France). É normal: os dados vêm do seu plano eSIM Panda e não há custos de roaming.',
    manualTitle: 'Instalação manual',
    manualBody: 'Se o código QR não funcionar, escolha "Introduzir dados manualmente" e copie estes dois valores.',
    smdpLabel: 'Endereço SM-DP+',
    codeLabel: 'Código de ativação',
    receiptTitle: 'Recibo',
    receiptDestination: 'Destino',
    receiptPlan: 'Plano',
    receiptDiscount: 'Desconto',
    receiptTotal: 'Total pago',
    receiptNote: 'eSIM só de dados, válido 30 dias a partir da ativação. Reembolsável enquanto não for ativado.',
    helpTitle: 'Precisa de ajuda?',
    helpBody: 'Responda a este email ou fale connosco no WhatsApp. Uma pessoa real ajuda-o.',
    helpWhatsapp: 'Falar no WhatsApp',
    helpCenter: 'Centro de ajuda',
    footerWhy: 'Recebeu este email porque comprou um eSIM em esimpanda.co.',
    footerCompany: 'eSIM Panda · Kauffen Studio, Portugal',
    gen5g: 'até 5G',
    genLte: '4G LTE',
    gen3g: '3G',
  },
  es: {
    subject: (d) => `¡Gracias! Tu eSIM ${d} está lista`,
    preview: (d) => `Gracias por tu compra. Instala tu eSIM ${d} en unos 2 minutos.`,
    paidBadge: 'Pago confirmado',
    title: '¡Gracias por tu compra!',
    intro: (d) =>
      `Tu eSIM ${d} está lista. Instálala ahora, mejor antes de viajar y con Wi-Fi. Tarda unos dos minutos.`,
    orderLabel: 'Pedido',
    plan: (gb, days) => `${gb} GB · ${days} días`,
    network: (n, g) => `Red: ${n}${g ? ` · ${g}` : ''}`,
    validity: 'Los 30 días empiezan cuando la eSIM se conecta por primera vez en tu destino, no hoy.',
    installTitle: 'Instala tu eSIM',
    installIos: 'Instalar en iPhone',
    installAndroid: 'Instalar en Android',
    qrHint: '¿Lo estás leyendo en otro dispositivo? En el móvil abre Ajustes → Datos móviles → Añadir eSIM → Usar código QR y escanea este código.',
    stepsTitle: 'Conectado en 3 pasos',
    steps: [
      { title: 'Instala la eSIM', body: 'Toca el botón de arriba o escanea el código QR. Deja la eSIM instalada durante todo el viaje.' },
      { title: 'Activa la itinerancia de datos en la línea de la eSIM', body: 'Ajustes → Datos móviles → toca la nueva línea → activa Itinerancia de datos. Sin esto, la eSIM se instala pero no tiene internet.' },
      { title: 'Aterriza y conéctate', body: 'Elige la línea de la eSIM para los datos móviles. El plan empieza solo al llegar a tu destino.' },
    ],
    carrierNote: 'Es posible que el móvil muestre la nueva línea con el nombre de un operador asociado (por ejemplo Orange France). Es normal: los datos vienen de tu plan eSIM Panda y no hay cargos de roaming.',
    manualTitle: 'Instalación manual',
    manualBody: 'Si el código QR no funciona, elige "Introducir datos manualmente" y copia estos dos valores.',
    smdpLabel: 'Dirección SM-DP+',
    codeLabel: 'Código de activación',
    receiptTitle: 'Recibo',
    receiptDestination: 'Destino',
    receiptPlan: 'Plan',
    receiptDiscount: 'Descuento',
    receiptTotal: 'Total pagado',
    receiptNote: 'eSIM solo de datos, válida 30 días desde la activación. Reembolsable mientras no se haya activado.',
    helpTitle: '¿Necesitas ayuda?',
    helpBody: 'Responde a este email o escríbenos por WhatsApp. Te atenderá una persona real.',
    helpWhatsapp: 'Escribir por WhatsApp',
    helpCenter: 'Centro de ayuda',
    footerWhy: 'Recibes este email porque compraste una eSIM en esimpanda.co.',
    footerCompany: 'eSIM Panda · Kauffen Studio, Portugal',
    gen5g: 'hasta 5G',
    genLte: '4G LTE',
    gen3g: '3G',
  },
  fr: {
    subject: (d) => `Merci ! Votre eSIM ${d} est prête`,
    preview: (d) => `Merci pour votre commande. Installez votre eSIM ${d} en 2 minutes environ.`,
    paidBadge: 'Paiement confirmé',
    title: 'Merci pour votre achat !',
    intro: (d) =>
      `Votre eSIM ${d} est prête. Installez-la dès maintenant, idéalement avant le départ et en Wi-Fi. Comptez environ deux minutes.`,
    orderLabel: 'Commande',
    plan: (gb, days) => `${gb} Go · ${days} jours`,
    network: (n, g) => `Réseau : ${n}${g ? ` · ${g}` : ''}`,
    validity: "Les 30 jours commencent quand l'eSIM se connecte pour la première fois à destination, pas aujourd'hui.",
    installTitle: 'Installez votre eSIM',
    installIos: "Installer sur iPhone",
    installAndroid: 'Installer sur Android',
    qrHint: 'Vous lisez cet e-mail sur un autre appareil ? Sur le téléphone, ouvrez Réglages → Données cellulaires → Ajouter une eSIM → Utiliser un code QR, puis scannez ce code.',
    stepsTitle: 'Connecté en 3 étapes',
    steps: [
      { title: "Installez l'eSIM", body: "Touchez le bouton ci-dessus ou scannez le QR code. Gardez l'eSIM installée pendant tout le voyage." },
      { title: "Activez l'itinérance des données sur la ligne eSIM", body: "Réglages → Données cellulaires → touchez la nouvelle ligne → activez Itinérance des données. Sans cela, l'eSIM s'installe mais n'a pas d'internet." },
      { title: 'Atterrissez et connectez-vous', body: "Choisissez la ligne eSIM pour les données cellulaires. Le forfait démarre tout seul à l'arrivée." },
    ],
    carrierNote: "Le téléphone peut afficher la nouvelle ligne avec le nom d'un opérateur partenaire (par exemple Orange France). C'est normal : la data vient de votre forfait eSIM Panda, sans frais d'itinérance.",
    manualTitle: 'Installation manuelle',
    manualBody: 'Si le QR code ne fonctionne pas, choisissez « Saisir les informations manuellement » et copiez ces deux valeurs.',
    smdpLabel: 'Adresse SM-DP+',
    codeLabel: "Code d'activation",
    receiptTitle: 'Reçu',
    receiptDestination: 'Destination',
    receiptPlan: 'Forfait',
    receiptDiscount: 'Réduction',
    receiptTotal: 'Total payé',
    receiptNote: "eSIM data uniquement, valable 30 jours à partir de l'activation. Remboursable tant qu'elle n'a pas été activée.",
    helpTitle: "Besoin d'aide ?",
    helpBody: 'Répondez à cet e-mail ou écrivez-nous sur WhatsApp. Une vraie personne vous aidera.',
    helpWhatsapp: 'Écrire sur WhatsApp',
    helpCenter: "Centre d'aide",
    footerWhy: 'Vous recevez cet e-mail car vous avez acheté une eSIM sur esimpanda.co.',
    footerCompany: 'eSIM Panda · Kauffen Studio, Portugal',
    gen5g: "jusqu'à la 5G",
    genLte: '4G LTE',
    gen3g: '3G',
  },
  zh: {
    subject: (d) => `感谢购买！你的${d} eSIM 已准备就绪`,
    preview: (d) => `感谢你的订单。大约 2 分钟即可安装${d} eSIM。`,
    paidBadge: '付款成功',
    title: '感谢你的购买！',
    intro: (d) => `你的${d} eSIM 已准备就绪。建议出发前在有 Wi-Fi 时立即安装，大约只需两分钟。`,
    orderLabel: '订单',
    plan: (gb, days) => `${gb} GB · ${days} 天`,
    network: (n, g) => `网络：${n}${g ? ` · ${g}` : ''}`,
    validity: '30 天有效期从 eSIM 在目的地首次连接网络时开始计算，而不是从今天开始。',
    installTitle: '安装你的 eSIM',
    installIos: '在 iPhone 上安装',
    installAndroid: '在 Android 上安装',
    qrHint: '在其他设备上查看此邮件？在手机上打开 设置 → 蜂窝网络 → 添加 eSIM → 使用二维码，然后扫描此二维码。',
    stepsTitle: '3 步即可上网',
    steps: [
      { title: '安装 eSIM', body: '点击上方按钮或扫描二维码。整个旅程中请保留已安装的 eSIM。' },
      { title: '为 eSIM 线路开启数据漫游', body: '设置 → 蜂窝网络 → 点击新线路 → 开启数据漫游。否则 eSIM 虽已安装但无法上网。' },
      { title: '落地即可上网', body: '将 eSIM 线路设为蜂窝数据线路。到达目的地后套餐会自动开始。' },
    ],
    carrierNote: '手机可能会以合作运营商的名称显示新线路（例如 Orange France）。这很正常：流量来自你的 eSIM Panda 套餐，不会产生漫游费用。',
    manualTitle: '手动安装',
    manualBody: '如果二维码无法使用，请选择“手动输入详细信息”，并复制以下两项。',
    smdpLabel: 'SM-DP+ 地址',
    codeLabel: '激活码',
    receiptTitle: '收据',
    receiptDestination: '目的地',
    receiptPlan: '套餐',
    receiptDiscount: '优惠',
    receiptTotal: '实付金额',
    receiptNote: '纯流量 eSIM，自激活起有效 30 天。未激活前可退款。',
    helpTitle: '需要帮助？',
    helpBody: '直接回复此邮件，或通过 WhatsApp 联系我们，由真人为你解答。',
    helpWhatsapp: 'WhatsApp 联系',
    helpCenter: '帮助中心',
    footerWhy: '你收到此邮件是因为你在 esimpanda.co 购买了 eSIM。',
    footerCompany: 'eSIM Panda · Kauffen Studio，葡萄牙',
    gen5g: '最高 5G',
    genLte: '4G LTE',
    gen3g: '3G',
  },
  ja: {
    subject: (d) => `ご購入ありがとうございます。${d} eSIM の準備ができました`,
    preview: (d) => `ご注文ありがとうございます。${d} eSIM は約 2 分で設定できます。`,
    paidBadge: 'お支払い完了',
    title: 'ご購入ありがとうございます！',
    intro: (d) => `${d} eSIM の準備ができました。出発前に Wi-Fi のある場所で今すぐ設定するのがおすすめです。所要時間は約 2 分です。`,
    orderLabel: '注文番号',
    plan: (gb, days) => `${gb} GB · ${days} 日間`,
    network: (n, g) => `回線：${n}${g ? ` · ${g}` : ''}`,
    validity: '30 日間は、本日ではなく渡航先で eSIM が初めて回線に接続した時点から数えます。',
    installTitle: 'eSIM を設定する',
    installIos: 'iPhone に設定',
    installAndroid: 'Android に設定',
    qrHint: '別の端末でご覧の場合は、スマートフォンで 設定 → モバイル通信 → eSIM を追加 → QR コードを使用 を開き、この QR コードを読み取ってください。',
    stepsTitle: '3 ステップでつながる',
    steps: [
      { title: 'eSIM を設定', body: '上のボタンをタップするか QR コードを読み取ります。旅行中は eSIM を削除しないでください。' },
      { title: 'eSIM 回線のデータローミングをオン', body: '設定 → モバイル通信 → 追加した回線 → データローミングをオン。オフのままだと eSIM は設定されてもインターネットに接続できません。' },
      { title: '到着したら接続', body: 'モバイルデータ通信に eSIM 回線を選びます。プランは渡航先に着くと自動で開始します。' },
    ],
    carrierNote: '追加した回線に提携キャリア名（例：Orange France）が表示されることがありますが、問題ありません。データは eSIM Panda のプランから提供され、ローミング料金はかかりません。',
    manualTitle: '手動で設定する',
    manualBody: 'QR コードが使えない場合は「詳細情報を手動で入力」を選び、次の 2 つを入力してください。',
    smdpLabel: 'SM-DP+ アドレス',
    codeLabel: 'アクティベーションコード',
    receiptTitle: '領収書',
    receiptDestination: '渡航先',
    receiptPlan: 'プラン',
    receiptDiscount: '割引',
    receiptTotal: 'お支払い合計',
    receiptNote: 'データ専用 eSIM、開通から 30 日間有効。未開通の場合は返金できます。',
    helpTitle: 'お困りですか？',
    helpBody: 'このメールに返信するか、WhatsApp でご連絡ください。スタッフが対応します。',
    helpWhatsapp: 'WhatsApp で連絡',
    helpCenter: 'ヘルプセンター',
    footerWhy: 'このメールは esimpanda.co で eSIM をご購入いただいたためお送りしています。',
    footerCompany: 'eSIM Panda · Kauffen Studio（ポルトガル）',
    gen5g: '最大 5G',
    genLte: '4G LTE',
    gen3g: '3G',
  },
};

export function getDeliveryCopy(locale: string | null | undefined): DeliveryCopy {
  return COPY[toEmailLocale(locale)];
}
