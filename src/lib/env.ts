import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  CRYPTO_MONITOR_SECRET: z.string().min(16, "Secret should be at least 16 characters"),
  USDT_CONTRACT_ADDRESS: z.string().startsWith('T').optional().default('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'),
  TRONGRID_API_KEY: z.string().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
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
        // In production runtime, we want to be strict and fail fast.
        // During build time, if we're not accessing a variable, we shouldn't throw.
        // If we ARE accessing a variable at build time that is missing, we still throw.
        console.error('❌ Invalid environment variables:', result.error.format());
        throw new Error(`Invalid environment variable access: ${prop}. Make sure it is defined in your environment.`);
      }
      _env = result.data;
    }

    return _env[prop as keyof Env];
  }
});
