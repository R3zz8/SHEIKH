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
        console.log('Testing findUnique with inviteCode: "" (empty string)...');
        await prisma.user.findUnique({
            where: { inviteCode: '' }
        });
        console.log('✅ Success');
    } catch (error: any) {
        console.log('--- ERROR OBJECT ---');
        console.log('Code:', error.code);
        console.log('Name:', error.name);
        if (error.message.includes('Invalid')) {
             console.log('Type: Wrapped error');
             // Driver errors in Prisma 7 with adapter-pg seem to be wrapped in "Invalid invocation"
        }
    }
    await pool.end();
}
main();
