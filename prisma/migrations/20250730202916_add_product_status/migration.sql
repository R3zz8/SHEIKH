-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ProductStatus') THEN
        CREATE TYPE "public"."ProductStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DRAFT');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN IF NOT EXISTS     "status" "public"."ProductStatus" NOT NULL DEFAULT 'ACTIVE';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Product_status_idx" ON "public"."Product"("status");
