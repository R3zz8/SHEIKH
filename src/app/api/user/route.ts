import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { verifyJwtToken } from '@/lib/auth/jwt';
import { getCachedSession } from '@/lib/redis';
import { prisma } from '@/lib/prisma';

// Security: Input validation schema
const validateToken = (token: string): boolean => {
  return typeof token === 'string' && token.length > 0;
};

export async function GET(req: NextRequest) {
  try {
    // Security: Accept multiple auth cookies for compatibility
    const sessionToken = req.cookies.get('session-token')?.value; // legacy
    const accessToken = req.cookies.get('access-token')?.value;
    const refreshToken = req.cookies.get('refresh-token')?.value;

    // Helper to verify using jose directly (matches middleware expectations)
    async function verifyJose(token: string, audience: 'crypto-vault-users' | 'crypto-vault-refresh') {
      const secretsEnv = process.env.JWT_SECRETS || process.env.JWT_SECRET || '';
      const secrets = secretsEnv.split(',').map(s => s.trim()).filter(Boolean);

      for (const secret of secrets) {
        if (secret.length < 32) continue;
        try {
          const { payload } = await jwtVerify(
            token,
            new TextEncoder().encode(secret),
            {
              algorithms: ['HS256'],
              issuer: 'crypto-vault',
              audience,
            },
          );
          return payload as unknown as { id: string; email: string; role: string; sessionId?: string };
        } catch {
          // Try next secret
        }
      }
      return null;
    }

    // 1) Prefer access-token → fastest path
    let payload: { id: string; email: string; role: string; sessionId?: string } | null = null;
    if (accessToken && validateToken(accessToken)) {
      payload = await verifyJose(accessToken, 'crypto-vault-users');
    }

    // 2) Fallback to refresh-token (validate only)
    if (!payload && refreshToken && validateToken(refreshToken)) {
      payload = await verifyJose(refreshToken, 'crypto-vault-refresh');
    }

    // 3) Legacy: session-token via shared verifier (kept for compatibility)
    if (!payload && sessionToken && validateToken(sessionToken)) {
      const legacy = await verifyJwtToken(sessionToken);
      if (legacy) {
        payload = legacy;
      }
    }

    if (!payload) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 },
      );
    }

    // Try cache first for user basics
    const cached = payload.sessionId ? await getCachedSession(payload.sessionId) : null;
    if (cached) {
      return NextResponse.json({
        id: cached.id,
        email: cached.email,
        role: cached.role,
        emailVerified: true,
      });
    }

    // Security: Fetch user from database with proper error handling
    const dbUser = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        role: true,
        canLogin: true,
        disabled: true,
        emailVerified: true,
        balance: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    // Security: Check if user can login
    if (!dbUser.canLogin || dbUser.disabled) {
      return NextResponse.json(
        { error: 'Account disabled' },
        { status: 403 },
      );
    }

    // Security: Return only necessary user data
    return NextResponse.json({
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
      emailVerified: dbUser.emailVerified,
      balance: dbUser.balance ? Number(dbUser.balance) : 0,
    });

  } catch (error) {
    // Security: Log errors in development, generic message in production
    if (process.env.NODE_ENV === 'development') {
      console.error('User API error:', error);
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
