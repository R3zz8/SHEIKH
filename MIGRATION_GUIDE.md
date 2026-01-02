# Migration Guide: Currency Conversion to USD

This guide outlines the necessary steps to migrate the database from a multi-currency (EUR/AED) to a USD-only system. It is critical to run these scripts in the correct order to ensure data integrity.

**Migration Overview:**

1.  **Migrate User Wallet Balances:** Converts all user wallet balances from EUR to USD.
2.  **Migrate Product Prices:** Converts all product `basePrice` values from EUR to USD.

---

### Prerequisites

-   Ensure you have the latest code from the `main` branch.
-   Make sure all dependencies are installed (`npm install --legacy-peer-deps`).
-   Your `.env.local` file must be correctly configured with a valid `DATABASE_URL`.

---

### Step 1: Migrate User Wallet Balances to USD

This script iterates through all user wallets and converts their `balance` and `profit` fields from EUR to USD using a fixed exchange rate.

**To run the script, execute the following command:**

```bash
npm run db:migrate-wallets
```

Monitor the script's output in the console to ensure it completes without errors. It will log the progress for each wallet.

---

### Step 2: Migrate Product Prices to USD

This script iterates through all products and converts their `basePrice` from EUR to USD using the same fixed exchange rate.

**To run the script, execute the following command:**

```bash
npm run db:migrate-prices
```

The script will log the migration progress for each product. Verify that it runs to completion successfully.

---

### Post-Migration Verification

After running both scripts, it is recommended to:

1.  Start the application (`npm run dev`).
2.  Log in as a test user and verify that their wallet balance is displayed correctly in USD.
3.  Navigate to several product pages and confirm that their prices are displayed correctly in USD.
4.  Manually inspect the `Wallet` and `Product` tables in the database to confirm the `balance`, `profit`, and `basePrice` columns have been updated.

If you encounter any issues, do not re-run the scripts. Restore the database from a backup and consult the development team.
