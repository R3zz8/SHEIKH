import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { getUserFromRequest } from '@/lib/auth/utils';
import { AuditLogger } from '@/lib/audit';

export const GET = async () => {
  try {
    const flags = await prisma.featureFlag.findMany();
    return NextResponse.json({ success: true, flags });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
};

export const POST = withPermission('flags:write')(async (req: NextRequest) => {
  try {
    const { name, isEnabled, description } = await req.json();
    const admin = await getUserFromRequest(req);

    const previousFlag = await prisma.featureFlag.findUnique({ where: { name } });

    const flag = await prisma.featureFlag.upsert({
      where: { name },
      update: { isEnabled, description },
      create: { name, isEnabled, description }
    });

    await AuditLogger.log({
      userId: admin!.id,
      action: 'FLAG_TOGGLE',
      targetId: name,
      targetType: 'FEATURE_FLAG',
      previousValue: previousFlag?.isEnabled,
      newValue: isEnabled,
      reason: `Flag protocol update: ${name}`,
      ip: req.headers.get('x-forwarded-for') || 'unknown',
      userAgent: req.headers.get('user-agent') || 'unknown'
    });

    return NextResponse.json({ success: true, flag });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
});
