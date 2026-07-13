
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { nanoid } from 'nanoid';
import { getServerSession } from '@/lib/auth';
import { NextRequest } from 'next/server';

const registerSchema = z.object({});

export async function POST(req: NextRequest) {
  try {
    const user = await getServerSession(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existingReferralProgram = await prisma.referralProgram.findUnique({
      where: { userId: user.id },
    });

    if (existingReferralProgram) {
      return NextResponse.json({ error: 'User is already an referral' }, { status: 400 });
    }

    const referralCode = nanoid(10);

    const referral = await prisma.referralProgram.create({
      data: {
        userId: user.id,
        referralCode,
      },
    });

    return NextResponse.json(referral);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Referral Program registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
