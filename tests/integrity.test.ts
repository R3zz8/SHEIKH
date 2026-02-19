import { BalanceService } from '@/lib/services/balance-service';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

describe('Financial Integrity Tests', () => {
  let testUser: any;

  beforeAll(async () => {
    testUser = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`,
        password: 'hashedpassword',
        username: `user-${Date.now()}`,
      },
    });
  });

  afterAll(async () => {
    await prisma.balanceLedger.deleteMany({ where: { userId: testUser.id } });
    await prisma.user.delete({ where: { id: testUser.id } });
    await prisma.$disconnect();
  });

  test('should prevent double-credit for same referenceId and type', async () => {
    const refId = 'credit-123';
    const amount = 100;

    // First credit
    await BalanceService.credit(testUser.id, amount, 'DEPOSIT', refId, 'First deposit');

    // Second credit with same refId
    await BalanceService.credit(testUser.id, amount, 'DEPOSIT', refId, 'Duplicate deposit');

    const user = await prisma.user.findUnique({ where: { id: testUser.id } });
    expect(Number(user?.balance)).toBe(100);
  });

  test('should prevent debit when balance is insufficient', async () => {
    const refId = 'debit-insufficient';
    const amount = 500; // User only has 100

    await expect(
      BalanceService.debit(testUser.id, amount, 'PURCHASE', refId, 'Buying expensive item')
    ).rejects.toThrow('Insufficient balance');
  });

  test('should handle concurrent debits and maintain integrity', async () => {
    // Current balance is 100
    const ref1 = 'concurrent-1';
    const ref2 = 'concurrent-2';
    const amount = 60;

    // Try to debit 60 twice concurrently. Only one should succeed.
    const results = await Promise.allSettled([
      BalanceService.debit(testUser.id, amount, 'PURCHASE', ref1, 'Debit 1'),
      BalanceService.debit(testUser.id, amount, 'PURCHASE', ref2, 'Debit 2'),
    ]);

    const successes = results.filter((r) => r.status === 'fulfilled');
    const failures = results.filter((r) => r.status === 'rejected');

    expect(successes.length).toBe(1);
    expect(failures.length).toBe(1);

    const user = await prisma.user.findUnique({ where: { id: testUser.id } });
    expect(Number(user?.balance)).toBe(40); // 100 - 60
  });
});
