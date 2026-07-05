// src/app/api/referral-program/transactions/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/utils/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const referral = await prisma.referralProgram.findUnique({
      where: { userId: session.user.id },
    });

    if (!referral) {
      return NextResponse.json({ message: 'Referral Program not found' }, { status: 404 });
    }

    const transactions = await prisma.referralTransaction.findMany({
      where: { referralId: referral.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'An error occurred while fetching transactions' }, { status: 500 });
  }
}
