'use server';

import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCachedSession } from '@/lib/redis';

// Security: Accessor to read JWT secrets on demand
function getJwtSecrets(): string[] {
  const secretsEnv = process.env.JWT_SECRETS || process.env.JWT_SECRET || '';
  if (!secretsEnv) return [];
  return secretsEnv.split(',').map(s => s.trim()).filter(Boolean);
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  emailVerified: boolean;
}

export async function getServerUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access-token')?.value;
    const refreshToken = cookieStore.get('refresh-token')?.value;

    if (!accessToken && !refreshToken) {
      return null;
    }

    let payload: any = null;

    const secrets = getJwtSecrets();
    if (secrets.length === 0) {
      return null;
    }

    // Try access token first
    if (accessToken) {
      for (const secret of secrets) {
        if (secret.length < 32) continue;
        try {
          const { payload: accessPayload } = await jwtVerify(
            accessToken,
            new TextEncoder().encode(secret),
            {
              algorithms: ['HS256'],
              issuer: 'crypto-vault',
              audience: 'crypto-vault-users',
            }
          );
          payload = accessPayload;
          break;
        } catch (error) {
          // Try next secret
        }
      }
    }

    // Access token invalid/expired, try refresh token
    if (!payload && refreshToken) {
      for (const secret of secrets) {
        if (secret.length < 32) continue;
        try {
          const { payload: refreshPayload } = await jwtVerify(
            refreshToken,
            new TextEncoder().encode(secret),
            {
              algorithms: ['HS256'],
              issuer: 'crypto-vault',
              audience: 'crypto-vault-refresh',
            }
          );
          payload = refreshPayload;
          break;
        } catch (refreshError) {
          // Try next secret
        }
      }
    }

    if (!payload?.id) {
      return null;
    }

    // Get fresh user data from database
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        role: true,
        emailVerified: true,
        canLogin: true,
        disabled: true,
      },
    });

    if (!user || !user.canLogin || user.disabled) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
    };
  } catch (error) {
    console.error('Server auth error:', error);
    return null;
  }
}

export async function requireAuth(requiredRoles?: string[]): Promise<AuthenticatedUser> {
  const user = await getServerUser();
  
  if (!user) {
    redirect('/login');
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    redirect('/403');
  }

  return user;
}

export async function requireSuperAdmin(): Promise<AuthenticatedUser> {
  return requireAuth(['SUPERADMIN']);
}

export async function requireAdminOrSuperAdmin(): Promise<AuthenticatedUser> {
  return requireAuth(['ADMIN', 'SUPERADMIN']);
}
