import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  CRYPTO_MONITOR_SECRET: z.string().min(16, "Secret should be at least 16 characters"),
  USDT_CONTRACT_ADDRESS: z.string().startsWith('T').optional().default('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'),
  TRONGRID_API_KEY: z.string().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Invalid environment variables:', _env.error.format());
  throw new Error('Invalid environment variables');
}

export const env = _env.data;
