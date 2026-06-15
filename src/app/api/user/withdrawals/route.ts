import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { BalanceService } from '@/lib/services/balance-service';
import { z } from 'zod';

const withdrawalSchema = z.object({
    amount: z.number().min(10, "Minimum withdrawal is 10 USDT"),
    address: z.string().min(20, "Invalid wallet address"),
    network: z.string().default("TRC20"),
    currency: z.string().default("USDT"),
});

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const validatedData = withdrawalSchema.parse(body);

        const { amount, address, network, currency } = validatedData;

        // Atomic transaction for funds locking and request creation
        const withdrawal = await prisma.$transaction(async (tx) => {
            // 1. Validate against direct DB balance for security
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: { availableBalance: true }
            });

            if (!user || Number(user.availableBalance) < amount) {
                throw new Error('Insufficient available balance');
            }

            // 2. Lock funds (decreases availableBalance, increases lockedBalance)
            await BalanceService.lockFunds(
                userId,
                amount,
                `wd_req_${Date.now()}`,
                `Withdrawal request: ${amount} ${currency} (${network})`,
                tx
            );

            // 3. Create withdrawal record
            return await tx.withdrawal.create({
                data: {
                    userId,
                    amount,
                    address,
                    network,
                    currency,
                    status: 'PENDING',
                    ipAddress: req.headers.get('x-forwarded-for') || 'unknown'
                }
            });
        }, {
            isolationLevel: 'Serializable'
        });

        return NextResponse.json({
            success: true,
            withdrawalId: withdrawal.id,
            message: 'Withdrawal request submitted for review.'
        });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.errors[0]?.message || 'Validation failed' }, { status: 400 });
        }
        console.error('[SECURITY] Withdrawal request failed:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const withdrawals = await prisma.withdrawal.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        return NextResponse.json({ success: true, withdrawals });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
