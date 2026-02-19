import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { monitorEngine } from '@/lib/crypto/monitor-engine';
import { rateLimit } from '@/lib/rate-limit';
import { env } from '@/lib/env';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';

  const rl = await rateLimit({
    identifier: ip,
    limit: 10,
    windowMs: 60 * 1000,
    action: 'CRYPTO_MONITOR'
  });

  if (!rl.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  // Security: Check for a secret to prevent public abuse
  const authHeader = req.headers.get('authorization');
  const secret = env.CRYPTO_MONITOR_SECRET;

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
