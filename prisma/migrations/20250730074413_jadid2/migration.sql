-- AlterTable
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'CartItem' AND column_name = 'updatedAt') THEN
        ALTER TABLE "CartItem" ALTER COLUMN "updatedAt" DROP DEFAULT;
    END IF;
END $$;

-- AlterTable
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Product' AND column_name = 'updatedAt') THEN
        ALTER TABLE "Product" ALTER COLUMN "updatedAt" DROP DEFAULT;
    END IF;
END $$;
