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

export async function GET(request: NextRequest) {
  const userId = await getUserIdFromToken(request);

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userWallet = await prisma.wallet.findUnique({
      where: { userId },
      select: { balance: true, profit: true },
    });

    if (!userWallet) {
      // If the wallet doesn't exist, create one with default values
      const newWallet = await prisma.wallet.create({
        data: {
          userId: userId,
          balance: 0, // Default balance
          profit: 0, // Default profit
        },
      });
      return NextResponse.json({ totalBalance: newWallet.balance + newWallet.profit });
    }

    const totalBalance = userWallet.balance + userWallet.profit;
    return NextResponse.json({ totalBalance });
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
