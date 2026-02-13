import { prisma } from '../src/lib/prisma';
import { BalanceService } from '../src/lib/services/balance-service';
import { Prisma } from '@prisma/client';

const { Decimal } = Prisma;

async function main() {
  console.log('Starting balance synchronization...');

  const users = await prisma.user.findMany({
    include: {
      wallet: true,
      balanceLedger: true,
    },
  });

  for (const user of users) {
    console.log(`Processing user ${user.id} (${user.email})...`);

    // 1. Check if legacy Wallet balance exists and is not accounted for
    if (user.wallet) {
      const walletTotal = new Decimal(user.wallet.balance + user.wallet.profit);
      if (walletTotal.gt(0) && user.balance.toString() === '0' && user.balanceLedger.length === 0) {
        console.log(`  Syncing legacy wallet balance: ${walletTotal}`);
        await BalanceService.credit(
          user.id,
          walletTotal,
          'DEPOSIT',
          `legacy_sync_${user.id}`,
          'Initial sync from legacy wallet balance'
        );
      }
    }

    // 2. Check if affiliateEarning exists and is not accounted for
    if (user.affiliateEarning > 0) {
       // Check if we already have COMMISSION entries in ledger
       const hasCommissions = user.balanceLedger.some(l => l.type === 'COMMISSION');
       if (!hasCommissions) {
         console.log(`  Syncing legacy affiliate earning: ${user.affiliateEarning}`);
         await BalanceService.credit(
           user.id,
           user.affiliateEarning,
           'COMMISSION',
           `legacy_aff_sync_${user.id}`,
           'Initial sync from legacy affiliate earning'
         );
       }
    }

    // 3. Final sync to ensure User.balance matches Ledger sum
    const finalBalance = await BalanceService.syncBalance(user.id);
    console.log(`  Final balance synced: ${finalBalance}`);
  }

  console.log('Balance synchronization finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
