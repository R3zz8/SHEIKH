/*
  Warnings:

  - You are about to alter the column `name` on the `Product` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.

*/
-- AlterTable
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Product' AND column_name = 'name') THEN
        ALTER TABLE "Product" ALTER COLUMN "name" SET DATA TYPE VARCHAR(255);
    END IF;
END $$;
