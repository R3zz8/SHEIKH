import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AuditService } from './audit-service';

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
  | 'WITHDRAWAL' // Legacy
  | 'MINING_REWARD'
  | 'REWARD_BONUS'
  | 'REFERRAL_REWARD'
  | 'ACCOUNT_FUNDING';

export class BalanceService {
  /**
   * Credits a user's balance and creates a ledger entry.
   * Updates both total balance and available balance atomically.
   */
  static async credit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    audit?: { adminId?: string; reason?: string; ip?: string },
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      // 1. Pessimistic Lock for User
      const users = await client.$queryRaw<any[]>`
        SELECT balance, "availableBalance" FROM "User" WHERE id = ${userId} FOR UPDATE
      `;
      if (users.length === 0) throw new Error('Entity not found');

      // 2. Check for duplicate ledger (Idempotency)
      const existingLedger = await client.balanceLedger.findFirst({
        where: { userId, referenceId, type },
      });
      if (existingLedger) return existingLedger;

      // 3. Update User Balances
      const updatedUser = await client.user.update({
        where: { id: userId },
        data: {
          balance: { increment: decimalAmount },
          availableBalance: { increment: decimalAmount },
        },
      });

      // 4. Create Ledger Entry
      const ledgerEntry = await client.balanceLedger.create({
        data: {
          userId,
          amount: decimalAmount,
          type,
          referenceId,
          description,
        },
      });

      // 5. Audit Record
      if (audit?.adminId) {
        await AuditService.log({
          userId: audit.adminId,
          targetId: userId,
          action: `FINANCIAL_${type}`,
          ip: audit.ip,
          previousValue: { balance: users[0].balance.toString(), available: users[0].availableBalance.toString() },
          newValue: { balance: updatedUser.balance.toString(), available: updatedUser.availableBalance.toString() },
          reason: audit.reason,
          metadata: { referenceId, amount: decimalAmount.toString() }
        });
      }

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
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

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  /**
   * Debits a user's balance.
   */
  static async debit(
    userId: string,
    amount: Prisma.Decimal | number | string,
    type: LedgerType,
    referenceId: string,
    description: string,
    audit?: { adminId?: string; reason?: string; ip?: string },
    tx?: Prisma.TransactionClient
  ) {
    const decimalAmount = new Decimal(amount.toString());

    const execute = async (client: Prisma.TransactionClient) => {
      const users = await client.$queryRaw<any[]>`
        SELECT balance, "availableBalance" FROM "User" WHERE id = ${userId} FOR UPDATE
      `;
      if (users.length === 0) throw new Error('Entity not found');

      const currentAvailable = new Decimal(users[0].availableBalance.toString());
      if (currentAvailable.lt(decimalAmount)) throw new Error('Insufficient liquidity');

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
        },
      });

      if (audit?.adminId) {
        await AuditService.log({
          userId: audit.adminId,
          targetId: userId,
          action: `FINANCIAL_${type}`,
          ip: audit.ip,
          previousValue: { balance: users[0].balance.toString(), available: users[0].availableBalance.toString() },
          newValue: { balance: updatedUser.balance.toString(), available: updatedUser.availableBalance.toString() },
          reason: audit.reason,
          metadata: { referenceId, amount: decimalAmount.toString() }
        });
      }

      return ledgerEntry;
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }

  /**
   * Recalculates and synchronizes balances from ledger.
   * Authoritative source of truth is always the BalanceLedger.
   */
  static async syncBalance(userId: string, tx?: Prisma.TransactionClient) {
    const execute = async (client: Prisma.TransactionClient) => {
        const aggregate = await client.balanceLedger.aggregate({
            where: { userId },
            _sum: { amount: true },
        });
        const derivedBalance = aggregate._sum.amount || new Decimal(0);

        return await client.user.update({
            where: { id: userId },
            data: { balance: derivedBalance },
        });
    };

    return tx ? await execute(tx) : await prisma.$transaction(async (newTx) => await execute(newTx));
  }
}
