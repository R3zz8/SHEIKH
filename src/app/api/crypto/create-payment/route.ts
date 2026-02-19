import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { WalletService } from '@/lib/services/wallet-service';
import { createPaymentSchema } from '@/lib/validations/crypto';
import { ZodError } from 'zod';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Rate limiting: 5 requests per 10 minutes per user
        const ip = req.headers.get('x-forwarded-for') || 'unknown';
        const rl = await rateLimit({
            identifier: userId || ip,
            limit: 5,
            windowMs: 10 * 60 * 1000,
            action: 'CREATE_PAYMENT'
        });

        if (!rl.success) {
            return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
        }

        const body = await req.json();
        const validatedData = createPaymentSchema.parse(body);

        const { amount, currency, network } = validatedData;

        // Get or create wallet address for user
        const walletAddress = await WalletService.getOrCreateAddress(userId, network);

        // Create crypto payment record
        const payment = await prisma.cryptoPayment.create({
            data: {
                userId,
                walletAddressId: walletAddress.id,
                amountExpected: amount,
                currency,
                network,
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
        if (error instanceof ZodError) {
            return NextResponse.json({
                error: 'Validation failed',
                details: error.errors.map(e => ({ path: e.path, message: e.message }))
            }, { status: 400 });
        }
        console.error('Error creating payment:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
