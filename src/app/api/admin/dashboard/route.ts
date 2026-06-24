import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('system:health')(async () => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      assets,
      withdrawals,
      deposits,
      rewards,
      users,
      pendingWd,
      pendingDep
    ] = await Promise.all([
      prisma.user.aggregate({ _sum: { balance: true, availableBalance: true } }),
      prisma.balanceLedger.aggregate({
          where: { type: 'WITHDRAW_COMPLETED' },
          _sum: { amount: true }
      }),
      prisma.balanceLedger.aggregate({
          where: { type: 'DEPOSIT_CONFIRMED' },
          _sum: { amount: true }
      }),
      prisma.balanceLedger.aggregate({
          where: { type: { in: ['COMMISSION', 'AFFILIATE_COMMISSION'] } },
          _sum: { amount: true }
      }),
      prisma.user.count(),
      prisma.withdrawal.count({ where: { status: 'PENDING' } }),
      prisma.cryptoPayment.count({ where: { status: 'PENDING' } })
    ]);

    // Simplified revenue (deposits today)
    const dailyRevenue = await prisma.balanceLedger.aggregate({
        where: {
            type: 'DEPOSIT_CONFIRMED',
            createdAt: { gte: today }
        },
        _sum: { amount: true }
    });

    return NextResponse.json({
      success: true,
      stats: {
          totalAssets: assets._sum.balance || 0,
          liquidAssets: assets._sum.availableBalance || 0,
          totalWithdrawals: Math.abs(Number(withdrawals._sum.amount || 0)),
          totalDeposits: deposits._sum.amount || 0,
          totalRewards: rewards._sum.amount || 0,
          totalUsers: users,
          pendingWithdrawals: pendingWd,
          pendingDeposits: pendingDep,
          dailyRevenue: dailyRevenue._sum.amount || 0
      }
    });
  } catch (error) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json({ success: false, error: 'Aggregation failed' }, { status: 500 });
  }
});
