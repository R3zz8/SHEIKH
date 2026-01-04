import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { TicketStatus } from '@prisma/client';

export async function PUT(req: NextRequest, { params }: { params: { ticketId: string } }) {
  try {
    const adminId = await getUserIdFromToken(req);
    if (!adminId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({ where: { id: adminId } });
    if (!admin || admin.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { status } = await req.json();
    if (!status || !Object.values(TicketStatus).includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const { ticketId } = params;

    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { status },
    });

    return NextResponse.json(updatedTicket, { status: 200 });
  } catch (error) {
    console.error('Update ticket status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
