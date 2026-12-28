import { createElement } from 'react';
import { Resend } from 'resend';
import { render } from '@react-email/render';
import QRCode from 'qrcode';
import { DeliveryEmail } from './templates/delivery-email';
import { getDeliveryCopy, toEmailLocale, type EmailLocale } from './delivery-copy';
import { localizedDestinationName } from '@/lib/i18n/destination-name';
import { getDestinationNetwork } from '@/data/destination-networks';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://esimpanda.co';

const INTL_LOCALE: Record<EmailLocale, string> = {
  en: 'en-US',
  pt: 'pt-PT',
  es: 'es-ES',
  fr: 'fr-FR',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

/** "12.99" + "usd" → "$12.99" / "12,99 US$" / "US$12.99" for the locale. */
export function formatMoney(amount: string, currency: string, locale: EmailLocale): string {
  const value = Number(amount);
  const code = (currency || 'USD').toUpperCase();
  if (!Number.isFinite(value)) return `${code} ${amount}`;
  try {
    return new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'currency', currency: code }).format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
}

function flagFor(isoCode: string): string {
  if (!/^[A-Za-z]{2}$/.test(isoCode)) return '';
  return isoCode
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join('');
}

// Lazy-initialize to avoid constructor error when RESEND_API_KEY is not set (e.g. in tests/mock mode)
let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

export interface SendDeliveryEmailParams {
  to: string;
  orderId: string;
  planName: string;
  destination: string;
  dataGb: string;
  durationDays: string;
  smdpAddress: string;
  activationCode: string;
  iosLink?: string;
  androidLink?: string;
  amountPaid: string;
  currency: string;
  discount?: string;
  vat?: string;
  /** Storefront locale the customer bought in (en/pt/es/fr/zh/ja). Defaults to en. */
  locale?: string;
  /** destinations.iso_code — enables the localized name, flag and network line. */
  destinationIso?: string;
  /** Coupon discount applied to the order, in cents. */
  discountCents?: number;
}

export interface SendDeliveryEmailResult {
  ok: true;
  id: string;
}
export interface SendDeliveryEmailError {
  ok: false;
  error: string;
}

export async function sendDeliveryEmail(
  params: SendDeliveryEmailParams
): Promise<SendDeliveryEmailResult | SendDeliveryEmailError> {
  // Generate QR code as a PNG Buffer. We attach it inline via CID rather than
  // inlining a `data:image/png;base64,...` URI, because Gmail (and several
  // other clients) strip data-URI <img src> from HTML email bodies — that
  // would render an empty box where the QR should be. The cid reference below
  // points at the attachment named "qr-code" further down.
  const qrContent = `LPA:1$${params.smdpAddress}$${params.activationCode}`;
  const qrCodeBuffer = await QRCode.toBuffer(qrContent, {
    width: 200,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
  });
  const qrCodeCid = 'qr-code';
  const qrCodeDataUrl = `cid:${qrCodeCid}`;

  // In mock mode, skip actual sending
  if (process.env.NEXT_PUBLIC_STRIPE_MOCK === 'true') {
    console.log('[MOCK] Would send delivery email to:', params.to);
    console.log('[MOCK] QR buffer generated, bytes:', qrCodeBuffer.length);
    return { ok: true, id: 'mock_email_id' };
  }

  // Diagnostic logging — captured by Vercel runtime logs so we can see exactly
  // what reached this function and what Resend returned. Sanitize the API key
  // (just confirm whether it's set + its prefix) and never log the actual key.
  const apiKey = process.env.RESEND_API_KEY ?? '';
  const locale = toEmailLocale(params.locale);
  console.log('[send-delivery] start', {
    to: params.to,
    apiKeyPrefix: apiKey ? apiKey.slice(0, 5) + '...' : 'EMPTY',
    apiKeyLength: apiKey.length,
    smdpAddressLength: params.smdpAddress.length,
    activationCodeLength: params.activationCode.length,
    destination: params.destination,
    locale,
  });

  const t = getDeliveryCopy(locale);
  const iso = params.destinationIso ?? '';
  const destination = iso
    ? localizedDestinationName(iso, params.destination, locale)
    : params.destination;
  const network = iso ? getDestinationNetwork(iso) : null;
  const generation = network
    ? { '5G': t.gen5g, LTE: t.genLte, '3G': t.gen3g }[network.generation]
    : null;
  const networks = network
    ? new Intl.ListFormat(INTL_LOCALE[locale], { style: 'long', type: 'conjunction' }).format(network.networks)
    : null;

  // Use createElement explicitly. Calling `DeliveryEmail({...})` returns the
  // component's inner JSX tree (a render result), whereas Resend's @react-email
  // pipeline expects a React Element with the component reference attached so
  // it can do server-side rendering.
  const emailElement = createElement(DeliveryEmail, {
    locale,
    orderId: params.orderId,
    destination,
    flag: flagFor(iso),
    dataGb: params.dataGb,
    durationDays: params.durationDays,
    networks,
    generation,
    qrCodeDataUrl,
    smdpAddress: params.smdpAddress,
    activationCode: params.activationCode,
    iosLink: params.iosLink,
    androidLink: params.androidLink,
    totalPaid: formatMoney(params.amountPaid, params.currency, locale),
    discount: params.discountCents
      ? formatMoney((params.discountCents / 100).toFixed(2), params.currency, locale)
      : undefined,
    siteUrl: SITE_URL,
  });

  // Pre-render the React Email component to HTML *here*, then send `html` to
  // Resend instead of `react`. Resend's internal renderer goes through
  // react-dom/server APIs that misbehave under React 19 + Next.js 15 minified
  // builds (manifests as `TypeError: b is not a function` in prod). Pre-rendering
  // sidesteps that entirely — Resend just sends the string we hand it.
  let html: string;
  try {
    html = await render(emailElement);
  } catch (renderError) {
    const msg = renderError instanceof Error ? renderError.message : String(renderError);
    console.error('[send-delivery] render() threw:', renderError);
    return { ok: false, error: `render: ${msg}` };
  }

  let response;
  try {
    response = await getResend().emails.send({
      from: 'eSIM Panda <noreply@esimpanda.co>',
      replyTo: 'novageracao2021@gmail.com',
      to: params.to,
      subject: t.subject(destination),
      html,
      attachments: [
        {
          filename: 'esim-qr.png',
          content: qrCodeBuffer,
          contentType: 'image/png',
          contentId: qrCodeCid,
        },
      ],
    });
  } catch (sdkError) {
    // The Resend SDK can throw (not always return { error }) on network/auth
    // failures, malformed React payloads, etc. Without this catch the error
    // bubbles up to provision.ts where it's also swallowed — but at least
    // here we get the full error in logs first.
    const msg = sdkError instanceof Error ? sdkError.message : String(sdkError);
    console.error('[send-delivery] Resend SDK threw:', sdkError);
    return { ok: false, error: `resend-sdk: ${msg}` };
  }

  const { data, error } = response;
  if (error) {
    console.error('[send-delivery] Resend returned error:', error);
    const message = (error as { message?: string }).message ?? JSON.stringify(error);
    return { ok: false, error: `resend-api: ${message}` };
  }
  console.log('[send-delivery] success', { id: data?.id, to: params.to });
  return { ok: true, id: data?.id ?? 'unknown' };
}
