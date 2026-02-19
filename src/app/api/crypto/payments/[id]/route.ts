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

        const paymentId = params.id;
        const payment = await prisma.cryptoPayment.findUnique({
            where: { id: paymentId },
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
                address: payment.walletAddress.address
            }
        });
    } catch (error) {
        console.error('Error fetching payment status:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
