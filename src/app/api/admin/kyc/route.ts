import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('kyc:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const skip = (page - 1) * limit;

    const where = status ? { status: status as any } : {};

    const [items, total] = await Promise.all([
      prisma.kYCSubmission.findMany({
        where,
        include: { user: { select: { email: true, username: true } } },
        orderBy: { submittedAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.kYCSubmission.count({ where })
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
    return NextResponse.json({ success: false, error: 'KYC Retrieval failed' }, { status: 500 });
  }
});
