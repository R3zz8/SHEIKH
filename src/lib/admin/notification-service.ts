import { prisma } from '@/lib/prisma';

export type AdminNotificationType =
  | 'DEPOSIT'
  | 'WITHDRAWAL_REQUEST'
  | 'KYC_SUBMISSION'
  | 'SECURITY_ALERT'
  | 'SYSTEM_ERROR'
  | 'NEW_USER'
  | 'HIGH_VALUE_TX';

export interface AdminNotificationOptions {
  type: AdminNotificationType;
  title: string;
  message: string;
  severity?: 'INFO' | 'WARNING' | 'CRITICAL';
  metadata?: any;
}

export class AdminNotificationService {
  static async send(options: AdminNotificationOptions) {
    try {
      return await prisma.adminNotification.create({
        data: {
          type: options.type,
          title: options.title,
          message: options.message,
          severity: options.severity || 'INFO',
          metadata: options.metadata,
        },
      });
    } catch (error) {
      console.error('[AdminNotificationService] Failed:', error);
      return null;
    }
  }

  /**
   * Triggers a notification for high-value transactions (> $1000)
   */
  static async monitorTransaction(amount: number, userId: string, type: string) {
    if (amount >= 1000) {
      await this.send({
        type: 'HIGH_VALUE_TX',
        title: 'High-Value Protocol Detected',
        message: `Entity ${userId} initiated a ${type} of $${amount.toLocaleString()}`,
        severity: 'WARNING',
        metadata: { userId, amount, type }
      });
    }
  }
}
