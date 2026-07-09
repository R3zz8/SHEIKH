import { generateMnemonic } from 'bip39';
import { deriveAddressFromXpub, generateXpub as getMasterXpub } from './hd-wallet';
import type { WalletConfig, WalletAddress } from '@prisma/client';
import { prisma } from '@/utils/prisma';

/**
 * Initializes the wallet by generating a new mnemonic and storing the xpub.
 * This should be run once, offline, to set up the system.
 *
 * @returns {Promise<WalletConfig>} The newly created wallet configuration.
 */
export async function initializeWallet(): Promise<WalletConfig> {
  const existingConfig = await prisma.walletConfig.findFirst();
  if (existingConfig) {
    throw new Error('Wallet has already been initialized.');
  }

  // Generate a new mnemonic. This should be done in a secure, offline environment.
  const mnemonic = generateMnemonic();
  process.env.NODE_ENV === "development" && console.log('Generated Mnemonic:', mnemonic);
  process.env.NODE_ENV === "development" && console.log('---');
  process.env.NODE_ENV === "development" && console.log('IMPORTANT: Store this mnemonic in a secure, offline location. It will not be shown again.');
  process.env.NODE_ENV === "development" && console.log('---');

  // Get the master xpub from the mnemonic.
  const xpub = getMasterXpub(mnemonic, 0);

  // Store the xpub in the database.
  const walletConfig = await prisma.walletConfig.create({
    data: {
      xpub: xpub,
    },
  });

  return walletConfig;
}

/**
 * Generates a new, unique deposit address for a user.
 *
 * @param {string} userId - The ID of the user to generate the address for.
 * @returns {Promise<WalletAddress>} The newly generated wallet address object.
 */
export async function getNewDepositAddress(userId: string): Promise<WalletAddress> {
  const walletConfig = await prisma.walletConfig.findFirst();
  if (!walletConfig) {
    throw new Error('Wallet has not been initialized.');
  }

  // Find the highest derivation index currently in use to determine the next one.
  const lastAddress = await prisma.walletAddress.findFirst({
    orderBy: {
      derivationIndex: 'desc',
    },
  });

  const nextIndex = lastAddress ? lastAddress.derivationIndex + 1 : 0;

  // Derive the new address from the xpub.
  const newAddressString = deriveAddressFromXpub(walletConfig.xpub, nextIndex);

  // Save the new address to the database.
  const newAddress = await prisma.walletAddress.create({
    data: {
      userId: userId,
      address: newAddressString,
      network: 'TRON',
      derivationIndex: nextIndex,
    },
  });

  return newAddress;
}
