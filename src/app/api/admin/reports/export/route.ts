import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { getUserFromRequest } from '@/lib/auth/utils';
import { AuditLogger } from '@/lib/audit';

export const GET = withPermission('reports:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // users, transactions, kyc
    const format = searchParams.get('format') || 'csv';
    const admin = await getUserFromRequest(req);

    let data: any[] = [];
    let filename = `report_${type}_${new Date().toISOString()}.${format}`;

    if (type === 'users') {
        data = await prisma.user.findMany({
            select: { id: true, email: true, username: true, role: true, createdAt: true, balance: true }
        });
    } else if (type === 'transactions') {
        data = await prisma.balanceLedger.findMany({
            take: 1000,
            orderBy: { createdAt: 'desc' }
        });
    }

    await AuditLogger.log({
      userId: admin!.id,
      action: 'REPORT_EXPORT',
      targetId: type || 'all',
      targetType: 'REPORT',
      newValue: format,
      reason: `Operational data export: ${type}`,
      ip: req.headers.get('x-forwarded-for') || 'unknown',
      userAgent: req.headers.get('user-agent') || 'unknown'
    });

    // Mock CSV generation
    if (format === 'csv') {
        const headers = Object.keys(data[0] || {}).join(',');
        const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
        const csv = `${headers}\n${rows}`;

        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="${filename}"`
            }
        });
    }

    return NextResponse.json({ success: true, count: data.length });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});
