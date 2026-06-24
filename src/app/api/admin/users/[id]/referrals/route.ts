import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('users:read')(async (req: NextRequest, user: any, { params }: { params: { id: string } }) => {
  try {
    const { id } = params;

    const referrals = await prisma.user.findMany({
      where: { referredById: id },
      select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
          balance: true
      }
    });

    return NextResponse.json({ success: true, referrals });
  } catch (error) {
    return NextResponse.json({ error: 'Referral fetch failed' }, { status: 500 });
  }
});
