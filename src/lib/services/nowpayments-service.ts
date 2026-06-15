import { env } from '@/lib/env';
import crypto from 'crypto';

const NOWPAYMENTS_API_URL = env.NOWPAYMENTS_MODE === 'production'
    ? 'https://api.nowpayments.io/v1'
    : 'https://api-sandbox.nowpayments.io/v1';

export class NOWPaymentsService {
    private static apiKey = env.NOWPAYMENTS_API_KEY;
    private static ipnSecret = env.NOWPAYMENTS_IPN_SECRET;

    private static async request(endpoint: string, options: RequestInit = {}) {
        if (!this.apiKey) {
            throw new Error('NOWPayments API key is not configured');
        }

        const res = await fetch(`${NOWPAYMENTS_API_URL}${endpoint}`, {
            ...options,
            headers: {
                'x-api-key': this.apiKey,
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });

        const data = await res.json();
        if (!res.ok) {
            console.error('[NOWPayments API Error]:', data);
            throw new Error(data.message || 'NOWPayments API request failed');
        }

        return data;
    }

    static async createInvoice(params: {
        price_amount: number;
        price_currency: string;
        pay_currency?: string;
        order_id?: string;
        order_description?: string;
        ipn_callback_url?: string;
        success_url?: string;
        cancel_url?: string;
    }) {
        return this.request('/invoice', {
            method: 'POST',
            body: JSON.stringify(params),
        });
    }

    static async getPaymentStatus(paymentId: string) {
        return this.request(`/payment/${paymentId}`);
    }

    /**
     * Hardened IPN Signature Verification
     * Implements NOWPayments specific HMCA-SHA512 verification
     */
    static verifyIPNSignature(payload: any, signature: string): boolean {
        if (!this.ipnSecret) {
            console.warn('[SECURITY] NOWPayments IPN Secret is missing. Webhook verification bypassed.');
            return env.NODE_ENV !== 'production';
        }

        if (!signature) return false;

        // Sort keys alphabetically as required by NOWPayments
        const sortedPayload = Object.keys(payload)
            .sort()
            .reduce((obj: any, key: string) => {
                obj[key] = payload[key];
                return obj;
            }, {});

        const hmac = crypto.createHmac('sha512', this.ipnSecret);
        hmac.update(JSON.stringify(sortedPayload));
        const expectedSignature = hmac.digest('hex');

        // Constant-time comparison to prevent timing attacks
        return crypto.timingSafeEqual(
            Buffer.from(expectedSignature),
            Buffer.from(signature)
        );
    }
}
