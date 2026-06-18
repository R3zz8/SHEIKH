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

        // 1. Check for latest NOWPayments session
        const latestSession = await prisma.cryptoPaymentSession.findFirst({
            where: {
                userId,
                OR: [
                    { status: { in: ['PENDING', 'waiting', 'confirming', 'confirmed', 'partially_paid'] } },
                    {
                        status: { in: ['finished', 'failed', 'expired', 'COMPLETED'] },
                        createdAt: { gte: oneHourAgo }
                    }
                ]
            },
            orderBy: { createdAt: 'desc' }
        });

        if (latestSession) {
            return NextResponse.json({
                success: true,
                payment: {
                    id: latestSession.id,
                    address: latestSession.address || null,
                    amountExpected: Number(latestSession.amount),
                    amountReceived: 0, // In NOWPayments flow, we rely on status updates
                    currency: latestSession.currency,
                    network: latestSession.network,
                    status: latestSession.status,
                    confirmations: 0,
                }
            });
        }

        // 2. Fallback to legacy CryptoPayment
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
