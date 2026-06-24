import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('users:read')(async (req: NextRequest, user: any, { params }: { params: { id: string } }) => {
  try {
    const { id } = params;

    const [ledger, withdrawals, sessions, audit] = await Promise.all([
      prisma.balanceLedger.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' } }),
      prisma.withdrawal.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' } }),
      prisma.session.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' } }),
      prisma.auditLog.findMany({ where: { targetId: id }, orderBy: { createdAt: 'desc' } })
    ]);

    let csv = 'Type,Amount,Description,Date,Status\n';

    ledger.forEach(entry => {
      csv += `LEDGER,${entry.amount},"${entry.description}",${entry.createdAt.toISOString()},COMPLETED\n`;
    });

    withdrawals.forEach(wd => {
      csv += `WITHDRAWAL,${wd.amount},"${wd.address}",${wd.createdAt.toISOString()},${wd.status}\n`;
    });

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=user-${id}-history.csv`
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
});
