// scripts/migrate-prices-to-usd.ts
import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

// This is the same fixed rate used in the wallet balance migration.
// Using a fixed rate is crucial for a one-time data migration to ensure consistency.
const EUR_TO_USD_RATE = 1.08;

async function main() {
  console.log('Starting product price migration to USD...');

  try {
    // 1. Fetch all products from the database
    const products = await prisma.product.findMany();

    if (products.length === 0) {
      console.log('No products found to migrate. Exiting.');
      return;
    }

    console.log(`Found ${products.length} products to migrate.`);

    // 2. Iterate and update each product in a transaction
    for (const product of products) {
      // Assuming product.basePrice is a Decimal type and stored in EUR
      const priceInEUR = product.basePrice;

      // Convert the price to USD
      const priceInUSD = priceInEUR.mul(new Decimal(EUR_TO_USD_RATE));

      // Update the product with the new USD price
      await prisma.product.update({
        where: { id: product.id },
        data: { basePrice: priceInUSD },
      });

      console.log(
        `Migrated product ${product.id} (${product.name}): €${priceInEUR.toFixed(2)} -> $${priceInUSD.toFixed(2)}`
      );
    }

    console.log('✅ Product price migration completed successfully.');
  } catch (error) {
    console.error('❌ An error occurred during the product price migration:', error);
    process.exit(1);
  } finally {
    // 3. Disconnect from the database
    await prisma.$disconnect();
  }
}

main();
