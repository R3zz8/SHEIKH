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
        console.log('TRACE: findUnique email');
        await prisma.user.findUnique({ where: { email: 'test@example.com' } });
    } catch (e: any) {
        console.log('--- EVIDENCE ---');
        console.log('Name:', e.name);
        console.log('Code:', e.code);
        console.log('Message length:', e.message.length);
        console.log('Stack trace exists:', !!e.stack);
        console.log('--- MESSAGE TAIL ---');
        process.stdout.write(e.message.substring(e.message.length - 300));
        console.log('\n--- END EVIDENCE ---');
    }
    await pool.end();
}
main();
