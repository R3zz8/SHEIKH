ALTER TABLE "WalletConfig" ADD COLUMN IF NOT EXISTS "network" TEXT;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'WalletConfig_type_network_key') THEN
        ALTER TABLE "WalletConfig" ADD CONSTRAINT "WalletConfig_type_network_key" UNIQUE ("type", "network");
    END IF;
END
$$;
