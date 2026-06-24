import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('ops:read')(async () => {
  try {
    // 1. Multiple accounts from same IP
    const duplicateIps = await prisma.$queryRaw`
        SELECT ip, COUNT(id) as count, array_agg(email) as users
        FROM "User"
        WHERE ip IS NOT NULL
        GROUP BY ip
        HAVING COUNT(id) > 2
        LIMIT 10
    `;

    // 2. High frequency transactions
    const velocityAlerts = await prisma.balanceLedger.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: new Date(Date.now() - 3600000) } }, // Last hour
        _count: { id: true },
        having: { id: { _count: { gt: 10 } } }
    });

    return NextResponse.json({
      success: true,
      alerts: {
          duplicateIps,
          velocityAlerts,
          systemRisk: 'LOW'
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});
