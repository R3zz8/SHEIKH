import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { BalanceService } from '@/lib/services/balance-service';

/**
 * Admin: Reject withdrawal
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const adminId = await getUserIdFromToken(req);
        if (!adminId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const admin = await prisma.user.findUnique({ where: { id: adminId } });
        if (admin?.role !== 'ADMIN' && admin?.role !== 'SUPERADMIN') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { reason } = await req.json();
        const { id } = await params;

        const result = await prisma.$transaction(async (tx) => {
            // Lock withdrawal record
            const withdrawal = await tx.withdrawal.findUnique({
                where: { id }
            });

            if (!withdrawal || withdrawal.status !== 'PENDING') {
                throw new Error('Invalid withdrawal or already processed');
            }

            // 1. Unlock funds (restores availableBalance, decreases lockedBalance)
            await BalanceService.unlockFunds(
                withdrawal.userId,
                withdrawal.amount,
                `wd_rej_${withdrawal.id}`,
                `Withdrawal rejected: ${reason || 'No reason provided'}`,
                tx
            );

            // 2. Update withdrawal status
            const updated = await tx.withdrawal.update({
                where: { id },
                data: {
                    status: 'REJECTED',
                    adminNotes: reason,
                    updatedAt: new Date()
                }
            });

            // 3. Audit log
            await tx.withdrawalAuditLog.create({
                data: {
                    withdrawalId: id,
                    adminId,
                    action: 'REJECT',
                    previousStatus: 'PENDING',
                    newStatus: 'REJECTED',
                    notes: reason
                }
            });

            return updated;
        }, {
            isolationLevel: 'Serializable'
        });

        return NextResponse.json({ success: true, withdrawal: result });
    } catch (error: any) {
        console.error('[SECURITY] Admin rejection failed:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
