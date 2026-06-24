import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { getUserFromRequest } from '@/lib/auth/utils';
import { AuditLogger } from '@/lib/audit';

export const GET = withPermission('settings:read')(async () => {
  try {
    const settings = await prisma.systemSetting.findMany();
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
});

export const POST = withPermission('settings:write')(async (req: NextRequest) => {
  try {
    const { key, value, reason } = await req.json();
    const user = await getUserFromRequest(req);

    if (!key || value === undefined) {
      return NextResponse.json({ success: false, error: 'Missing key or value' }, { status: 400 });
    }

    // IMMUTABILITY PROTECTOR: Referral Reward is hardcoded in business logic
    if (key === 'referral_reward_percentage') {
        return NextResponse.json({
            success: false,
            error: 'Referral reward is immutable core logic (10%) and cannot be modified via API.'
        }, { status: 403 });
    }

    const previousSetting = await prisma.systemSetting.findUnique({ where: { key } });

    const setting = await prisma.systemSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) }
    });

    await AuditLogger.log({
      userId: user!.id,
      action: 'SETTING_UPDATE',
      targetId: key,
      targetType: 'SYSTEM_SETTING',
      previousValue: previousSetting?.value,
      newValue: String(value),
      reason: reason || 'System configuration adjustment',
      ip: req.headers.get('x-forwarded-for') || 'unknown',
      userAgent: req.headers.get('user-agent') || 'unknown'
    });

    return NextResponse.json({ success: true, setting });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
  }
});
