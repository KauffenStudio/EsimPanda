import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockSend, mockToBuffer } = vi.hoisted(() => ({
  mockSend: vi.fn().mockResolvedValue({ data: { id: 'test_id' }, error: null }),
  mockToBuffer: vi.fn().mockResolvedValue(Buffer.from('png')),
}));

vi.mock('resend', () => ({
  Resend: class MockResend {
    emails = { send: mockSend };
  },
}));

vi.mock('qrcode', () => ({
  default: { toBuffer: mockToBuffer },
}));

import { sendDeliveryEmail, formatMoney } from '../send-delivery';

const baseParams = {
  to: 'test@example.com',
  orderId: 'ORD-12345678',
  planName: '5GB / 30 days',
  destination: 'Japan',
  destinationIso: 'JP',
  dataGb: '5',
  durationDays: '30',
  smdpAddress: 'smdp.example.com',
  activationCode: 'ABCD-1234-EFGH',
  amountPaid: '12.99',
  currency: 'USD',
};

describe('sendDeliveryEmail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns mock_email_id in mock mode without sending', async () => {
    process.env.NEXT_PUBLIC_STRIPE_MOCK = 'true';
    const result = await sendDeliveryEmail(baseParams);
    expect(result).toEqual({ ok: true, id: 'mock_email_id' });
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('encodes the QR code with the LPA activation string', async () => {
    process.env.NEXT_PUBLIC_STRIPE_MOCK = 'true';
    await sendDeliveryEmail(baseParams);
    expect(mockToBuffer).toHaveBeenCalledWith(
      `LPA:1$${baseParams.smdpAddress}$${baseParams.activationCode}`,
      expect.objectContaining({ width: 200, margin: 2 }),
    );
  });

  it('sends a thank-you subject and body in the buyer locale', async () => {
    process.env.NEXT_PUBLIC_STRIPE_MOCK = 'false';
    const result = await sendDeliveryEmail({ ...baseParams, locale: 'pt' });
    expect(result).toEqual({ ok: true, id: 'test_id' });
    const sent = mockSend.mock.calls[0][0];
    expect(sent.from).toBe('eSIM Panda <noreply@esimpanda.co>');
    expect(sent.to).toBe('test@example.com');
    expect(sent.subject).toBe('Obrigado! O seu eSIM Japão está pronto');
    expect(sent.html).toContain('Obrigado pela sua compra!');
    expect(sent.html).toContain('KDDI');
    expect(sent.html).toContain('ABCD-1234-EFGH');
    expect(sent.html).toContain('cid:qr-code');
    expect(sent.attachments[0]).toMatchObject({ contentId: 'qr-code', contentType: 'image/png' });
  });

  it('falls back to English for an unknown locale', async () => {
    process.env.NEXT_PUBLIC_STRIPE_MOCK = 'false';
    await sendDeliveryEmail({ ...baseParams, locale: 'xx' });
    expect(mockSend.mock.calls[0][0].subject).toBe('Thank you! Your Japan eSIM is ready');
  });

  it('returns an error result when Resend rejects the email', async () => {
    process.env.NEXT_PUBLIC_STRIPE_MOCK = 'false';
    mockSend.mockResolvedValueOnce({ data: null, error: { message: 'Rate limited' } });
    const result = await sendDeliveryEmail(baseParams);
    expect(result).toEqual({ ok: false, error: 'resend-api: Rate limited' });
  });
});

describe('formatMoney', () => {
  it('formats USD amounts per locale', () => {
    expect(formatMoney('12.99', 'usd', 'en')).toBe('$12.99');
    expect(formatMoney('12.99', 'USD', 'pt').replace(/\s/g, ' ')).toBe('12,99 US$');
  });

  it('degrades gracefully on bad input', () => {
    expect(formatMoney('-', 'USD', 'en')).toBe('USD -');
  });
});
