import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth/password';

const prisma = new PrismaClient();

async function main() {
  const superadminEmail = process.env.SUPERADMIN_EMAIL || 'rezadhu615@gmail.com';
  const superadminPassword = process.env.SUPERADMIN_PASSWORD || 'Temp@1374';
  const hashedPassword = await hashPassword(superadminPassword);
  
  await prisma.user.upsert({
    where: { email: superadminEmail },
    update: {
      password: hashedPassword,
      role: 'SUPERADMIN',
    },
    create: {
      id: 'superadmin-id',
      email: superadminEmail,
      password: hashedPassword,
      role: 'SUPERADMIN',
      updatedAt: new Date(),
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
