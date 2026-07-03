DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'LedgerType' AND e.enumlabel = 'WITHDRAWAL') THEN
        ALTER TYPE "LedgerType" ADD VALUE 'WITHDRAWAL';
    END IF;
END
$$;
