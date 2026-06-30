import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';

export async function POST(req: NextRequest, { params }: { params: { ticketId: string } }) {
  try {
    const adminId = await getUserIdFromToken(req);
    if (!adminId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({ where: { id: adminId } });
    if (!admin || admin.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { content } = await req.json();
    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const { ticketId } = params;

    const response = await prisma.ticketResponse.create({
      data: {
        content,
        ticketId,
        userId: adminId,
      },
    });

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Ticket response error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
