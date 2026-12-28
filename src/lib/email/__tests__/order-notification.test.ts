import { describe, it, expect, afterEach } from 'vitest';
import { buildOrderNotification, orderNotifyRecipients } from '../send-order-notification';
import { localeFromPath, toEmailLocale } from '../delivery-copy';

const base = {
  orderId: 'ORD-ABCD1234',
  paymentIntentId: 'pi_123',
  destination: 'Japan',
  destinationIso: 'JP',
  dataGb: '5',
  durationDays: '30',
  amountPaid: '12.99',
  currency: 'USD',
  customerEmail: 'buyer@example.com',
  buyerCountry: 'BR',
  locale: 'pt',
  customerEmailed: true,
  now: new Date('2026-12-13T21:30:00Z'),
};

describe('buildOrderNotification', () => {
  it('summarizes the sale in Portuguese with a Stripe link', () => {
    const { subject, html } = buildOrderNotification(base);
    expect(subject).toContain('Nova venda: eSIM Japão 5 GB');
    expect(html).toContain('Brasil');
    expect(html).toContain('buyer@example.com');
    expect(html).toContain('https://dashboard.stripe.com/payments/pi_123');
    expect(html).toContain('Português');
    expect(html).toContain('já recebeu o email');
  });

  it('shows the coupon and warns when the customer email failed', () => {
    const { html } = buildOrderNotification({
      ...base,
      couponCode: 'ILOVEPANDA',
      discountCents: 200,
      customerEmailed: false,
    });
    expect(html).toContain('ILOVEPANDA');
    expect(html).toContain('não chegou ao cliente');
  });

  it('escapes customer-controlled values', () => {
    const { html } = buildOrderNotification({ ...base, customerEmail: '<script>@x.co' });
    expect(html).not.toContain('<script>');
  });
});

describe('orderNotifyRecipients', () => {
  const original = process.env.ORDER_NOTIFY_EMAIL;
  afterEach(() => {
    process.env.ORDER_NOTIFY_EMAIL = original ?? '';
  });

  it('reads a comma-separated list from the environment', () => {
    process.env.ORDER_NOTIFY_EMAIL = 'a@x.com, b@y.com';
    expect(orderNotifyRecipients()).toEqual(['a@x.com', 'b@y.com']);
  });

  it('falls back to the shop inbox when unset', () => {
    process.env.ORDER_NOTIFY_EMAIL = '';
    expect(orderNotifyRecipients()).toEqual(['novageracao2021@gmail.com']);
  });
});

describe('locale helpers', () => {
  it('reads the storefront locale from a checkout URL', () => {
    expect(localeFromPath('https://esimpanda.co/ja/checkout?plan=1')).toBe('ja');
    expect(localeFromPath('/pt/checkout')).toBe('pt');
    expect(localeFromPath(null)).toBe('en');
    expect(localeFromPath('https://esimpanda.co/api/x')).toBe('en');
  });

  it('normalizes locale strings', () => {
    expect(toEmailLocale('pt-BR')).toBe('pt');
    expect(toEmailLocale('de')).toBe('en');
  });
});
