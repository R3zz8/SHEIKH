import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET!;

export async function GET(req: NextRequest) {
  const token = req.cookies.get('session-token')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const secretsEnv = process.env.JWT_SECRETS || process.env.JWT_SECRET || '';
    const secrets = secretsEnv.split(',').map(s => s.trim()).filter(Boolean);
    let payload: any = null;

    for (const secret of secrets) {
      if (secret.length < 32) continue;
      try {
        const { payload: p } = await jwtVerify(token, new TextEncoder().encode(secret));
        payload = p;
        break;
      } catch {
        // Try next secret
      }
    }

    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (payload.role !== 'system') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    // Example data
    return NextResponse.json({
      categories: ['HONEY', 'SAFFRON', 'DATES', 'OTHERS'],
      settings: { maintenance: false },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
