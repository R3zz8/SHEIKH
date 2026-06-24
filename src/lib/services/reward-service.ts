import { prisma } from '@/lib/prisma';
import { BalanceService } from './balance-service';
import { Prisma } from '@prisma/client';

export class RewardService {
    /**
     * Awards a promotional bonus to a user.
     */
    static async awardBonus(userId: string, amount: Prisma.Decimal | number, description: string, adminId?: string, tx?: Prisma.TransactionClient) {
        const referenceId = `reward_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

        return await BalanceService.credit(
            userId,
            amount,
            'REWARD_BONUS',
            referenceId,
            description,
            adminId ? { adminId, reason: description } : undefined,
            tx
        );
    }

    /**
     * Gets total reward balance for a user.
     */
    static async getRewardBalance(userId: string) {
        const result = await prisma.balanceLedger.aggregate({
            where: {
                userId,
                type: 'REWARD_BONUS'
            },
            _sum: {
                amount: true
            }
        });

        return result._sum.amount || new Prisma.Decimal(0);
    }

    /**
     * Creates a new reward record in the Reward table (gamification).
     */
    static async createRewardRecord(userId: string, type: string, title: string, description: string, value?: number) {
        return await prisma.reward.create({
            data: {
                userId,
                type,
                title,
                description,
                value
            }
        });
    }
}
