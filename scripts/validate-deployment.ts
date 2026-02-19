import { env } from '../src/lib/env';
import { prisma } from '../src/lib/prisma';
const TronWeb = require('tronweb');

async function validate() {
  console.log('--- Deployment Configuration Validation ---');
  console.log(`Environment: ${env.NODE_ENV}`);

  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Check Env Vars (already partially done by src/lib/env.ts zod schema)
  if (env.NODE_ENV === 'production') {
    if (!env.TRONGRID_API_KEY) {
      warnings.push('TRONGRID_API_KEY is missing. Production usage might be rate-limited by TronGrid.');
    }
    if (env.CRYPTO_MONITOR_SECRET.length < 32) {
      warnings.push('CRYPTO_MONITOR_SECRET is relatively short for production. Recommend 32+ characters.');
    }
  }

  // 2. Check Database Connectivity
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection: OK');
  } catch (error: any) {
    errors.push(`❌ Database connection failed: ${error.message}`);
  }

  // 3. Check TronGrid Connectivity
  try {
    const TronWebConstructor = TronWeb.default || TronWeb;
    const tronWeb = new TronWebConstructor({
      fullHost: 'https://api.trongrid.io',
      headers: env.TRONGRID_API_KEY ? { 'TRON-PRO-API-KEY': env.TRONGRID_API_KEY } : {},
    });
    const block = await tronWeb.trx.getCurrentBlock();
    if (block && block.block_header) {
      console.log('✅ TronGrid connectivity: OK');
    } else {
      errors.push('❌ TronGrid returned unexpected response.');
    }
  } catch (error: any) {
    errors.push(`❌ TronGrid connectivity failed: ${error.message}`);
  }

  // 4. Check USDT Contract
  console.log(`Using USDT Contract: ${env.USDT_CONTRACT_ADDRESS}`);

  console.log('\n--- Validation Summary ---');
  if (errors.length > 0) {
    console.error('FAILED:');
    errors.forEach(err => console.error(err));
    process.exit(1);
  } else {
    console.log('PASSED');
    if (warnings.length > 0) {
      console.log('Warnings:');
      warnings.forEach(w => console.warn(`⚠️ ${w}`));
    }
    process.exit(0);
  }
}

validate().catch(err => {
  console.error('Validation script failed:', err);
  process.exit(1);
});
