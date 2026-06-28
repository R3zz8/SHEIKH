-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ProductCategoryType') THEN
        CREATE TYPE "ProductCategoryType" AS ENUM ('SheikhFood', 'SheikhTech');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS     "categoryType" "ProductCategoryType" NOT NULL DEFAULT 'SheikhFood';
