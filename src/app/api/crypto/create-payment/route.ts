import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { WalletService } from '@/lib/services/wallet-service';

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { amount, currency, network } = await req.json();

        if (!amount || isNaN(Number(amount)) || Number(amount) < 10) {
            return NextResponse.json({ error: 'Minimum deposit is 10 USDT' }, { status: 400 });
        }

        // Standardize currency and network
        const selectedCurrency = currency || 'USDT_TRC20';
        const selectedNetwork = network || 'TRON';

        // Get or create wallet address for user
        const walletAddress = await WalletService.getOrCreateAddress(userId, selectedNetwork);

        // Create crypto payment record
        const payment = await prisma.cryptoPayment.create({
            data: {
                userId,
                walletAddressId: walletAddress.id,
                amountExpected: Number(amount),
                currency: selectedCurrency as any,
                network: selectedNetwork as any,
                status: 'PENDING',
            }
        });

        return NextResponse.json({
            success: true,
            paymentId: payment.id,
            address: walletAddress.address,
            amount: Number(payment.amountExpected),
            currency: payment.currency,
            network: payment.network,
            status: payment.status
        });
    } catch (error: any) {
        console.error('Error creating payment:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
