import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { BalanceService } from '@/lib/services/balance-service';

/**
 * Admin: Approve withdrawal with TXID
 */
export const POST = withPermission('withdrawals:approve')(async (req: NextRequest, admin, { params }: { params: { id: string } }) => {
    try {
        const adminId = admin.id;
        const { txId, notes } = await req.json();
        if (!txId) return NextResponse.json({ error: 'TXID is required for approval' }, { status: 400 });

        const { id } = await params;

        const result = await prisma.$transaction(async (tx) => {
            // Lock withdrawal record
            const withdrawal = await tx.withdrawal.findUnique({
                where: { id }
            });

            if (!withdrawal || withdrawal.status !== 'PENDING') {
                throw new Error('Invalid withdrawal or already processed');
            }

            // 1. Finalize withdrawal in ledger (decreases lockedBalance and total balance)
            await BalanceService.finalizeWithdrawal(
                withdrawal.userId,
                withdrawal.amount,
                `wd_comp_${withdrawal.id}`,
                `Withdrawal completed: ${withdrawal.amount} ${withdrawal.currency}. TXID: ${txId}`,
                tx
            );

            // 2. Update withdrawal status
            const updated = await tx.withdrawal.update({
                where: { id },
                data: {
                    status: 'COMPLETED',
                    txId,
                    adminNotes: notes,
                    updatedAt: new Date()
                }
            });

            // 3. Audit log
            await tx.withdrawalAuditLog.create({
                data: {
                    withdrawalId: id,
                    adminId,
                    action: 'APPROVE',
                    previousStatus: 'PENDING',
                    newStatus: 'COMPLETED',
                    notes: `Approved with TXID: ${txId}. ${notes || ''}`
                }
            });

            return updated;
        }, {
            isolationLevel: 'Serializable'
        });

        return NextResponse.json({ success: true, withdrawal: result });
    } catch (error: any) {
        console.error('[SECURITY] Admin approval failed:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
});
