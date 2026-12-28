import { Resend } from 'resend';

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

/**
 * Who gets the "new sale" and failure-alert emails. Defaults to the public
 * support inbox; set ORDER_NOTIFY_EMAIL in Vercel (comma-separated) to send
 * them somewhere else as well/instead.
 */
export function orderNotifyRecipients(): string[] {
  const raw = process.env.ORDER_NOTIFY_EMAIL ?? '';
  const list = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /.+@.+\..+/.test(s));
  return list.length ? list : ['novageracao2021@gmail.com'];
}

export interface OrderNotificationParams {
  orderId: string;
  paymentIntentId: string;
  destination: string;
  destinationIso?: string;
  dataGb: string;
  durationDays: string;
  amountPaid: string; // "12.99"
  currency: string;
  customerEmail?: string;
  buyerCountry?: string | null; // ISO alpha-2
  couponCode?: string | null;
  discountCents?: number | null;
  locale?: string;
  /** Whether the thank-you/delivery email reached Resend successfully. */
  customerEmailed?: boolean;
  now?: Date;
}

const LOCALE_NAMES: Record<string, string> = {
  en: 'Inglês',
  pt: 'Português',
  es: 'Espanhol',
  fr: 'Francês',
  zh: 'Chinês',
  ja: 'Japonês',
};

function money(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: (currency || 'USD').toUpperCase() }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function countryName(iso: string | null | undefined): string {
  if (!iso || !/^[A-Za-z]{2}$/.test(iso)) return '—';
  try {
    return new Intl.DisplayNames(['pt-PT'], { type: 'region' }).of(iso.toUpperCase()) ?? iso;
  } catch {
    return iso;
  }
}

function escape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Builds subject + HTML. Exported for tests and previews. */
export function buildOrderNotification(params: OrderNotificationParams): { subject: string; html: string } {
  const amount = Number(params.amountPaid);
  const total = Number.isFinite(amount) ? money(amount, params.currency) : `${params.amountPaid} ${params.currency}`;
  const destination = (() => {
    const iso = params.destinationIso ?? '';
    if (/^[A-Za-z]{2}$/.test(iso)) {
      try {
        return new Intl.DisplayNames(['pt-PT'], { type: 'region' }).of(iso.toUpperCase()) ?? params.destination;
      } catch {
        /* fall through */
      }
    }
    return params.destination;
  })();
  const plan = `${params.dataGb} GB · ${params.durationDays} dias`;
  const when = new Intl.DateTimeFormat('pt-PT', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Lisbon',
  }).format(params.now ?? new Date());
  const stripeUrl = `https://dashboard.stripe.com/payments/${encodeURIComponent(params.paymentIntentId)}`;

  const rows: [string, string][] = [
    ['Destino', escape(destination)],
    ['Plano', escape(plan)],
    ['Valor pago', `<b>${escape(total)}</b>`],
    ...(params.couponCode
      ? ([[
          'Cupão',
          `${escape(params.couponCode)}${params.discountCents ? ` (−${escape(money(params.discountCents / 100, params.currency))})` : ''}`,
        ]] as [string, string][])
      : []),
    ['Cliente', params.customerEmail ? `<a href="mailto:${escape(params.customerEmail)}" style="color:#2979FF;text-decoration:none;">${escape(params.customerEmail)}</a>` : '—'],
    ['País do cliente', escape(countryName(params.buyerCountry))],
    ['Língua do site', escape(LOCALE_NAMES[params.locale ?? ''] ?? (params.locale || '—'))],
    ['Encomenda', escape(params.orderId)],
    ['Data', escape(when)],
  ];

  const subject = `💰 Nova venda: eSIM ${destination} ${params.dataGb} GB — ${total}`;
  const font = "'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif";
  const html = `<!doctype html>
<html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F3F6FB;">
  <div style="max-width:560px;margin:0 auto;padding:28px 12px 40px;font-family:${font};">
    <table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:0 auto 18px;"><tr>
      <td style="vertical-align:middle;"><img src="https://esimpanda.co/email/panda-logo.png" width="47" height="32" alt=""></td>
      <td style="vertical-align:middle;padding-left:8px;font-size:18px;font-weight:700;color:#0F172A;">eSIM Panda</td>
    </tr></table>
    <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;padding:28px 30px;">
      <span style="display:inline-block;font-size:12px;font-weight:600;color:#166534;background:#DCFCE7;border-radius:999px;padding:4px 11px;">Nova venda</span>
      <div style="font-size:34px;line-height:42px;font-weight:700;color:#0F172A;margin:14px 0 2px;">${escape(total)}</div>
      <div style="font-size:15px;line-height:22px;color:#334155;margin:0 0 20px;">eSIM ${escape(destination)} · ${escape(plan)}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E2E8F0;">
        ${rows
          .map(
            ([k, v]) => `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#64748B;width:42%;">${k}</td>
          <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#0F172A;text-align:right;">${v}</td>
        </tr>`,
          )
          .join('')}
      </table>
      <div style="text-align:center;margin-top:24px;">
        <a href="${stripeUrl}" style="display:inline-block;background:#2979FF;color:#FFFFFF;font-size:15px;font-weight:600;border-radius:999px;padding:13px 24px;text-decoration:none;">Ver pagamento no Stripe</a>
      </div>
    </div>
    <p style="text-align:center;font-size:12px;line-height:18px;color:#64748B;margin:16px 0 0;">${
      params.customerEmailed
        ? 'Alerta automático do esimpanda.co. O cliente já recebeu o email de agradecimento com o eSIM.'
        : '<b style="color:#B91C1C;">Atenção:</b> o email com o eSIM não chegou ao cliente. Veja o alerta de falha e reenvie.'
    }</p>
  </div>
</body></html>`;
  return { subject, html };
}

/**
 * Email the shop owner about a completed sale. Best-effort: never throws, so a
 * notification problem can't affect the customer's delivery.
 */
export async function sendOrderNotification(params: OrderNotificationParams): Promise<void> {
  if (process.env.NEXT_PUBLIC_STRIPE_MOCK === 'true') {
    console.log('[MOCK] Would send order notification:', params.orderId);
    return;
  }
  try {
    const { subject, html } = buildOrderNotification(params);
    const { error } = await getResend().emails.send({
      from: 'eSIM Panda Vendas <noreply@esimpanda.co>',
      to: orderNotifyRecipients(),
      ...(params.customerEmail ? { replyTo: params.customerEmail } : {}),
      subject,
      html,
    });
    if (error) console.error('[order-notification] Resend error:', error);
  } catch (err) {
    console.error('[order-notification] failed:', err);
  }
}
