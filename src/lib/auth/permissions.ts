import { UserRole } from '@prisma/client';

export type Permission =
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'financials:read'
  | 'financials:write' // includes adjustments
  | 'withdrawals:approve'
  | 'withdrawals:reject'
  | 'settings:read'
  | 'settings:write'
  | 'audit:read'
  | 'api:manage'
  | 'system:health'
  | 'rewards:manage'
  | 'kyc:read'
  | 'kyc:write'
  | 'notifications:read'
  | 'notifications:write'
  | 'flags:read'
  | 'flags:write'
  | 'reports:read'
  | 'ops:read';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPERADMIN]: [
    'users:read', 'users:write', 'users:delete',
    'financials:read', 'financials:write',
    'withdrawals:approve', 'withdrawals:reject',
    'settings:read', 'settings:write',
    'audit:read',
    'api:manage',
    'system:health',
    'rewards:manage',
    'kyc:read', 'kyc:write',
    'notifications:read', 'notifications:write',
    'flags:read', 'flags:write',
    'reports:read',
    'ops:read'
  ],
  [UserRole.ADMIN]: [
    'users:read', 'users:write',
    'financials:read',
    'withdrawals:approve', 'withdrawals:reject',
    'settings:read',
    'audit:read',
    'system:health',
    'rewards:manage',
    'kyc:read', 'kyc:write',
    'notifications:read', 'notifications:write',
    'flags:read',
    'reports:read'
  ],
  [UserRole.MODERATOR]: [
    'users:read', 'audit:read', 'system:health'
  ],
  [UserRole.EDITOR]: [
    'settings:read', 'settings:write'
  ],
  [UserRole.USER]: [],
  [UserRole.SYSTEM]: [
    'users:read', 'financials:write', 'audit:read'
  ],
  [UserRole.AUTHOR]: []
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) || role === UserRole.SUPERADMIN;
}
