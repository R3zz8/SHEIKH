import { Prisma, Network } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { BaseMonitor } from './base-monitor';
import type { IMonitor } from './monitor-interface';
import { AuditLogger } from '@/lib/audit';
const TronWeb = require('tronweb');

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

  async processPending(): Promise<void> {
    // Process PENDING and UNDERPAID payments
    const pendingPayments = await prisma.cryptoPayment.findMany({
      where: {
        status: { in: ['PENDING', 'UNDERPAID'] },
        network: 'TRON'
      },
      include: { walletAddress: true },
    });

    if (pendingPayments.length === 0) return;

    for (const payment of pendingPayments) {
      try {
        console.log(`[TronMonitor] Checking pending payment ${payment.id} for address ${payment.walletAddress.address}`);

        // Fetch recent Transfer events for the USDT contract
        // We use a larger size and sort to ensure we don't miss recent events
        const events = await this.tronWeb.getEventResult(USDT_CONTRACT_ADDRESS, {
          eventName: 'Transfer',
          onlyConfirmed: true,
          size: 200,
        }).catch((err: any) => {
          console.error(`[TronMonitor] Failed to fetch events: ${err.message}`);
          return null;
        });

        if (!events || !Array.isArray(events)) {
           console.warn(`[TronMonitor] No events found for contract ${USDT_CONTRACT_ADDRESS}`);
           continue;
        }

        for (const event of events) {
          const { transaction: txHash, result: { to, value } } = event;

          // Validate hash format
          if (!this.validateHash(txHash)) continue;

          // Convert to hex-based address for comparison
          const eventToAddress = this.tronWeb.address.fromHex(to);

          if (eventToAddress === payment.walletAddress.address) {
            const amountReceived = new Decimal(value).div(new Decimal(10).pow(6));

            // SECURITY: Prevent duplicate hash processing (Replay Attack Protection)
            // Check if this txHash has already been used by ANY payment in the system
            const existingPaymentWithHash = await prisma.cryptoPayment.findFirst({
              where: { txHash: txHash }
            });

            if (existingPaymentWithHash) {
              if (existingPaymentWithHash.id === payment.id) {
                // Already detected for this payment, skip
                continue;
              } else {
                console.warn(`[TronMonitor] Replay attack detected or duplicate hash: ${txHash}. Already used by payment ${existingPaymentWithHash.id}`);
                await AuditLogger.log({
                  userId: payment.userId,
                  action: 'ABNORMAL_PATTERN_DETECTED',
                  metadata: {
                    type: 'REPLAY_ATTACK_OR_DUPLICATE_HASH',
                    txHash,
                    paymentId: payment.id,
                    existingPaymentId: existingPaymentWithHash.id,
                  }
                });
                continue;
              }
            }

            // ABNORMAL PATTERN DETECTION: Velocity Check
            // Check if user has many deposits in a short time
            const recentDepositsCount = await prisma.cryptoPayment.count({
              where: {
                userId: payment.userId,
                status: { in: ['DETECTED', 'CONFIRMED'] },
                updatedAt: { gte: new Date(Date.now() - 3600000) } // Last hour
              }
            });

            if (recentDepositsCount > 10) {
              console.warn(`[TronMonitor] High velocity detected for user ${payment.userId}: ${recentDepositsCount} deposits in 1 hour.`);
              await AuditLogger.log({
                userId: payment.userId,
                action: 'ABNORMAL_PATTERN_DETECTED',
                metadata: {
                  type: 'HIGH_VELOCITY_DEPOSITS',
                  count: recentDepositsCount,
                  paymentId: payment.id,
                }
              });
            }

            // ABNORMAL PATTERN DETECTION: Unusually large deposit
            if (amountReceived.gt(10000)) {
               await AuditLogger.log({
                userId: payment.userId,
                action: 'ABNORMAL_PATTERN_DETECTED',
                metadata: {
                  type: 'LARGE_DEPOSIT',
                  amount: amountReceived.toString(),
                  paymentId: payment.id,
                }
              });
            }

            console.log(`[TronMonitor] Valid transaction detected! Hash: ${txHash}, Amount: ${amountReceived}`);

            // Log raw response for audit
            await this.updatePaymentStatus(payment.id, 'DETECTED', {
              txHash,
              amountReceived,
              metadata: {
                rawEvent: event,
                previousStatus: payment.status,
                detectionTime: new Date().toISOString()
              }
            });

            await AuditLogger.log({
              userId: payment.userId,
              action: 'PAYMENT_DETECTED',
              metadata: {
                paymentId: payment.id,
                txHash,
                amount: amountReceived.toString(),
              }
            });

            // We found a match for this payment, move to next payment
            break;
          }
        }
      } catch (error: any) {
        console.error(`[TronMonitor] Error processing pending payment ${payment.id}:`, error);
        await this.updatePaymentStatus(payment.id, 'PENDING', {
          errorMessage: error.message,
          metadata: { error: error.stack }
        });
      }
    }
  }

  async processConfirming(): Promise<void> {
    const confirmingPayments = await prisma.cryptoPayment.findMany({
      where: { status: 'DETECTED', network: 'TRON' },
    });

    if (confirmingPayments.length === 0) return;

    const currentBlockResponse = await this.tronWeb.trx.getCurrentBlock();
    const currentBlock = currentBlockResponse.block_header.raw_data.number;

    for (const payment of confirmingPayments) {
      if (!payment.txHash) continue;

      try {
        const tx = await this.tronWeb.trx.getTransactionInfo(payment.txHash);

        // Check if transaction failed on chain
        if (tx && tx.result === 'FAILED') {
          console.error(`[TronMonitor] Transaction ${payment.txHash} failed on chain.`);
          await this.updatePaymentStatus(payment.id, 'FAILED', {
            errorMessage: 'Transaction failed on blockchain',
            metadata: { txInfo: tx }
          });
          await AuditLogger.log({
            userId: payment.userId,
            action: 'PAYMENT_FAILED',
            metadata: {
              paymentId: payment.id,
              txHash: payment.txHash,
              reason: 'ON_CHAIN_FAILURE',
              txInfo: tx
            }
          });
          continue;
        }

        if (tx && tx.blockNumber) {
          const confirmations = currentBlock - tx.blockNumber;
          console.log(`[TronMonitor] Payment ${payment.id} has ${confirmations} confirmations.`);

          if (confirmations >= REQUIRED_CONFIRMATIONS) {
             await this.finalizePayment(payment.id, confirmations);
          } else {
            await this.updatePaymentStatus(payment.id, 'DETECTED', {
              confirmations,
              metadata: { lastCheck: new Date().toISOString(), txInfo: tx }
            });
          }
        } else {
           console.warn(`[TronMonitor] Could not find transaction info for ${payment.txHash}`);
        }
      } catch (error: any) {
        console.error(`[TronMonitor] Error processing confirming payment ${payment.id}:`, error);
      }
    }
  }
}
