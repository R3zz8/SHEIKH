/**
 * Migration script to convert all user balances from EUR to USD.
 * This script assumes that all existing balances are in EUR, the previous base currency.
 */

import { prisma } from '../src/lib/prisma';

// Fixed exchange rate for the migration: 1 EUR = 1.08 USD
const EUR_TO_USD_RATE = 1.08;

async function migrateBalances() {
  console.log('Starting balance migration from EUR to USD...');

  try {
    const wallets = await prisma.wallet.findMany();
    let updatedCount = 0;

    for (const wallet of wallets) {
      const eurBalance = wallet.balance;
      const eurProfit = wallet.profit;

      // Convert EUR balances to USD
      const usdBalance = eurBalance * EUR_TO_USD_RATE;
      const usdProfit = eurProfit * EUR_TO_USD_RATE;

      await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: usdBalance,
          profit: usdProfit,
        },
      });

      updatedCount++;
      console.log(`Updated wallet ${wallet.id}: ${eurBalance} EUR -> ${usdBalance} USD`);
    }

    console.log(`\nMigration complete!`);
    console.log(`Total wallets checked: ${wallets.length}`);
    console.log(`Wallets updated: ${updatedCount}`);

  } catch (error) {
    console.error('An error occurred during balance migration:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

migrateBalances();
