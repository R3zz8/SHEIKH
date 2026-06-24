import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('reports:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '7D'; // 24H, 7D, 30D, ALL

    let gteDate = new Date();
    if (period === '24H') gteDate.setDate(gteDate.getDate() - 1);
    else if (period === '7D') gteDate.setDate(gteDate.getDate() - 7);
    else if (period === '30D') gteDate.setDate(gteDate.getDate() - 30);
    else gteDate = new Date(0);

    const [deposits, withdrawals, commissions, users] = await Promise.all([
      prisma.balanceLedger.aggregate({
        where: { type: 'DEPOSIT_CONFIRMED', createdAt: { gte: gteDate } },
        _sum: { amount: true },
        _count: true
      }),
      prisma.balanceLedger.aggregate({
        where: { type: 'WITHDRAW_COMPLETED', createdAt: { gte: gteDate } },
        _sum: { amount: true },
        _count: true
      }),
      prisma.balanceLedger.aggregate({
        where: { type: { in: ['COMMISSION', 'AFFILIATE_COMMISSION'] }, createdAt: { gte: gteDate } },
        _sum: { amount: true },
        _count: true
      }),
      prisma.user.count({ where: { createdAt: { gte: gteDate } } })
    ]);

    return NextResponse.json({
      success: true,
      summary: {
          deposits: { total: deposits._sum.amount || 0, count: deposits._count },
          withdrawals: { total: Math.abs(Number(withdrawals._sum.amount || 0)), count: withdrawals._count },
          commissions: { total: commissions._sum.amount || 0, count: commissions._count },
          newUsers: users,
          netFlow: Number(deposits._sum.amount || 0) - Math.abs(Number(withdrawals._sum.amount || 0))
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});
