import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { getUserFromRequest } from './utils';
import type { JWTPayload } from './jwt';
import { type Permission, hasPermission as checkPermission } from './permissions';

type AuthenticatedHandler = (req: NextRequest, user: JWTPayload, context: any) => Promise<NextResponse>;

/**
 * Higher-order function to enforce granular permissions.
 */
export function withPermission(permission: Permission) {
  return (handler: AuthenticatedHandler): ((req: NextRequest, context: any) => Promise<NextResponse>) => {
    return async (req: NextRequest, context: any): Promise<NextResponse> => {
      const user = await getUserFromRequest(req);

      if (!user) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }

      if (!checkPermission(user.role as UserRole, permission)) {
        return NextResponse.json({ message: 'Forbidden: Insufficient Permissions' }, { status: 403 });
      }

      return handler(req, user, context);
    };
  };
}

/**
 * Higher-order function to enforce Sudo Mode (re-authentication).
 * Checks for a valid 'sudo_token' cookie.
 */
export function withSudo(handler: AuthenticatedHandler) {
  return async (req: NextRequest, context: any): Promise<NextResponse> => {
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const sudoToken = req.cookies.get('sudo_token')?.value;

    if (!sudoToken) {
        return NextResponse.json({
            message: 'Sudo Mode Required',
            code: 'SUDO_REQUIRED'
        }, { status: 403 });
    }

    // Since we verified the session already, we just need to verify the sudo claim
    // The sudo token is a short-lived JWT specifically for this action.
    try {
        const { verifyJwtToken } = await import('./jwt');
        const payload = await verifyJwtToken(sudoToken);

        if (!payload || !payload.sudo || payload.id !== user.id) {
            throw new Error('Invalid sudo session');
        }
    } catch (error) {
        return NextResponse.json({
            message: 'Sudo Session Expired',
            code: 'SUDO_EXPIRED'
        }, { status: 403 });
    }

    return handler(req, user, context);
  };
}

/**
 * Legacy role-based check
 */
export function withRole(requiredRole: UserRole) {
  return (handler: AuthenticatedHandler): ((req: NextRequest, context: any) => Promise<NextResponse>) => {
    return async (req: NextRequest, context: any): Promise<NextResponse> => {
      const user = await getUserFromRequest(req);

      if (!user) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }

      const hasRole = user.role === requiredRole || user.role === UserRole.SUPERADMIN;

      if (!hasRole) {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
      }

      return handler(req, user, context);
    };
  };
}
