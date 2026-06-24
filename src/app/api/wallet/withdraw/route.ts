import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { BalanceService } from '@/lib/services/balance-service';
import { AdminNotificationService } from '@/lib/admin/notification-service';
import { nanoid } from 'nanoid';

/**
 * LEGACY WITHDRAWAL ROUTE
 * Refactored to use authoritative BalanceService and Ledger.
 * New production withdrawal flow should use /api/user/withdrawals
 */
export async function POST(request: NextRequest) {
  const userId = await getUserIdFromToken(request);

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { withdrawAmount } = await request.json();

  if (!withdrawAmount || Number(withdrawAmount) <= 0) {
    return NextResponse.json({ error: 'Invalid withdrawal amount' }, { status: 400 });
  }

  try {
    const withdrawalId = `legacy_wd_${nanoid()}`;

    // Authoritative debit using row-level locking and ledger entry
    await BalanceService.debit(
      userId,
      withdrawAmount,
      'WITHDRAWAL',
      withdrawalId,
      `User withdrawal (Legacy): ${withdrawAmount} USDT`
    );

    // Notify Admin
    await AdminNotificationService.send({
      type: 'WITHDRAWAL_REQUEST',
      title: 'Legacy Withdrawal Triggered',
      message: `Entity ${userId} requested $${withdrawAmount} via legacy protocol`,
      severity: Number(withdrawAmount) > 500 ? 'WARNING' : 'INFO',
      metadata: { userId, withdrawalId, withdrawAmount }
    });

    // Sync legacy wallet for backward compatibility
    try {
      const userWallet = await prisma.wallet.findUnique({ where: { userId } });
      if (userWallet) {
        const totalWallet = userWallet.balance + userWallet.profit;
        const newTotal = Math.max(0, totalWallet - Number(withdrawAmount));
        await prisma.wallet.update({
          where: { userId },
          data: {
            balance: newTotal,
            profit: 0
          }
        });
      }
    } catch (syncError) {
      console.warn('[COMPATIBILITY] Failed to sync legacy wallet during withdrawal:', syncError);
    }

    return NextResponse.json({ success: true, message: 'Withdrawal successful' });
  } catch (error: any) {
    console.error('Legacy withdrawal error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
