import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { BalanceService } from '@/lib/services/balance-service';
import { nanoid } from 'nanoid';

const depositSuccessSchema = z.object({
  amount: z.number().positive(),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserIdFromToken(req);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validationResult = depositSuccessSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid input data',
          errors: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const { amount } = validationResult.data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { referredById: true },
    });

    if (user?.referredById) {
      const commission = amount * 0.1;
      const commissionId = `comm_${nanoid()}`;

      await prisma.$transaction(async (tx) => {
        await tx.referralCommission.create({
          data: {
            referralId: user.referredById as string,
            referredUserId: userId,
            amount: commission,
          },
        });

        // Update legacy referralEarnings field
        await tx.user.update({
          where: { id: user.referredById as string },
          data: {
            referralEarnings: {
              increment: commission,
            },
          },
        });

        // Credit authoritative balance
        await BalanceService.credit(
          user.referredById as string,
          commission,
          'COMMISSION',
          commissionId,
          `Referral Program commission from user ${userId}`,
          undefined,
          tx
        );
      });
    }

    return NextResponse.json({ success: true, message: 'Commission processed successfully' });
  } catch (error) {
    console.error('Commission processing error:', error);
    return NextResponse.json(
      { success: false, message: 'Commission processing failed' },
      { status: 500 }
    );
  }
}
