import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserIdFromToken } from '@/lib/auth/jwt';
import { NOWPaymentsService } from '@/lib/services/nowpayments-service';
import { createPaymentSchema } from '@/lib/validations/crypto';
import { ZodError } from 'zod';
import { rateLimit } from '@/lib/rate-limit';
import { env } from '@/lib/env';
import { MINING_PLANS } from '@/lib/constants/mining-plans';

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserIdFromToken(req);
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();

        // Optional Mining Plan Validation
        const { miningPlanId } = body;
        if (miningPlanId) {
            const plan = MINING_PLANS.find(p => p.id === miningPlanId);
            if (!plan) {
                return NextResponse.json({ error: 'Invalid mining plan selected' }, { status: 400 });
            }

            const amount = Number(body.amount);
            if (amount < plan.minInvestment || (plan.maxInvestment && amount > plan.maxInvestment)) {
                const rangeMsg = plan.maxInvestment
                    ? `between ${plan.minInvestment} and ${plan.maxInvestment} USDT`
                    : `of at least ${plan.minInvestment} USDT`;
                return NextResponse.json({
                    error: `This plan accepts investments ${rangeMsg}.`
                }, { status: 400 });
            }
        }

        // Rate limiting: 5 requests per 10 minutes per user
        const ip = req.headers.get('x-forwarded-for') || 'unknown';
        const rl = await rateLimit({
            identifier: userId || ip,
            limit: 5,
            windowMs: 10 * 60 * 1000,
            action: 'CREATE_DEPOSIT'
        });

        if (!rl.success) {
            return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
        }

        const validatedData = createPaymentSchema.parse(body);

        const { amount, currency, network } = validatedData;

        // Map internal currency/network to NOWPayments expected format if necessary
        // In our case, the frontend sends USDT_TRC20, which is what we want to track.
        // NOWPayments invoice API usually takes price_amount and price_currency.

        const ipn_callback_url = env.NOWPAYMENTS_IPN_CALLBACK_URL ||
            (env.NEXT_PUBLIC_APP_URL ? `${env.NEXT_PUBLIC_APP_URL}/api/webhooks/nowpayments` : undefined);

        const success_url = env.NEXT_PUBLIC_APP_URL ? `${env.NEXT_PUBLIC_APP_URL}/user/deposit?status=success` : undefined;
        const cancel_url = env.NEXT_PUBLIC_APP_URL ? `${env.NEXT_PUBLIC_APP_URL}/user/deposit?status=cancel` : undefined;

        // Map to NOWPayments currency codes
        let pay_currency = 'usdttrc20';
        if (currency === 'USDT_ERC20') pay_currency = 'usdterc20';

        // 1. Create Invoice via NOWPayments
        const invoice = await NOWPaymentsService.createInvoice({
            price_amount: amount,
            price_currency: 'usd', // We price everything in USD/USDT 1:1 internally
            pay_currency,
            order_id: `dep_${Date.now()}_${userId.substring(0, 8)}`,
            order_description: `Deposit ${amount} ${currency.replace('_', ' ')} to account`,
            ipn_callback_url,
            success_url,
            cancel_url
        });

        // 2. Persist session in database
        const session = await prisma.cryptoPaymentSession.create({
            data: {
                userId,
                invoiceId: invoice.id.toString(),
                amount: amount,
                currency: currency,
                network: network,
                status: 'PENDING',
                metadata: {
                    ...invoice,
                    miningPlanId: miningPlanId || null,
                }
            }
        });

        return NextResponse.json({
            success: true,
            invoiceId: invoice.id,
            invoiceUrl: invoice.invoice_url,
            amount: amount,
            currency: currency,
            status: 'PENDING'
        });

    } catch (error: any) {
        if (error instanceof ZodError) {
            return NextResponse.json({
                error: 'Validation failed',
                details: error.errors.map(e => ({ path: e.path, message: e.message }))
            }, { status: 400 });
        }
        console.error('[Deposit API Error]:', error);
        return NextResponse.json({
            error: error.message || 'Failed to initialize deposit'
        }, { status: 500 });
    }
}
