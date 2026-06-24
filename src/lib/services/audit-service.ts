import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export interface AuditLogOptions {
  userId?: string;
  targetId?: string;
  action: string;
  ip?: string;
  userAgent?: string;
  previousValue?: any;
  newValue?: any;
  reason?: string;
  metadata?: any;
}

export class AuditService {
  /**
   * Logs an administrative action to the AuditLog table.
   * Ensures logs are immutable by not providing an update/delete method.
   */
  static async log(options: AuditLogOptions) {
    try {
      return await prisma.auditLog.create({
        data: {
          userId: options.userId,
          targetId: options.targetId,
          action: options.action,
          ip: options.ip,
          userAgent: options.userAgent,
          previousValue: options.previousValue ?? Prisma.JsonNull,
          newValue: options.newValue ?? Prisma.JsonNull,
          reason: options.reason,
          metadata: options.metadata ?? Prisma.JsonNull,
        },
      });
    } catch (error) {
      // Security: Fail silently to prevent action blockage, but log to server console
      console.error('[AuditService] Failed to record audit log:', error);
      return null;
    }
  }

  /**
   * Helper to fetch audit logs with filters
   */
  static async getLogs(params: {
    page?: number;
    limit?: number;
    userId?: string;
    targetId?: string;
    action?: string;
  }) {
    const { page = 1, limit = 50, userId, targetId, action } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {};
    if (userId) where.userId = userId;
    if (targetId) where.targetId = targetId;
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }
}
