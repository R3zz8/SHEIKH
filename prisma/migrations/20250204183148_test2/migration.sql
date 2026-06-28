/*
  Warnings:

  - Changed the type of `category` on the `Product` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ProductCategory') THEN
        CREATE TYPE "ProductCategory" AS ENUM ('MOBILE', 'LAPTOP', 'WATCH', 'OTHERS');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "Product" DROP COLUMN IF EXISTS "category",
ADD COLUMN IF NOT EXISTS     "category" "ProductCategory" NOT NULL,
ALTER COLUMN "description" DROP NOT NULL;
