import { prisma } from '@/lib/prisma';
import { TronWeb } from 'tronweb';
import type { IMonitor } from './monitor-interface';
import { BaseMonitor } from './base-monitor';
import { BalanceService } from '@/lib/services/balance-service';
import { env } from '@/lib/env';
import { Network } from '@prisma/client';

/**
 * TRON Network Monitor (TRC20 USDT)
 *
 * This monitor scans the TRON blockchain for USDT transactions sent to
 * system-generated wallet addresses.
 */
export class TronMonitor extends BaseMonitor implements IMonitor {
  public network: Network = 'TRON';
  private tronWeb: any;
  private readonly contractAddress: string;

  constructor() {
    super();
    this.contractAddress = env.USDT_CONTRACT_ADDRESS;
    this.tronWeb = new TronWeb({
      fullHost: 'https://api.trongrid.io',
      headers: { 'TRON-PRO-API-KEY': env.TRONGRID_API_KEY || '' }
    });
  }

  async processPending(): Promise<void> {
    const state = await prisma.monitorState.findUnique({ where: { network: 'TRON' } });
    const lastProcessedTime = state?.lastProcessedTime || new Date(Date.now() - 24 * 60 * 60 * 1000);

    try {
      const pendingPayments = await prisma.cryptoPayment.findMany({
        where: {
          network: 'TRON',
          status: { in: ['PENDING', 'DETECTED', 'UNDERPAID'] }
        },
        include: {
          walletAddress: true
        }
      });

      if (pendingPayments.length === 0) return;

      const addressMap = new Map();
      pendingPayments.forEach(p => {
          if (p.walletAddress) {
            addressMap.set(p.walletAddress.address, p);
          }
      });

      let maxTimestamp = lastProcessedTime.getTime();

      for (const [address, payment] of addressMap.entries()) {
        try {
          const response = await fetch(
            `https://api.trongrid.io/v1/accounts/${address}/transactions/trc20?limit=10&contract_address=${this.contractAddress}&only_confirmed=true&min_timestamp=${lastProcessedTime.getTime()}`,
            { headers: { 'TRON-PRO-API-KEY': env.TRONGRID_API_KEY || '' } }
          );

          if (!response.ok) continue;
          const data = await response.json();
          if (!data.success || !data.data) continue;

          for (const tx of data.data) {
             const txTime = tx.block_timestamp;
             if (txTime > maxTimestamp) maxTimestamp = txTime;

             if (tx.to === address && tx.type === 'Transfer') {
                const amountReceived = Number(tx.value) / Math.pow(10, tx.token_info.decimals);
                const txHash = tx.transaction_id;
                await this.handleTransaction(payment, txHash, amountReceived);
             }
          }
        } catch (addrError) {
          console.error(`[TronMonitor] Error scanning address ${address}:`, addrError);
        }
      }

      await prisma.monitorState.upsert({
          where: { network: 'TRON' },
          update: { lastProcessedTime: new Date(maxTimestamp) },
          create: { network: 'TRON', lastProcessedTime: new Date(maxTimestamp) }
      });

    } catch (error: any) {
      console.error(`[TronMonitor] Fatal error:`, error);
    }
  }

  async processConfirming(): Promise<void> {
      // Logic for confirming transactions if needed
  }

  private async handleTransaction(payment: any, txHash: string, amount: number) {
    const existing = await prisma.cryptoPayment.findFirst({
        where: { txHash }
    });

    if (existing && existing.id !== payment.id) return;

    const expected = Number(payment.amountExpected);

    await prisma.$transaction(async (tx) => {
      const isFullAmount = amount >= expected;

      await tx.cryptoPayment.update({
        where: { id: payment.id },
        data: {
          txHash,
          amountReceived: amount,
          status: isFullAmount ? 'CONFIRMED' : 'UNDERPAID',
          isConfirmed: isFullAmount,
          confirmations: 20
        }
      });

      if (isFullAmount) {
         await BalanceService.credit(
            payment.userId,
            amount,
            'DEPOSIT_CONFIRMED',
            `tx_${txHash}`,
            `Crypto Deposit (TRON): ${amount} USDT`,
            {},
            tx
         );
      }
    });
  }
}
