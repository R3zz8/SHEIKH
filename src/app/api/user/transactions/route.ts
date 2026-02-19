import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const [ledgerEntries, cryptoPayments, user] = await Promise.all([
            prisma.balanceLedger.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.cryptoPayment.findMany({
                where: { userId },
                include: {
                    walletAddress: true
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.user.findUnique({
                where: { id: userId },
                select: { balance: true }
            })
        ]);

        return NextResponse.json({
            success: true,
            balance: user?.balance ? Number(user.balance) : 0,
            ledgerEntries: ledgerEntries.map(e => ({
                ...e,
                amount: Number(e.amount)
            })),
            cryptoPayments: cryptoPayments.map(p => ({
                ...p,
                amountExpected: Number(p.amountExpected),
                amountReceived: p.amountReceived ? Number(p.amountReceived) : null,
            }))
        });
    } catch (error) {
        console.error('Error fetching transactions:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
