import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { Prisma } from '@prisma/client';

export const GET = withPermission('users:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || ''; // active, locked
    const minBalance = parseFloat(searchParams.get('minBalance') || '0');

    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
        AND: [
            search ? {
                OR: [
                    { email: { contains: search, mode: 'insensitive' } },
                    { username: { contains: search, mode: 'insensitive' } },
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                    { id: search }
                ]
            } : {},
            role ? { role: role as any } : {},
            status === 'locked' ? { disabled: true } : (status === 'active' ? { disabled: false } : {}),
            minBalance > 0 ? { balance: { gte: minBalance } } : {}
        ]
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          role: true,
          balance: true,
          availableBalance: true,
          createdAt: true,
          disabled: true,
          lastLoginAt: true
        }
      }),
      prisma.user.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Advanced Search Error:', error);
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 });
  }
});
