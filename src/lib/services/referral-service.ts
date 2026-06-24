import { prisma } from '@/lib/prisma';
import { BalanceService } from './balance-service';
import { Prisma } from '@prisma/client';

export class ReferralService {
    private static REFERRAL_REWARD_PERCENTAGE = 0.10; // 10% Immutable Rule

    /**
     * Processes referral reward when a referred user makes a deposit or performs an action.
     * In our system, referral earnings are 10% of the referred user's activity.
     */
    static async processReferralReward(userId: string, sourceAmount: Prisma.Decimal | number, referenceId: string, tx?: Prisma.TransactionClient) {
        const user = await (tx || prisma).user.findUnique({
            where: { id: userId },
            select: { referredById: true }
        });

        if (!user?.referredById) return;

        const amount = new Prisma.Decimal(sourceAmount.toString()).mul(this.REFERRAL_REWARD_PERCENTAGE);

        if (amount.lte(0)) return;

        return await BalanceService.credit(
            user.referredById,
            amount,
            'REFERRAL_REWARD',
            referenceId,
            `Referral commission from user ${userId}`,
            undefined,
            tx
        );
    }

    /**
     * Gets total referral earnings for a user.
     */
    static async getReferralEarnings(userId: string) {
        const result = await prisma.balanceLedger.aggregate({
            where: {
                userId,
                type: 'REFERRAL_REWARD'
            },
            _sum: {
                amount: true
            }
        });

        return result._sum.amount || new Prisma.Decimal(0);
    }
}
