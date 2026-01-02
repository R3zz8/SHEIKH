import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyJwtToken } from '@/lib/auth/jwt';

async function getUserIdFromToken(request: NextRequest): Promise<string | null> {
    const timestamp = new Date().toISOString();

    try {
        const sessionToken = request.cookies.get('session-token')?.value;
        const accessToken = request.cookies.get('access-token')?.value;
        const refreshToken = request.cookies.get('refresh-token')?.value;

        if (accessToken) {
            try {
                const user = await verifyJwtToken(accessToken);
                if (user?.id) return user.id;
            } catch (error) {
                console.warn(`[${timestamp}] Access token verification failed:`, error instanceof Error ? error.message : 'Unknown error');
            }
        }

        if (refreshToken) {
            try {
                const user = await verifyJwtToken(refreshToken);
                if (user?.id) return user.id;
            } catch (error) {
                console.warn(`[${timestamp}] Refresh token verification failed:`, error instanceof Error ? error.message : 'Unknown error');
            }
        }

        if (sessionToken) {
            try {
                const user = await verifyJwtToken(sessionToken);
                if (user?.id) return user.id;
            } catch (error) {
                console.warn(`[${timestamp}] Session token verification failed:`, error instanceof Error ? error.message : 'Unknown error');
            }
        }

        return null;
    } catch (error) {
        console.error(`[${timestamp}] Error in getUserIdFromToken:`, error instanceof Error ? error.message : 'Unknown error');
        return null;
    }
}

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
    const userWallet = await prisma.wallet.findUnique({
      where: { userId },
      select: { balance: true, profit: true },
    });

    if (!userWallet) {
      return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
    }

    const totalBalance = userWallet.balance + userWallet.profit;

    if (totalBalance < withdrawAmount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    const newBalance = userWallet.balance - withdrawAmount;

    await prisma.wallet.update({
      where: { userId },
      data: {
        balance: newBalance > 0 ? newBalance : 0,
        profit: newBalance > 0 ? userWallet.profit : totalBalance - withdrawAmount,
      },
    });

    return NextResponse.json({ message: 'Withdrawal successful' });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
