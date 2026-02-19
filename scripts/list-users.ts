import { prisma } from '../src/lib/prisma';

async function main() {
  const users = await prisma.user.findMany({ take: 5 });
  console.log(users.map(u => ({ id: u.id, email: u.email, role: u.role })));
}

main().catch(console.error);
