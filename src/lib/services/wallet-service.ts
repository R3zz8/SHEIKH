import { prisma } from '@/lib/prisma';
import { Network } from '@prisma/client';
import { deriveAddressFromXpub } from '@/lib/crypto/hd-wallet';

export class WalletService {
    /**
     * Gets an existing address for the user or creates a new one by deriving from xpub.
     */
    static async getOrCreateAddress(userId: string, network: Network = 'TRON') {
        // 1. Check if user already has an address for this network
        const existing = await prisma.walletAddress.findFirst({
            where: { userId, network },
            orderBy: { createdAt: 'desc' }
        });

        if (existing) {
            return existing;
        }

        // 2. Get the master xpub configuration
        const config = await prisma.walletConfig.findFirst({
            where: { network }
        });

        if (!config) {
            // Fallback for development: use a placeholder if no xpub is configured
            // In production, this should throw an error.
            if (process.env.NODE_ENV === 'production') {
                throw new Error(`Wallet configuration missing for network: ${network}`);
            }

            // Dummy address for dev
            return await prisma.walletAddress.create({
                data: {
                    userId,
                    address: `T${Math.random().toString(36).substring(2, 35)}`,
                    derivationIndex: 0,
                    network
                }
            });
        }

        // 3. Find the next available derivation index
        const lastAddress = await prisma.walletAddress.findFirst({
            where: { network },
            orderBy: { derivationIndex: 'desc' }
        });

        const nextIndex = lastAddress ? lastAddress.derivationIndex + 1 : 0;

        // 4. Derive the new address
        const newAddress = deriveAddressFromXpub(config.xpub, nextIndex);

        // 5. Store and return
        return await prisma.walletAddress.create({
            data: {
                userId,
                address: newAddress,
                derivationIndex: nextIndex,
                network
            }
        });
    }
}
