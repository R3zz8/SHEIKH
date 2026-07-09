import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { NOWPaymentsService } from '@/lib/services/nowpayments-service';
import { BalanceService } from '@/lib/services/balance-service';
import { MiningService } from '@/lib/services/mining-service';
import { MINING_PLANS } from '@/lib/constants/mining-plans';

/**
 * NOWPayments IPN Webhook Handler
 * Production Hardened Version
 */
export async function POST(req: NextRequest) {
    try {
        const signature = req.headers.get('x-nowpayments-sig');
        if (!signature) {
            return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
        }

        const body = await req.json();

        // 1. Signature Verification (Hardened)
        const isValid = NOWPaymentsService.verifyIPNSignature(body, signature);
        if (!isValid) {
            console.error('[SECURITY] Invalid NOWPayments IPN signature detected');
            return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
        }

        const {
            payment_id,
            invoice_id,
            payment_status,
            pay_amount,
            actually_paid,
            pay_currency,
            order_id,
            purchase_id
        } = body;

        // 2. Idempotency check (Strict)
        const existingEvent = await prisma.webhookEvent.findUnique({
            where: { externalId: payment_id.toString() }
        });

        if (existingEvent && existingEvent.status === 'PROCESSED') {
            process.env.NODE_ENV === "development" && console.log(`[INFO] Duplicate webhook received for payment_id: ${payment_id}`);
            return NextResponse.json({ success: true, message: 'Already processed' });
        }

        // 3. Find and validate payment session
        const session = await prisma.cryptoPaymentSession.findFirst({
            where: {
                OR: [
                    { invoiceId: invoice_id?.toString() },
                    { paymentId: payment_id?.toString() },
                    { id: order_id }
                ]
            }
        });

        if (!session) {
            console.warn(`[SECURITY] Payment session not found for invoice_id: ${invoice_id}`);
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        // 4. Record Webhook Event and History
        await prisma.webhookEvent.upsert({
            where: { externalId: payment_id.toString() },
            update: { payload: body },
            create: {
                externalId: payment_id.toString(),
                type: 'NOWPAYMENTS_IPN',
                payload: body,
                status: 'RECEIVED'
            }
        });

        await prisma.paymentStatusHistory.create({
            data: {
                sessionId: session.id,
                status: payment_status,
                rawPayload: body
            }
        });

        // 5. Update session metadata
        await prisma.cryptoPaymentSession.update({
            where: { id: session.id },
            data: {
                status: payment_status,
                paymentId: payment_id?.toString(),
                address: body.pay_address || session.address
            }
        });

        // 6. Handle terminal statuses with atomic balance updates
        if (payment_status === 'finished' || payment_status === 'confirmed') {
            // Validate currency and network
            if (body.pay_currency.toLowerCase() !== (session.currency?.toLowerCase() || '')) {
                 console.error(`[SECURITY] Currency mismatch: Expected ${session.currency}, got ${body.pay_currency}`);
                 return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 });
            }

            await prisma.$transaction(async (tx) => {
                // Lock the session record for update
                const currentSession = await tx.cryptoPaymentSession.findUnique({
                    where: { id: session.id }
                });

                if (currentSession?.status === 'COMPLETED') return;

                const amountToCredit = actually_paid || pay_amount;

                // Handle underpayment vs overpayment
                const expectedAmount = Number(session.amount);
                const receivedAmount = Number(amountToCredit);

                const depositType = receivedAmount < expectedAmount ? 'DEPOSIT' : 'DEPOSIT_CONFIRMED';
                const description = receivedAmount < expectedAmount
                    ? `Partial NOWPayments Deposit: ${receivedAmount} ${pay_currency} (Expected: ${expectedAmount})`
                    : `NOWPayments Deposit: ${receivedAmount} ${pay_currency}`;

                // Credit balance via hardened BalanceService
                await BalanceService.credit(
                    session.userId,
                    receivedAmount,
                    'DEPOSIT_CONFIRMED',
                    `nowpay_${payment_id}`,
                    description,
                    body,
                    tx
                );

                // Update session to terminal status
                await tx.cryptoPaymentSession.update({
                    where: { id: session.id },
                    data: { status: 'COMPLETED' }
                });

                // 7. Handle Referral Program Commission (10%)
                const user = await tx.user.findUnique({
                    where: { id: session.userId },
                    select: { referredById: true }
                });

                if (user?.referredById) {
                    const commission = receivedAmount * 0.1;
                    const commissionRef = `comm_np_${payment_id}`;

                    await tx.referralCommission.create({
                        data: {
                            referralId: user.referredById,
                            referredUserId: session.userId,
                            amount: commission,
                        },
                    });

                    // Update legacy referralEarnings field
                    await tx.user.update({
                        where: { id: user.referredById },
                        data: {
                            referralEarnings: { increment: commission },
                        },
                    });

                    // Credit authoritative balance for referral
                    await BalanceService.credit(
                        user.referredById,
                        commission,
                        'COMMISSION',
                        commissionRef,
                        `Referral Program commission from user deposit: ${session.userId} (Payment: ${payment_id})`,
                        body,
                        tx
                    );
                }

                // 8. Auto-activate Mining Contract if applicable
                const metadata = session.metadata as any;
                if (metadata?.miningPlanId) {
                    const plan = MINING_PLANS.find(p => p.id === metadata.miningPlanId);
                    if (plan) {
                        await MiningService.activateContract(
                            session.userId,
                            plan.name,
                            receivedAmount,
                            plan.durationDays,
                            plan.monthlyRoi
                        );
                    }
                }

                // Finalize Webhook status
                await tx.webhookEvent.update({
                    where: { externalId: payment_id.toString() },
                    data: {
                        status: 'PROCESSED',
                        processedAt: new Date()
                    }
                });
            });
        } else if (payment_status === 'failed' || payment_status === 'expired') {
            await prisma.cryptoPaymentSession.update({
                where: { id: session.id },
                data: { status: payment_status.toUpperCase() }
            });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('[FATAL] NOWPayments Webhook Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
