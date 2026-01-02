import { Prisma } from '@prisma/client';
import { prisma } from '@/utils/prisma';
const TronWeb = require('tronweb');
const { Decimal } = Prisma;
const tronWeb = new TronWeb({
  fullHost: 'https://api.trongrid.io',
  headers: { 'TRON-PRO-API-KEY': process.env.TRONGRID_API_KEY },
});

const USDT_CONTRACT_ADDRESS = process.env.USDT_CONTRACT_ADDRESS || 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
const REQUIRED_CONFIRMATIONS = 20;

async function processPendingPayments() {
  const pendingPayments = await prisma.cryptoPayment.findMany({
    where: { status: 'PENDING', network: 'TRON' },
    include: { walletAddress: true },
  });

  if (pendingPayments.length === 0) return;

  for (const payment of pendingPayments) {
    const response = await tronWeb.getEventByTransactionID(payment.walletAddress.address, USDT_CONTRACT_ADDRESS, 'Transfer', {
      only_confirmed: true,
      limit: 50,
    });

    for (const event of response.data) {
      const { transaction: txHash, result: { to, value } } = event;
      if (tronWeb.address.fromHex(to) === payment.walletAddress.address) {
        const amountReceived = new Decimal(value).div(new Decimal(10).pow(6));
        await prisma.cryptoPayment.update({
          where: { id: payment.id },
          data: {
            txHash,
            amountReceived: amountReceived.toString(),
            status: 'CONFIRMING',
          },
        });
        break;
      }
    }
  }
}

async function processConfirmingPayments() {
  const confirmingPayments = await prisma.cryptoPayment.findMany({
    where: { status: 'CONFIRMING' },
  });

  if (confirmingPayments.length === 0) return;

  for (const payment of confirmingPayments) {
    if (!payment.txHash) continue;

    const tx = await tronWeb.trx.getTransactionInfo(payment.txHash);
    if (tx && tx.blockNumber) {
      const currentBlock = await tronWeb.trx.getCurrentBlock();
      const confirmations = currentBlock.block_header.raw_data.number - tx.blockNumber;

      if (confirmations >= REQUIRED_CONFIRMATIONS) {
        if (payment.amountReceived && new Decimal(payment.amountReceived).gte(payment.amountExpected)) {
          await prisma.$transaction([
            prisma.cryptoPayment.update({
              where: { id: payment.id },
              data: { status: 'CONFIRMED', isConfirmed: true, confirmations },
            }),
            prisma.user.update({
              where: { id: payment.userId },
              data: { balance: { increment: payment.amountExpected } },
            }),
            prisma.balanceLedger.create({
              data: {
                userId: payment.userId,
                amount: payment.amountExpected,
                type: 'DEPOSIT',
                description: `Crypto deposit: ${payment.amountExpected} USDT`,
                referenceId: payment.id,
              },
            }),
          ]);
        } else {
          await prisma.cryptoPayment.update({
            where: { id: payment.id },
            data: { status: 'UNDERPAID', confirmations },
          });
        }
      } else {
        await prisma.cryptoPayment.update({
          where: { id: payment.id },
          data: { confirmations },
        });
      }
    }
  }
}

export async function monitorTronBlockchain() {
  console.log('Starting blockchain monitor...');
  await processPendingPayments();
  await processConfirmingPayments();
  console.log('Blockchain monitor finished.');
}
