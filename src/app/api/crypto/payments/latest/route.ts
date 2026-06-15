import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const latestPayment = await prisma.cryptoPayment.findFirst({
            where: {
                userId,
                OR: [
                    { status: { in: ['PENDING', 'DETECTED'] } },
                    {
                        status: { in: ['CONFIRMED', 'FAILED', 'UNDERPAID'] },
                        createdAt: { gte: oneHourAgo }
                    }
                ]
            },
            include: {
                walletAddress: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        if (!latestPayment) {
            return NextResponse.json({ success: true, payment: null });
        }

        return NextResponse.json({
            success: true,
            payment: {
                id: latestPayment.id,
                address: latestPayment.walletAddress?.address || null,
                amountExpected: Number(latestPayment.amountExpected),
                amountReceived: latestPayment.amountReceived ? Number(latestPayment.amountReceived) : 0,
                currency: latestPayment.currency,
                network: latestPayment.network,
                status: latestPayment.status,
                confirmations: latestPayment.confirmations || 0,
            }
        });
    } catch (error) {
        console.error('Error fetching latest payment:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
