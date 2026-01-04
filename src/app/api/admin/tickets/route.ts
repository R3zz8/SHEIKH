import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const adminId = await getUserIdFromToken(req);
    if (!adminId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({ where: { id: adminId } });
    if (!admin || admin.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const tickets = await prisma.ticket.findMany({
      include: {
        user: true,
        responses: true,
      },
    });

    return NextResponse.json(tickets, { status: 200 });
  } catch (error) {
    console.error('Get all tickets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
