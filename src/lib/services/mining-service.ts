import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const { Decimal } = Prisma;

export class MiningService {
  /**
   * Activate a new mining contract for a user
   */
  static async activateContract(userId: string, planName: string, amount: number | string | Prisma.Decimal, durationDays: number, rewardRate: number) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + durationDays);

    return await prisma.miningContract.create({
      data: {
        userId,
        planName,
        amount: new Decimal(amount.toString()),
        rewardRate: new Decimal(rewardRate.toString()),
        durationDays,
        startDate,
        endDate,
      },
    });
  }

  /**
   * Calculate and distribute rewards for all active contracts
   * This should be called by a cron job or background worker
   */
  static async processRewards() {
    const activeContracts = await prisma.miningContract.findMany({
      where: {
        status: 'ACTIVE',
        lastRewardAt: {
          lt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last rewarded > 24h ago
        },
      },
    });

    for (const contract of activeContracts) {
      // Calculate daily reward: (Monthly Rate / 30) * amount
      const dailyRate = new Decimal(contract.rewardRate.toString()).div(new Decimal(30));
      const rewardAmount = new Decimal(contract.amount.toString()).mul(dailyRate);

      await prisma.$transaction([
        // Update contract stats
        prisma.miningContract.update({
          where: { id: contract.id },
          data: {
            lastRewardAt: new Date(),
            totalRewards: { increment: rewardAmount },
          },
        }),
        // Add to user balance
        prisma.user.update({
          where: { id: contract.userId },
          data: {
            balance: { increment: rewardAmount },
            availableBalance: { increment: rewardAmount },
          },
        }),
        // Log to ledger
        prisma.balanceLedger.create({
          data: {
            userId: contract.userId,
            amount: rewardAmount,
            type: 'MINING_REWARD',
            referenceId: contract.id,
            description: `Daily mining reward for ${contract.planName}`,
          },
        }),
      ]);
    }
  }

  /**
   * Get mining statistics for a user
   */
  static async getUserStats(userId: string) {
    const contracts = await prisma.miningContract.findMany({
      where: { userId },
    });

    const activeContracts = contracts.filter(c => c.status === 'ACTIVE');
    const totalMined = contracts.reduce((acc, c) => acc.plus(new Decimal(c.totalRewards.toString())), new Decimal(0));
    const activeMining = activeContracts.reduce((acc, c) => acc.plus(new Decimal(c.amount.toString())), new Decimal(0));

    return {
      activeContractsCount: activeContracts.length,
      totalMined,
      activeMining,
      contracts,
    };
  }
}
