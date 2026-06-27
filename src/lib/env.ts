import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  DIRECT_URL: z.string().url().optional(),
  CRYPTO_MONITOR_SECRET: z.string().min(16, "Secret should be at least 16 characters").default("placeholder-secret-16-chars"),
  USDT_CONTRACT_ADDRESS: z.string().startsWith('T').optional().default('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'),
  TRONGRID_API_KEY: z.string().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NOWPAYMENTS_API_KEY: z.string().optional(),
  NOWPAYMENTS_IPN_SECRET: z.string().optional(),
  NOWPAYMENTS_MODE: z.enum(['sandbox', 'production']).default('sandbox'),
  NOWPAYMENTS_IPN_CALLBACK_URL: z.string().url().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Lazy-loaded and validated environment variables.
 * This ensures that environment validation only runs at runtime when a variable is accessed,
 * preventing build-time failures when secrets are not present during static analysis.
 */
let _env: Env | undefined;

export const env = new Proxy({} as Env, {
  get(_, prop: string) {
    // Ignore internal property accesses (e.g. by React or inspection tools)
    if (typeof prop !== 'string' || prop.startsWith('$$') || prop === 'toJSON' || prop === 'constructor') {
      return undefined;
    }

    if (!_env) {
      const result = envSchema.safeParse(process.env);

      if (!result.success) {
        // Log errors but don't throw during build to allow static generation
        console.warn('⚠️ Environment validation warning:', result.error.format());
        _env = result.data || envSchema.parse({});
      } else {
        _env = result.data;
      }
    }

    return (_env as any)[prop];
  }
});
