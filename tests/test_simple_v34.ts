import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    try {
        console.log('Testing findMany with adapter (v34)...');
        await prisma.user.findMany({ take: 1 });
    } catch (e: any) {
        console.log('--- ERROR OBJECT ---');
        console.log('Code:', e.code);
        console.log('Name:', e.name);
        console.log('Message length:', e.message.length);
        if (e.message.includes('Invalid')) console.log('Message includes "Invalid invocation"');
    }
    await pool.end();
}
main();
