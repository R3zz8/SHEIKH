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
        console.log('Testing Session findUnique with multi-field where...');
        // @ts-ignore
        await prisma.session.findUnique({
            where: { id: 'test-id', userId: 'test-user-id' }
        });
    } catch (e: any) {
        console.log('Error Type:', e.constructor.name);
        if (e.name === 'PrismaClientValidationError') {
             console.log('--- VALIDATION MESSAGE ---');
             process.stdout.write(e.message);
        } else {
             console.log('Error Code:', e.code);
        }
    }
    await pool.end();
}
main();
