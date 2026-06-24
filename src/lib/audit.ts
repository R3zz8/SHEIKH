import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export type AuditAction =
  | 'BALANCE_CREDIT'
  | 'BALANCE_DEBIT'
  | 'PAYMENT_DETECTED'
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_FAILED'
  | 'ADMIN_OVERRIDE'
  | 'ABNORMAL_PATTERN_DETECTED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'MONITOR_RUN_STARTED'
  | 'MONITOR_RUN_COMPLETED'
  | 'MONITOR_RUN_FAILED'
  | 'SYSTEM_HEALTH_CHECK'
  | 'FUNDS_LOCKED'
  | 'FUNDS_UNLOCKED'
  | 'WITHDRAW_FINALIZED'
  | 'SETTING_UPDATE'
  | 'KYC_REVIEW'
  | 'FLAG_TOGGLE'
  | 'REPORT_EXPORT'
  | 'SECURITY_EVENT';

export interface AuditLogOptions {
  userId?: string;
  targetId?: string;
  targetType?: string;
  action: AuditAction;
  previousValue?: any;
  newValue?: any;
  reason?: string;
  metadata?: any;
  ip?: string;
  userAgent?: string;
}

export class AuditLogger {
  static async log(options: AuditLogOptions) {
    try {
      return await prisma.auditLog.create({
        data: {
          userId: options.userId,
          targetId: options.targetId,
          action: options.action,
          ip: options.ip,
          userAgent: options.userAgent,
          previousValue: options.previousValue as Prisma.InputJsonValue,
          newValue: options.newValue as Prisma.InputJsonValue,
          reason: options.reason,
          metadata: options.metadata as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      console.error('[AuditLogger] Failed to create audit log:', error);
      // We don't throw here to avoid breaking the main flow if logging fails
      return null;
    }
  }
}
