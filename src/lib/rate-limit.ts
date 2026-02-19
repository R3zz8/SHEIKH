import { AuditLogger } from './audit';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  identifier: string;
  action: string;
}

export async function rateLimit(options: RateLimitOptions): Promise<{ success: boolean; limit: number; remaining: number }> {
  const { limit, windowMs, identifier, action } = options;
  const now = Date.now();
  const key = `${action}:${identifier}`;

  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    const newRecord = { count: 1, resetTime: now + windowMs };
    rateLimitMap.set(key, newRecord);
    return { success: true, limit, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    await AuditLogger.log({
      action: 'RATE_LIMIT_EXCEEDED',
      metadata: {
        identifier,
        action,
        limit,
        windowMs,
      }
    });
    return { success: false, limit, remaining: 0 };
  }

  record.count += 1;
  return { success: true, limit, remaining: limit - record.count };
}
