import { NextRequest, NextResponse } from 'next/server';
import { monitorEngine } from '@/lib/crypto/monitor-engine';

// Security: Simple rate limiting for this specific endpoint
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 10; // 10 requests per minute

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return false;
  }

  if (record.count >= maxRequests) {
    return true;
  }

  record.count++;
  return false;
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';

  if (checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  // Security: Check for a secret to prevent public abuse
  const authHeader = req.headers.get('authorization');
  const secret = process.env.CRYPTO_MONITOR_SECRET || 'dev-secret';

  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await monitorEngine.runAll();
    return NextResponse.json({ success: true, message: 'Monitor run completed.' });
  } catch (error: any) {
    console.error('[API_CRYPTO_MONITOR] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Allow POST as well for flexibility
  return GET(req);
}
