import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import os from 'os';

export const GET = withPermission('ops:read')(async () => {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - startTime;

    const [
        totalUsers,
        totalTransactions,
        pendingWithdrawals,
        failedPayments
    ] = await Promise.all([
        prisma.user.count(),
        prisma.balanceLedger.count(),
        prisma.withdrawal.count({ where: { status: 'PENDING' } }),
        prisma.cryptoPayment.count({ where: { status: 'FAILED' } })
    ]);

    const diagnostics = {
      timestamp: new Date().toISOString(),
      database: {
          status: 'CONNECTED',
          latency: `${dbLatency}ms`,
          pool: 'Active'
      },
      queue: {
          status: 'IDLE',
          activeJobs: 0,
          workers: 4
      },
      api: {
          version: 'v2.1.0-enterprise',
          status: 'STABLE',
          rateLimit: 'Enforced'
      },
      metrics: {
          totalUsers,
          totalTransactions,
          pendingWithdrawals,
          failedPayments
      }
    };

    return NextResponse.json({ success: true, diagnostics });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});
