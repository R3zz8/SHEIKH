import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('audit:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, username: true } } },
        skip,
        take: limit
      }),
      prisma.auditLog.count()
    ]);

    return NextResponse.json({
      success: true,
      logs,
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
