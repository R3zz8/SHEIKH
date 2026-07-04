import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/utils/prisma';

const convertSchema = z.object({
  orderId: z.string(),
  orderTotal: z.number().positive(),
  referralCode: z.string()
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, orderTotal, referralCode } = convertSchema.parse(body);

    const referralProg = await prisma.referralProgram.findUnique({
      where: { referralCode },
    });

    if (!referralProg) {
      return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 });
    }

    // 1. Create a referral conversion record
    const refRecord = await prisma.referral.create({
        data: {
            referralId: referralProg.id,
            isConverted: true,
            orderId: orderId,
        }
    })

    // 2. Calculate and distribute commission
    const commissionRate = 0.1; // 10% commission
    const commission = orderTotal * commissionRate;

    await prisma.referralProgram.update({
      where: { id: referralProg.id },
      data: {
        totalSales: { increment: 1 },
        commissionEarned: { increment: commission },
      },
    });

    // 3. Update the user's referralEarnings field
    await prisma.user.update({
        where: { id: referralProg.userId },
        data: {
            referralEarnings: { increment: commission }
        }
    })

    // 4. Update daily stats
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    await prisma.referralDailyStat.upsert({
      where: {
        referralId_date: {
          referralId: referralProg.id,
          date: today,
        },
      },
      update: {
        sales: { increment: 1 },
        commissionEarned: { increment: commission },
      },
      create: {
        referralId: referralProg.id,
        date: today,
        clicks: 0,
        sales: 1,
        commissionEarned: commission,
      },
    });

    return NextResponse.json({ success: true, commission });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Conversion tracking error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
