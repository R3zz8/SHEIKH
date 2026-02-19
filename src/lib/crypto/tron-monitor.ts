import { Prisma, Network } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { BaseMonitor } from './base-monitor';
import type { IMonitor } from './monitor-interface';
import { AuditLogger } from '@/lib/audit';
import { TronWeb } from 'tronweb';

const { Decimal } = Prisma;

const USDT_CONTRACT_ADDRESS = process.env.USDT_CONTRACT_ADDRESS || 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
const REQUIRED_CONFIRMATIONS = 20;

export class TronMonitor extends BaseMonitor implements IMonitor {
  public network: Network = 'TRON';
  private tronWeb: any;

  constructor() {
    super();
    this.tronWeb = new TronWeb({
      fullHost: 'https://api.trongrid.io',
      headers: { 'TRON-PRO-API-KEY': process.env.TRONGRID_API_KEY },
    });
  }

  private async withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retries <= 0) throw error;
      await new Promise(resolve => setTimeout(resolve, delay));
      return this.withRetry(fn, retries - 1, delay * 2);
    }
  }

  async processPending(): Promise<void> {
    try {
      // 1. Get last processed state
      let state = await prisma.monitorState.findUnique({ where: { network: 'TRON' } });
      if (!state) {
        state = await prisma.monitorState.create({
          data: { network: 'TRON', lastProcessedTime: new Date(Date.now() - 3600000) } // Default to 1 hour ago
        });
      }

      console.log(`[TronMonitor] Processing events since ${state.lastProcessedTime.toISOString()}`);

      // 2. Fetch events since lastProcessedTime
      const events = await this.withRetry(() =>
        this.tronWeb.getEventResult(USDT_CONTRACT_ADDRESS, {
          eventName: 'Transfer',
          onlyConfirmed: true,
          sinceTimestamp: state!.lastProcessedTime.getTime(),
          size: 200,
        })
      );

      if (!events || !Array.isArray(events) || events.length === 0) {
        console.log(`[TronMonitor] No new events found.`);
        // Update timestamp to now to avoid re-scanning
        await prisma.monitorState.update({
          where: { network: 'TRON' },
          data: { lastProcessedTime: new Date() }
        });
        return;
      }

      // 3. Get all pending payments
      const pendingPayments = await prisma.cryptoPayment.findMany({
        where: {
          status: { in: ['PENDING', 'UNDERPAID'] },
          network: 'TRON'
        },
        include: { walletAddress: true },
      });

      if (pendingPayments.length === 0) {
        console.log(`[TronMonitor] No pending payments to match.`);
        await prisma.monitorState.update({
          where: { network: 'TRON' },
          data: { lastProcessedTime: new Date() }
        });
        return;
      }

      // Create a map for faster lookup
      const addressMap = new Map();
      pendingPayments.forEach(p => addressMap.set(p.walletAddress.address, p));

      let processedCount = 0;
      let maxTimestamp = state.lastProcessedTime.getTime();

      for (const event of events) {
        const { transaction: txHash, result: { to, value }, timestamp } = event;
        maxTimestamp = Math.max(maxTimestamp, timestamp);

        const eventToAddress = this.tronWeb.address.fromHex(to);
        const payment = addressMap.get(eventToAddress);

        if (payment) {
          if (!this.validateHash(txHash)) continue;

          // Replay protection
          const existingWithHash = await prisma.cryptoPayment.findFirst({
            where: { txHash }
          });

          if (existingWithHash) {
            if (existingWithHash.id !== payment.id) {
               await AuditLogger.log({
                userId: payment.userId,
                action: 'ABNORMAL_PATTERN_DETECTED',
                metadata: { type: 'REPLAY_ATTACK_OR_DUPLICATE_HASH', txHash, paymentId: payment.id, existingPaymentId: existingWithHash.id }
              });
            }
            continue;
          }

          const amountReceived = new Decimal(value).div(new Decimal(10).pow(6));

          // Velocity check
          const recentCount = await prisma.cryptoPayment.count({
            where: {
              userId: payment.userId,
              status: { in: ['DETECTED', 'CONFIRMED'] },
              updatedAt: { gte: new Date(Date.now() - 3600000) }
            }
          });

          if (recentCount > 10) {
             await AuditLogger.log({
              userId: payment.userId,
              action: 'ABNORMAL_PATTERN_DETECTED',
              metadata: { type: 'HIGH_VELOCITY_DEPOSITS', count: recentCount, paymentId: payment.id }
            });
          }

          console.log(`[TronMonitor] Match found! Hash: ${txHash}, Amount: ${amountReceived} for address ${eventToAddress}`);

          await this.updatePaymentStatus(payment.id, 'DETECTED', {
            txHash,
            amountReceived,
            metadata: { rawEvent: event, detectionTime: new Date().toISOString() }
          });

          await AuditLogger.log({
            userId: payment.userId,
            action: 'PAYMENT_DETECTED',
            metadata: { paymentId: payment.id, txHash, amount: amountReceived.toString() }
          });

          processedCount++;
        }
      }

      // 4. Update state with the latest event timestamp + 1ms to avoid re-processing the last one
      await prisma.monitorState.update({
        where: { network: 'TRON' },
        data: { lastProcessedTime: new Date(maxTimestamp + 1) }
      });

      console.log(`[TronMonitor] Processed ${events.length} events, matched ${processedCount} payments.`);

    } catch (error: any) {
      console.error(`[TronMonitor] Error in processPending:`, error);
      throw error; // Let MonitorEngine handle it
    }
  }

  async processConfirming(): Promise<void> {
    const confirmingPayments = await prisma.cryptoPayment.findMany({
      where: { status: 'DETECTED', network: 'TRON' },
    });

    if (confirmingPayments.length === 0) return;

    try {
      const currentBlockResponse = await this.withRetry(() => this.tronWeb.trx.getCurrentBlock()) as {
        block_header: { raw_data: { number: number } };
      };
      const currentBlock = currentBlockResponse.block_header.raw_data.number;

      for (const payment of confirmingPayments) {
        if (!payment.txHash) continue;

        try {
          const tx = await this.withRetry(() => this.tronWeb.trx.getTransactionInfo(payment.txHash)) as {
            result?: string;
            blockNumber?: number;
          };

          if (tx && tx.result === 'FAILED') {
            await this.updatePaymentStatus(payment.id, 'FAILED', {
              errorMessage: 'Transaction failed on blockchain',
              metadata: { txInfo: tx }
            });
            await AuditLogger.log({
              userId: payment.userId,
              action: 'PAYMENT_FAILED',
              metadata: { paymentId: payment.id, txHash: payment.txHash, reason: 'ON_CHAIN_FAILURE' }
            });
            continue;
          }

          if (tx && typeof tx.blockNumber === 'number') {
            const confirmations = currentBlock - tx.blockNumber;
            if (confirmations >= REQUIRED_CONFIRMATIONS) {
              await this.finalizePayment(payment.id, confirmations);
            } else {
              await this.updatePaymentStatus(payment.id, 'DETECTED', {
                confirmations,
                metadata: { lastCheck: new Date().toISOString() }
              });
            }
          }
        } catch (error: any) {
          console.error(`[TronMonitor] Error confirming payment ${payment.id}:`, error);
        }
      }
    } catch (error: any) {
      console.error(`[TronMonitor] Error in processConfirming:`, error);
      throw error;
    }
  }
}
