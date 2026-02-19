import { prisma } from '../src/lib/prisma';
import { Prisma } from '@prisma/client';

async function runAudit() {
  console.log('--- Crypto Payment Safety Audit ---');

  const confirmedPayments = await prisma.cryptoPayment.findMany({
    where: { status: 'CONFIRMED' },
    include: { user: true }
  });

  console.log(`Found ${confirmedPayments.length} confirmed payments.`);

  let discrepancies = 0;

  for (const payment of confirmedPayments) {
    const ledgerEntry = await prisma.balanceLedger.findFirst({
      where: {
        userId: payment.userId,
        referenceId: payment.id,
        type: 'DEPOSIT'
      }
    });

    if (!ledgerEntry) {
      console.error(`[CRITICAL] Payment ${payment.id} is CONFIRMED but has no Ledger entry!`);
      discrepancies++;
      continue;
    }

    const paymentAmount = new Prisma.Decimal(payment.amountReceived || 0);
    const ledgerAmount = new Prisma.Decimal(ledgerEntry.amount);

    if (!paymentAmount.equals(ledgerAmount)) {
      console.error(`[CRITICAL] Amount mismatch for Payment ${payment.id}: Payment has ${paymentAmount}, Ledger has ${ledgerAmount}`);
      discrepancies++;
    }
  }

  console.log('--- Audit Finished ---');
  if (discrepancies === 0) {
    console.log('✅ No financial discrepancies found.');
  } else {
    console.log(`❌ Found ${discrepancies} discrepancies.`);
  }
}

runAudit()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
