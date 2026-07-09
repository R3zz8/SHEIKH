import { prisma } from '@/lib/prisma';
import { CryptoPaymentStatus as PaymentStatus, Prisma } from '@prisma/client';
import { BalanceService } from '@/lib/services/balance-service';
import { AuditLogger } from '@/lib/audit';

const { Decimal } = Prisma;

export abstract class BaseMonitor {
  /**
   * Validates a transaction hash format.
   * Default implementation for hex strings of common lengths.
   */
  protected validateHash(hash: string): boolean {
    return /^(0x)?[0-9a-fA-F]{64}$/.test(hash);
  }

  /**
   * Safely updates payment status and logs metadata.
   */
  protected async updatePaymentStatus(
    paymentId: string,
    status: PaymentStatus,
    data: {
      txHash?: string;
      amountReceived?: Prisma.Decimal;
      confirmations?: number;
      isConfirmed?: boolean;
      errorMessage?: string;
      metadata?: any;
    }
  ) {
    const { metadata, ...rest } = data;

    // Get existing metadata to merge
    const currentPayment = await prisma.cryptoPayment.findUnique({
      where: { id: paymentId },
      select: { metadata: true },
    });

    const mergedMetadata = {
      ...(currentPayment?.metadata as any || {}),
      ...(metadata || {}),
      lastUpdate: new Date().toISOString(),
    };

    return await prisma.cryptoPayment.update({
      where: { id: paymentId },
      data: {
        status,
        ...rest,
        metadata: mergedMetadata,
      },
    });
  }

  /**
   * Finalizes a payment by crediting the user balance.
   */
  protected async finalizePayment(paymentId: string, confirmations: number) {
    const payment = await prisma.cryptoPayment.findUnique({
      where: { id: paymentId },
      include: { user: true },
    });

    if (!payment || payment.status === 'CONFIRMED' || !payment.amountReceived) {
      return;
    }

    // Handle Underpayment
    if (payment.amountExpected && payment.amountReceived && new Decimal(payment.amountReceived.toString()).lt(payment.amountExpected.toString())) {
      console.warn(`[BaseMonitor] Payment ${paymentId} is underpaid: ${payment.amountReceived} < ${payment.amountExpected}`);
      await this.updatePaymentStatus(paymentId, 'UNDERPAID', { confirmations });
      return;
    }

    // Handle Overpayment & Exact Match - Credit the actual amount received
    const amountToCredit = payment.amountReceived;

    await prisma.$transaction(async (tx) => {
      // 1. Update Payment Status first (Locks the record if using select for update, but here we just update)
      await tx.cryptoPayment.update({
        where: { id: paymentId },
        data: {
          status: 'CONFIRMED',
          isConfirmed: true,
          confirmations,
          updatedAt: new Date(),
        },
      });

      // 2. Credit balance using BalanceService (which has its own idempotency checks)
      await BalanceService.credit(
        payment.userId,
        amountToCredit,
        'DEPOSIT',
        payment.id,
        `Crypto deposit: ${amountToCredit} ${payment.currency}`,
        undefined,
        tx
      );

      // 3. Audit log
      await AuditLogger.log({
        userId: payment.userId,
        action: 'PAYMENT_CONFIRMED',
        metadata: {
          paymentId,
          amount: amountToCredit.toString(),
          txHash: payment.txHash,
        }
      });
    });

    process.env.NODE_ENV === "development" && console.log(`[BaseMonitor] Payment ${paymentId} finalized and credited.`);
  }
}
