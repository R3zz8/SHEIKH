import { defineConfig } from '@prisma/config';
import * as dotenv from 'dotenv';

// Load environment variables from .env.local (higher priority) then .env
// This ensures CLI commands have access to the same variables as the application
dotenv.config({ path: '.env.local', override: true });
dotenv.config({ override: true });

/**
 * Prisma 7 + Neon Configuration
 *
 * DESIGN RATIONALE:
 * In Prisma 7.8.0, the CLI prioritizes the 'url' property in prisma.config.ts and
 * currently does not reliably honor the 'directUrl' property for migration and
 * database management commands when configured via this file.
 *
 * To ensure Neon compatibility (where migrations MUST use an unpooled connection):
 * 1. We detect if the current process is a CLI management command (migrate, db, studio, etc.).
 * 2. We dynamically set the primary 'url' to DIRECT_URL for these commands.
 * 3. We fallback to DATABASE_URL for all other cases, ensuring the runtime uses the pooler.
 *
 * This approach is deterministic, isolated to this config file, and requires no
 * changes to the schema.prisma or application code.
 */

const MANAGEMENT_COMMANDS = ['migrate', 'db', 'studio', 'introspection', 'validate'];
const isManagementCommand = process.argv.some(arg => MANAGEMENT_COMMANDS.includes(arg));

// Resolve connection strings with explicit fallbacks
const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL || '';
const pooledUrl = process.env.DATABASE_URL || '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Dynamically switch the primary URL based on the command type
    url: isManagementCommand ? directUrl : pooledUrl,

    // We still provide directUrl for future-proofing in case Prisma CLI
    // updates its config-loading logic to correctly prioritize it.
    // @ts-ignore - directUrl is supported by the engine but may be missing from Prisma 7.8 config types
    directUrl: directUrl,
  },
});
