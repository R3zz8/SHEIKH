import { prisma } from '@/lib/prisma';
import { PaymentStatus, Prisma } from '@prisma/client';
import { BalanceService } from '@/lib/services/balance-service';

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

    // Double check amount vs expected
    if (new Decimal(payment.amountReceived).lt(payment.amountExpected)) {
      await this.updatePaymentStatus(paymentId, 'UNDERPAID', { confirmations });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.cryptoPayment.update({
        where: { id: paymentId },
        data: {
          status: 'CONFIRMED',
          isConfirmed: true,
          confirmations,
        },
      });

      await BalanceService.credit(
        payment.userId,
        payment.amountExpected,
        'DEPOSIT',
        payment.id,
        `Crypto deposit: ${payment.amountExpected} ${payment.currency}`,
        tx
      );
    });

    console.log(`[BaseMonitor] Payment ${paymentId} finalized and credited.`);
  }
}
