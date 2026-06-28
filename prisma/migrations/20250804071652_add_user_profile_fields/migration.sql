-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Gender') THEN
        CREATE TYPE "public"."Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN IF NOT EXISTS     "firstName" VARCHAR(100),
ADD COLUMN IF NOT EXISTS     "gender" "public"."Gender",
ADD COLUMN IF NOT EXISTS     "lastName" VARCHAR(100),
ADD COLUMN IF NOT EXISTS     "profilePicture" VARCHAR(500),
ADD COLUMN IF NOT EXISTS     "username" VARCHAR(100);
