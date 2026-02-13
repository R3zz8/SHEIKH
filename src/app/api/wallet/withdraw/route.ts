import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyJwtToken, getUserIdFromToken } from '@/lib/auth/jwt';
import { BalanceService } from '@/lib/services/balance-service';
import { nanoid } from 'nanoid';


export async function POST(request: NextRequest) {
  const userId = await getUserIdFromToken(request);

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { withdrawAmount } = await request.json();

  if (!withdrawAmount) {
    return NextResponse.json({ error: 'withdrawAmount is required' }, { status: 400 });
  }

  try {
    const withdrawalId = `wd_${nanoid()}`;

    await BalanceService.debit(
      userId,
      withdrawAmount,
      'WITHDRAWAL',
      withdrawalId,
      `User withdrawal: ${withdrawAmount} USDT`
    );

    // Keep legacy wallet in sync for now (optional but helps backward compatibility)
    try {
      const userWallet = await prisma.wallet.findUnique({ where: { userId } });
      if (userWallet) {
        const totalWallet = userWallet.balance + userWallet.profit;
        const newTotal = Math.max(0, totalWallet - withdrawAmount);
        await prisma.wallet.update({
          where: { userId },
          data: {
            balance: newTotal,
            profit: 0
          }
        });
      }
    } catch (syncError) {
      console.warn('Failed to sync legacy wallet during withdrawal:', syncError);
    }

    return NextResponse.json({ message: 'Withdrawal successful' });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
