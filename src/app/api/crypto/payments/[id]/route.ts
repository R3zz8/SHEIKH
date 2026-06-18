import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // 1. Try to find NOWPayments session
        const session = await prisma.cryptoPaymentSession.findUnique({
            where: { id }
        });

        if (session) {
            if (session.userId !== userId) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            }

            return NextResponse.json({
                success: true,
                payment: {
                    id: session.id,
                    status: session.status,
                    amountExpected: Number(session.amount),
                    amountReceived: 0,
                    currency: session.currency,
                    network: session.network,
                    confirmations: session.status === 'confirming' ? 1 : (['finished', 'confirmed', 'COMPLETED'].includes(session.status) ? 2 : 0),
                    address: session.address || null
                }
            });
        }

        // 2. Fallback to legacy CryptoPayment
        const payment = await prisma.cryptoPayment.findUnique({
            where: { id },
            include: {
                walletAddress: true
            }
        });

        if (!payment || payment.userId !== userId) {
            return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            payment: {
                id: payment.id,
                status: payment.status,
                amountExpected: Number(payment.amountExpected),
                amountReceived: payment.amountReceived ? Number(payment.amountReceived) : 0,
                currency: payment.currency,
                network: payment.network,
                confirmations: payment.confirmations,
                txHash: payment.txHash,
                address: payment.walletAddress?.address || null
            }
        });
    } catch (error) {
        console.error('Error fetching payment status:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
