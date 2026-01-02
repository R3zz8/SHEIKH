import { mnemonicToSeedSync } from 'bip39';
import HDKey from 'hdkey';
const TronWeb = require('tronweb');
import secp256k1 from 'secp256k1';

// Per BIP44, TRON's coin type is 195.
const TRON_COIN_TYPE = 195;

/**
 * Derives a TRON address from an extended public key (xpub) and an index.
 *
 * @param xpub The extended public key.
 * @param index The address index to derive.
 * @returns The derived TRON address.
 */
export function deriveAddressFromXpub(xpub: string, index: number): string {
  const hdkey = HDKey.fromExtendedKey(xpub);
  const childKey = hdkey.derive(`m/0/${index}`);

  // The public key from hdkey is compressed. TRON requires an uncompressed public key.
  // We need to perform elliptic curve point decompression.
  const compressedPublicKey = childKey.publicKey;
  if (!compressedPublicKey) {
    throw new Error(`Failed to derive public key for index ${index}.`);
  }
  const uncompressedPublicKey = secp256k1.publicKeyConvert(compressedPublicKey, false);

  // The first byte (0x04) of an uncompressed public key indicates it's uncompressed.
  // We need to remove it to get the X and Y coordinates.
  const xyPublicKey = Buffer.from(uncompressedPublicKey).slice(1);

  const tronWeb = new TronWeb({
    fullHost: 'https://api.trongrid.io', // Dummy host, not used for address generation.
  });

  return tronWeb.address.fromPublicKey(xyPublicKey.toString('hex'));
}

/**
 * Derives a TRON address from a mnemonic, account, and index.
 * This function should only be used in secure, offline environments.
 *
 * @param mnemonic The BIP39 mnemonic phrase.
 * @param account The account index.
 * @param index The address index.
 * @returns The derived TRON address.
 */
export function deriveAddress(mnemonic: string, account: number, index: number): string {
  const seed = mnemonicToSeedSync(mnemonic);
  const hdkey = HDKey.fromMasterSeed(seed);
  const childKey = hdkey.derive(`m/44'/${TRON_COIN_TYPE}'/${account}'/0/${index}`);

  // This is a temporary and secure operation; the private key is never stored.
  const privateKey = childKey.privateKey;
  if (!privateKey) {
    throw new Error(`Failed to derive private key for account ${account}, index ${index}.`);
  }
  const uncompressedPublicKey = secp256k1.publicKeyCreate(privateKey, false);

  const tronWeb = new TronWeb({
    fullHost: 'https://api.trongrid.io', // Dummy host, not used for address generation.
  });

  // Remove the 0x04 prefix from the uncompressed public key.
  const xyPublicKey = Buffer.from(uncompressedPublicKey).slice(1);
  return tronWeb.address.fromPublicKey(xyPublicKey.toString('hex'));
}

/**
 * Generates an extended public key (xpub) from a mnemonic and account.
 * This function should only be used in secure, offline environments.
 *
 * @param mnemonic The BIP39 mnemonic phrase.
 * @param account The account index.
 * @returns The extended public key.
 */
export function generateXpub(mnemonic: string, account: number): string {
  const seed = mnemonicToSeedSync(mnemonic);
  const hdkey = HDKey.fromMasterSeed(seed);
  const accountKey = hdkey.derive(`m/44'/${TRON_COIN_TYPE}'/${account}'`);

  return accountKey.publicExtendedKey;
}
