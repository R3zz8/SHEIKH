import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AuditLogger } from '@/lib/audit';

const { Decimal } = Prisma;

export type LedgerType =
  | 'DEPOSIT_PENDING'
  | 'DEPOSIT_CONFIRMED'
  | 'WITHDRAW_REQUESTED'
  | 'WITHDRAW_APPROVED'
  | 'WITHDRAW_REJECTED'
  | 'WITHDRAW_COMPLETED'
  | 'PURCHASE'
  | 'REFUND'
  | 'COMMISSION'
  | 'AFFILIATE_COMMISSION'
  | 'ADMIN_ADJUSTMENT'
  | 'DEPOSIT'   // Legacy
  | 'WITHDRAWAL'; // Legacy

export class BalanceService {
  /**
   * Credits a user's balance and creates a ledger entry.
   * Updates both total balance and available balance.
   */
  static async credit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    metadata?: any,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      try {
        const existingLedger = await client.balanceLedger.findFirst({
          where: { userId, referenceId, type },
        });

        if (existingLedger) {
          return existingLedger;
        }

        const updatedUser = await client.user.update({
          where: { id: userId },
          data: {
            balance: { increment: decimalAmount },
            availableBalance: { increment: decimalAmount },
          },
        });

        const ledgerEntry = await client.balanceLedger.create({
          data: {
            userId,
            amount: decimalAmount,
            type,
            referenceId,
            description,
            metadata: metadata || Prisma.JsonNull,
          },
        });

        await AuditLogger.log({
          userId,
          action: 'BALANCE_CREDIT',
          metadata: {
            amount: decimalAmount.toString(),
            type,
            referenceId,
            newBalance: updatedUser.balance.toString(),
            newAvailable: updatedUser.availableBalance.toString(),
          }
        });

        return ledgerEntry;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const existing = await client.balanceLedger.findFirst({
            where: { userId, referenceId, type }
          });
          if (existing) return existing;
        }
        throw error;
      }
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  /**
   * Debits a user's available balance and creates a ledger entry.
   * Decreases both total balance and available balance.
   */
  static async debit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    metadata?: any,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      const users = await client.$queryRaw<any[]>`
        SELECT balance, "availableBalance" FROM "User" WHERE id = ${userId} FOR UPDATE
      `;

      if (users.length === 0) throw new Error('User not found');
      const currentAvailable = new Decimal(users[0].availableBalance.toString());

      if (currentAvailable.lt(decimalAmount)) {
        throw new Error('Insufficient available balance');
      }

      const existingLedger = await client.balanceLedger.findFirst({
        where: { userId, referenceId, type },
      });

      if (existingLedger) return existingLedger;

      const updatedUser = await client.user.update({
        where: { id: userId },
        data: {
          balance: { decrement: decimalAmount },
          availableBalance: { decrement: decimalAmount },
        },
      });

      const ledgerEntry = await client.balanceLedger.create({
        data: {
          userId,
          amount: decimalAmount.neg(),
          type,
          referenceId,
          description,
          metadata: metadata || Prisma.JsonNull,
        },
      });

      await AuditLogger.log({
        userId,
        action: 'BALANCE_DEBIT',
        metadata: {
          amount: decimalAmount.toString(),
          type,
          referenceId,
          newBalance: updatedUser.balance.toString(),
          newAvailable: updatedUser.availableBalance.toString(),
        }
      });

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx), {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  }

  /**
   * Locks funds for withdrawal.
   * Decreases available balance, increases locked balance. Total balance remains same.
   */
  static async lockFunds(
    userId: string,
    amount: Prisma.Decimal | number | string,
    referenceId: string,
    description: string,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      const users = await client.$queryRaw<any[]>`
        SELECT "availableBalance", "lockedBalance" FROM "User" WHERE id = ${userId} FOR UPDATE
      `;

      if (users.length === 0) throw new Error('User not found');
      const currentAvailable = new Decimal(users[0].availableBalance.toString());

      if (currentAvailable.lt(decimalAmount)) {
        throw new Error('Insufficient available balance');
      }

      const updatedUser = await client.user.update({
        where: { id: userId },
        data: {
          availableBalance: { decrement: decimalAmount },
          lockedBalance: { increment: decimalAmount },
        },
      });

      const ledgerEntry = await client.balanceLedger.create({
        data: {
          userId,
          amount: decimalAmount.neg(),
          type: 'WITHDRAW_REQUESTED',
          referenceId,
          description,
        },
      });

      await AuditLogger.log({
        userId,
        action: 'FUNDS_LOCKED',
        metadata: {
          amount: decimalAmount.toString(),
          referenceId,
          newAvailable: updatedUser.availableBalance.toString(),
          newLocked: updatedUser.lockedBalance.toString(),
        }
      });

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  /**
   * Unlocks funds (e.g. withdrawal rejected).
   * Increases available balance, decreases locked balance.
   */
  static async unlockFunds(
    userId: string,
    amount: Prisma.Decimal | number | string,
    referenceId: string,
    description: string,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      const updatedUser = await client.user.update({
        where: { id: userId },
        data: {
          availableBalance: { increment: decimalAmount },
          lockedBalance: { decrement: decimalAmount },
        },
      });

      const ledgerEntry = await client.balanceLedger.create({
        data: {
          userId,
          amount: decimalAmount,
          type: 'WITHDRAW_REJECTED',
          referenceId,
          description,
        },
      });

      await AuditLogger.log({
        userId,
        action: 'FUNDS_UNLOCKED',
        metadata: {
          amount: decimalAmount.toString(),
          referenceId,
          newAvailable: updatedUser.availableBalance.toString(),
          newLocked: updatedUser.lockedBalance.toString(),
        }
      });

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  /**
   * Finalizes withdrawal.
   * Decreases locked balance and total balance.
   */
  static async finalizeWithdrawal(
    userId: string,
    amount: Prisma.Decimal | number | string,
    referenceId: string,
    description: string,
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      const updatedUser = await client.user.update({
        where: { id: userId },
        data: {
          balance: { decrement: decimalAmount },
          lockedBalance: { decrement: decimalAmount },
        },
      });

      const ledgerEntry = await client.balanceLedger.create({
        data: {
          userId,
          amount: decimalAmount.neg(),
          type: 'WITHDRAW_COMPLETED',
          referenceId,
          description,
        },
      });

      await AuditLogger.log({
        userId,
        action: 'WITHDRAW_FINALIZED',
        metadata: {
          amount: decimalAmount.toString(),
          referenceId,
          newBalance: updatedUser.balance.toString(),
          newLocked: updatedUser.lockedBalance.toString(),
        }
      });

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  static async getDerivedBalance(userId: string): Promise<Prisma.Decimal> {
    const aggregate = await prisma.balanceLedger.aggregate({
      where: { userId },
      _sum: { amount: true },
    });
    return aggregate._sum.amount || new Decimal(0);
  }

  static async syncBalance(userId: string) {
    const derivedBalance = await this.getDerivedBalance(userId);
    await prisma.user.update({
      where: { id: userId },
      data: { balance: derivedBalance },
    });
    return derivedBalance;
  }
}
