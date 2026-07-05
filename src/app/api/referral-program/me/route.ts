// src/app/api/referral-program/me/route.ts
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

    // In a real application, you would also fetch performance and progress data.
    // For this example, we'll return the basic referral data.
    return NextResponse.json(referral);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'An error occurred while fetching referral data' }, { status: 500 });
  }
}
