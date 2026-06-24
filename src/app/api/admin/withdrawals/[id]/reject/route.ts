import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { BalanceService } from '@/lib/services/balance-service';

/**
 * Admin: Reject withdrawal
 */
export const POST = withPermission('withdrawals:reject')(async (req: NextRequest, admin, { params }: { params: { id: string } }) => {
    try {
        const adminId = admin.id;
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
});
