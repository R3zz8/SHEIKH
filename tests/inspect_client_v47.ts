import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

async function main() {
    const prisma: any = new PrismaClient({ adapter: new PrismaPg(new Pool()) } as any);
    const userModel = prisma._runtimeDataModel.models.User;
    console.log('User Model Keys:', Object.keys(userModel));
    if (userModel.uniqueFields) console.log('Unique Fields:', userModel.uniqueFields);
    if (userModel.primaryKey) console.log('Primary Key:', userModel.primaryKey);
    if (userModel.indexes) console.log('Indexes:', JSON.stringify(userModel.indexes, null, 2));
}
main();
