import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getNewDepositAddress } from '@/lib/crypto/wallet-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { amount } = await req.json();
  if (!amount || typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  }

  try {
    const userId = session.user.id;
    const address = await getNewDepositAddress(userId);

    const payment = await prisma.cryptoPayment.create({
      data: {
        userId: userId,
        walletAddressId: address.id,
        amountExpected: amount,
        currency: 'USDT_TRC20',
        network: 'TRON',
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      paymentId: payment.id,
      address: address.address,
      amount: amount,
      currency: 'USDT_TRC20',
      network: 'TRON',
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
