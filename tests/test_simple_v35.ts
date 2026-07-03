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
        console.log('Testing findUnique with inviteCode: undefined...');
        await prisma.user.findUnique({
            where: { inviteCode: undefined }
        });
        console.log('✅ Success');
    } catch (error: any) {
        console.log('--- ERROR OBJECT ---');
        console.log('Code:', error.code);
        console.log('Name:', error.name);
        if (error.message.includes('needs at least one of')) {
             console.log('Type: Argument validation error (as expected for undefined)');
        } else {
             console.log('Type: Unexpected error');
             process.stdout.write(error.message);
        }
    }
    await pool.end();
}
main();
