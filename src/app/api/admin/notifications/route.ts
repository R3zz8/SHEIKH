import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';

export const GET = withPermission('notifications:read')(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get('unread') === 'true';

    const notifications = await prisma.adminNotification.findMany({
      where: unreadOnly ? { isRead: false } : {},
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({ success: true, notifications });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Retrieval failed' }, { status: 500 });
  }
});

export const POST = withPermission('notifications:write')(async (req: NextRequest) => {
  try {
    const { id, action } = await req.json();

    if (action === 'MARK_READ') {
      await prisma.adminNotification.update({
        where: { id },
        data: { isRead: true }
      });
    } else if (action === 'MARK_ALL_READ') {
      await prisma.adminNotification.updateMany({
        where: { isRead: false },
        data: { isRead: true }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Operation failed' }, { status: 500 });
  }
});
