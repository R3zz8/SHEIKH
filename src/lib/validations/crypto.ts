import { z } from 'zod';

export const createPaymentSchema = z.object({
  amount: z.union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 10, {
      message: 'Minimum deposit is 10 USDT',
    }),
  currency: z.enum(['USDT_TRC20', 'USDT_ERC20']).default('USDT_TRC20'),
  network: z.enum(['TRON', 'ETHEREUM']).default('TRON'),
  miningPlanId: z.string().optional(),
  miningDuration: z.number().optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
