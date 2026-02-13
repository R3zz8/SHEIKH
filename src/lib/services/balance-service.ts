import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const { Decimal } = Prisma;

export type LedgerType = 'DEPOSIT' | 'WITHDRAWAL' | 'PURCHASE' | 'REFUND' | 'COMMISSION';

export class BalanceService {
  /**
   * Credits a user's balance and creates a ledger entry.
   * Atomic operation using database transactions.
   */
  static async credit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      try {
        // 1. Check for double-credit (idempotency) - Application Level
        const existingLedger = await client.balanceLedger.findFirst({
          where: {
            userId,
            referenceId,
            type,
          },
        });

        if (existingLedger) {
          console.warn(`[BalanceService] Potential double-credit avoided (app-level) for user ${userId}, reference ${referenceId}`);
          return existingLedger;
        }

        // 2. Update user balance
        await client.user.update({
          where: { id: userId },
          data: {
            balance: { increment: decimalAmount },
          },
        });

        // 3. Create ledger entry
        const ledgerEntry = await client.balanceLedger.create({
          data: {
            userId,
            amount: decimalAmount,
            type,
            referenceId,
            description,
          },
        });

        return ledgerEntry;
      } catch (error) {
        // Handle race conditions via DB-level unique constraint
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          console.warn(`[BalanceService] Double-credit blocked by DB constraint for user ${userId}, reference ${referenceId}`);
          const existing = await client.balanceLedger.findFirst({
            where: { userId, referenceId, type }
          });
          if (existing) return existing;
        }
        throw error;
      }
    };

    if (tx) {
      return await execute(tx);
    } else {
      return await prisma.$transaction(async (newTx) => await execute(newTx));
    }
  }

  /**
   * Debits a user's balance and creates a ledger entry.
   * Atomic operation using database transactions.
   */
  static async debit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      try {
        // 1. Check balance
        const user = await client.user.findUnique({
          where: { id: userId },
          select: { balance: true },
        });

        if (!user) throw new Error('User not found');
        if (new Decimal(user.balance).lt(decimalAmount)) {
          throw new Error('Insufficient balance');
        }

        // 2. Check for double-debit (idempotency) - Application Level
        const existingLedger = await client.balanceLedger.findFirst({
          where: {
            userId,
            referenceId,
            type,
          },
        });

        if (existingLedger) {
          return existingLedger;
        }

        // 3. Update user balance
        await client.user.update({
          where: { id: userId },
          data: {
            balance: { decrement: decimalAmount },
          },
        });

        // 4. Create ledger entry
        // For debits, we store the amount as negative in the ledger to make summation easy
        const ledgerEntry = await client.balanceLedger.create({
          data: {
            userId,
            amount: decimalAmount.neg(),
            type,
            referenceId,
            description,
          },
        });

        return ledgerEntry;
      } catch (error) {
        // Handle race conditions via DB-level unique constraint
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          console.warn(`[BalanceService] Double-debit blocked by DB constraint for user ${userId}, reference ${referenceId}`);
          const existing = await client.balanceLedger.findFirst({
            where: { userId, referenceId, type }
          });
          if (existing) return existing;
        }
        throw error;
      }
    };

    if (tx) {
      return await execute(tx);
    } else {
      return await prisma.$transaction(async (newTx) => await execute(newTx));
    }
  }

  /**
   * Calculates the balance from all ledger entries (Single Source of Truth).
   */
  static async getDerivedBalance(userId: string): Promise<Prisma.Decimal> {
    const aggregate = await prisma.balanceLedger.aggregate({
      where: { userId },
      _sum: {
        amount: true,
      },
    });

    return aggregate._sum.amount || new Decimal(0);
  }

  /**
   * Synchronizes the cached balance in User model with the derived balance from Ledger.
   */
  static async syncBalance(userId: string) {
    const derivedBalance = await this.getDerivedBalance(userId);

    await prisma.user.update({
      where: { id: userId },
      data: {
        balance: derivedBalance,
      },
    });

    return derivedBalance;
  }
}
