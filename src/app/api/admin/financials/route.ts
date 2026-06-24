import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { BalanceService } from '@/lib/services/balance-service';
import { getUserFromRequest } from '@/lib/auth/utils';

export const GET = withPermission('financials:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 50;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.balanceLedger.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, username: true } } },
        skip,
        take: limit
      }),
      prisma.balanceLedger.count()
    ]);

    return NextResponse.json({
      success: true,
      items,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});

export const POST = withPermission('financials:write')(async (req: NextRequest) => {
  try {
    const { userId, amount, type, reason } = await req.json();
    const admin = await getUserFromRequest(req);

    if (amount > 0) {
        await BalanceService.credit(userId, amount, 'ADMIN_ADJUSTMENT', `admin_${admin!.id}`, reason);
    } else {
        await BalanceService.debit(userId, Math.abs(amount), 'ADMIN_ADJUSTMENT', `admin_${admin!.id}`, reason);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
});
