-- CreateTable
CREATE TABLE IF NOT EXISTS "public"."EmailVerification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "codeHash" VARCHAR(255) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailVerification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "EmailVerification_userId_idx" ON "public"."EmailVerification"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "EmailVerification_email_idx" ON "public"."EmailVerification"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "EmailVerification_expiresAt_idx" ON "public"."EmailVerification"("expiresAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "EmailVerification_createdAt_idx" ON "public"."EmailVerification"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."EmailVerification" DROP CONSTRAINT IF EXISTS "EmailVerification_userId_fkey"; ALTER TABLE "public"."EmailVerification" ADD CONSTRAINT "EmailVerification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
