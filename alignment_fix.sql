-- AlterEnum
BEGIN;
CREATE TYPE "LedgerType_new" AS ENUM ('DEPOSIT_PENDING', 'DEPOSIT_CONFIRMED', 'WITHDRAW_REQUESTED', 'WITHDRAW_APPROVED', 'WITHDRAW_REJECTED', 'WITHDRAW_COMPLETED', 'ADMIN_ADJUSTMENT', 'MINING_REWARD', 'REWARD_BONUS', 'REFERRAL_REWARD', 'ACCOUNT_FUNDING', 'COMMISSION', 'AFFILIATE_COMMISSION', 'DEPOSIT', 'PURCHASE', 'REFUND', 'DETECTED', 'CONFIRMED');
ALTER TABLE "BalanceLedger" ALTER COLUMN "type" TYPE "LedgerType_new" USING ("type"::text::"LedgerType_new");
ALTER TYPE "LedgerType" RENAME TO "LedgerType_old";
ALTER TYPE "LedgerType_new" RENAME TO "LedgerType";
DROP TYPE "public"."LedgerType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "PaymentStatusHistory" DROP CONSTRAINT "PaymentStatusHistory_paymentId_fkey";

-- DropIndex
DROP INDEX "WalletConfig_network_key";

-- AlterTable
ALTER TABLE "AnalyticsEvent" ALTER COLUMN "price" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "CartItem" ALTER COLUMN "unitPrice" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "CryptoPaymentSession" ALTER COLUMN "amount" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "total" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "OrderItem" ALTER COLUMN "price" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "image";

-- AlterTable
ALTER TABLE "ProductAnalytics" ALTER COLUMN "totalRevenue" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "ProductUnit" ALTER COLUMN "price" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "User" DROP COLUMN "lockedBalance",
ALTER COLUMN "availableBalance" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "balance" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "affiliateEarning" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "UserAnalytics" ALTER COLUMN "totalSpent" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "UserProfile" ALTER COLUMN "totalSpent" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Wallet" ALTER COLUMN "balance" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "profit" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "WalletConfig" DROP COLUMN "network";

-- AlterTable
ALTER TABLE "WishlistCompetition" ALTER COLUMN "rewardValue" SET DATA TYPE DOUBLE PRECISION;

-- AddForeignKey
ALTER TABLE "PaymentStatusHistory" ADD CONSTRAINT "PaymentStatusHistory_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "CryptoPaymentSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentStatusHistory" ADD CONSTRAINT "PaymentStatusHistory_cryptoPaymentId_fkey" FOREIGN KEY ("cryptoPaymentId") REFERENCES "CryptoPayment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
