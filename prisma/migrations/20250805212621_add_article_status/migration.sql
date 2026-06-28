-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ArticleStatus') THEN
        CREATE TYPE "public"."ArticleStatus" AS ENUM ('DRAFT', 'PUBLISHED');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "public"."Article" ADD COLUMN IF NOT EXISTS     "status" "public"."ArticleStatus" NOT NULL DEFAULT 'DRAFT';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Article_status_idx" ON "public"."Article"("status");
