import * as bip39 from 'bip39';
import HDKey from 'hdkey';
import TronWeb from 'tronweb';
import secp256k1 from 'secp256k1';

// Per BIP44, TRON's coin type is 195.
const TRON_COIN_TYPE = 195;
const DERIVATION_PATH = `m/44'/${TRON_COIN_TYPE}'/0'/0`;

/**
 * Generates a new mnemonic phrase.
 *
 * @returns {string} A new 24-word mnemonic phrase.
 */
export function generateMnemonic(): string {
  return bip39.generateMnemonic(256);
}

/**
 * Generates the master extended public key (xpub) from a mnemonic.
 * This function should only be run offline to generate the xpub for storage.
 *
 * @param {string} mnemonic - The 24-word mnemonic phrase.
 * @returns {string} The master extended public key (xpub).
 */
export function getMasterXpub(mnemonic: string): string {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const hdKey = HDKey.fromMasterSeed(seed);
  const masterKey = hdKey.derive(DERIVATION_PATH);
  return masterKey.publicExtendedKey;
}

/**
 * Derives a TRON address from an xpub at a given index.
 *
 * @param {string} xpub - The master extended public key.
 * @param {number} index - The derivation index for the child address.
 * @returns {string} The derived TRON address.
 */
export function deriveAddress(xpub: string, index: number): string {
  const hdKey = HDKey.fromExtendedKey(xpub);
  const childKey = hdKey.deriveChild(index);

  // To get the uncompressed public key, we must first have the private key.
  // This is a temporary and secure operation; the private key is never stored.
  const privateKey = childKey.privateKey;
  const uncompressedPublicKey = secp256k1.publicKeyCreate(privateKey, false);

  const tronWeb = new TronWeb({
    fullHost: 'https://api.trongrid.io', // Dummy host, not used for address generation.
  });

  // Generate the address from the uncompressed public key.
  return tronWeb.address.fromHex(Buffer.from(uncompressedPublicKey).toString('hex'));
}
