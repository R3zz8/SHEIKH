import { defineConfig } from '@prisma/config';
import * as dotenv from 'dotenv';

// Load environment variables from .env.local (higher priority) then .env
dotenv.config({ path: '.env.local' });
dotenv.config();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL || '',
    // @ts-ignore - directUrl is supported by Prisma CLI but may be missing from types in 7.8
    directUrl: process.env.DIRECT_URL || '',
  },
});
