-- Add AUTHOR role to UserRole enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'UserRole' AND e.enumlabel = 'AUTHOR') THEN
        ALTER TYPE "public"."UserRole" ADD VALUE 'AUTHOR';
    END IF;
END $$;

-- Add category and tags to Article table
ALTER TABLE "public"."Article" ADD COLUMN IF NOT EXISTS "category" VARCHAR(100);
ALTER TABLE "public"."Article" ADD COLUMN IF NOT EXISTS "tags" TEXT[] DEFAULT '{}';

-- Create CommentStatus enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'CommentStatus') THEN
        CREATE TYPE "public"."CommentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
    END IF;
END $$;

-- Create Comment table
CREATE TABLE IF NOT EXISTS "public"."Comment" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "public"."CommentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "articleId" TEXT NOT NULL,
    "authorId" TEXT,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- Create indexes for Comment table
CREATE INDEX IF NOT EXISTS "Comment_articleId_idx" ON "public"."Comment"("articleId");
CREATE INDEX IF NOT EXISTS "Comment_authorId_idx" ON "public"."Comment"("authorId");
CREATE INDEX IF NOT EXISTS "Comment_createdAt_idx" ON "public"."Comment"("createdAt");
CREATE INDEX IF NOT EXISTS "Comment_status_idx" ON "public"."Comment"("status");

-- Create index for Article category
CREATE INDEX IF NOT EXISTS "Article_category_idx" ON "public"."Article"("category");

-- Add foreign key constraints for Comment table
ALTER TABLE "public"."Comment" DROP CONSTRAINT IF EXISTS "Comment_articleId_fkey"; ALTER TABLE "public"."Comment" ADD CONSTRAINT "Comment_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "public"."Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Comment" DROP CONSTRAINT IF EXISTS "Comment_authorId_fkey"; ALTER TABLE "public"."Comment" ADD CONSTRAINT "Comment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
