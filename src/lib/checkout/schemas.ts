import { z } from 'zod/v4';

export const checkoutFormSchema = z.object({
  email: z.string().email(),
  plan_id: z.string().min(1),
  coupon_code: z.string().optional(),
});

export const createIntentRequestSchema = z.object({
  plan_id: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')),
  coupon_code: z.string().optional(),
  // Selected currency for the currency-aware coupon minimum-order gate.
  // Without this field zod strips it from the parsed body (Pitfall 6).
  currency: z.enum(['USD', 'EUR', 'GBP', 'BRL', 'JPY', 'CNY']).optional(),
  // Storefront locale, so the purchase email uses the buyer's language.
  locale: z.string().max(5).optional(),
});

export const createIntentResponseSchema = z.object({
  client_secret: z.string(),
  amount: z.number(),
  tax_amount: z.number(),
  subtotal: z.number(),
  discount: z.number(),
});
