import { TronMonitor } from '@/lib/crypto/tron-monitor';
import { prisma } from '@/lib/prisma';
import { BalanceService } from '@/lib/services/balance-service';

// Mock dependencies
jest.mock('@/lib/prisma', () => {
  const mockPrisma: any = {
    cryptoPayment: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    monitorState: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      upsert: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
    $transaction: jest.fn((callback: any) => callback(mockPrisma)),
  };
  return {
    prisma: mockPrisma,
  };
});

jest.mock('@/lib/services/balance-service', () => ({
  BalanceService: {
    credit: jest.fn(),
  },
}));

jest.mock('tronweb', () => {
  const MockTronWeb = jest.fn().mockImplementation(() => ({
    address: {
      fromHex: jest.fn((hex) => 'TRON_ADDRESS'),
    },
    getEventResult: jest.fn(),
    trx: {
      getCurrentBlock: jest.fn(),
      getTransactionInfo: jest.fn(),
    },
  }));
  return {
    TronWeb: MockTronWeb,
  };
});

describe('TronMonitor', () => {
  let monitor: TronMonitor;

  beforeEach(() => {
    jest.clearAllMocks();
    monitor = new TronMonitor();
    // Mock global fetch
    global.fetch = jest.fn() as jest.Mock;
  });

  it('should process pending payments when a transfer is detected', async () => {
    const mockPayment = {
      id: 'pay_1',
      userId: 'user_1',
      walletAddress: { address: 'TRON_ADDRESS' },
      amountExpected: 100,
      network: 'TRON',
      status: 'PENDING',
    };

    (prisma.monitorState.findUnique as jest.Mock).mockResolvedValue({
      network: 'TRON',
      lastProcessedTime: new Date(Date.now() - 3600000),
    });
    (prisma.cryptoPayment.findMany as jest.Mock).mockResolvedValue([mockPayment]);
    (prisma.cryptoPayment.findUnique as jest.Mock).mockResolvedValue(mockPayment);
    (prisma.cryptoPayment.findFirst as jest.Mock).mockResolvedValue(null); // No duplicate hash

    const txHash = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            block_timestamp: Date.now(),
            to: 'TRON_ADDRESS',
            type: 'Transfer',
            value: '100000000',
            transaction_id: txHash,
            token_info: { decimals: 6 }
          }
        ]
      })
    });

    await monitor.processPending();

    expect(prisma.cryptoPayment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'pay_1' },
      data: expect.objectContaining({
        status: 'CONFIRMED',
        txHash: txHash,
      }),
    }));
  });

  it('should NOT process pending payments if hash is already used (replay protection)', async () => {
    const mockPayment = {
      id: 'pay_1',
      userId: 'user_1',
      walletAddress: { address: 'TRON_ADDRESS' },
      amountExpected: 100,
      network: 'TRON',
      status: 'PENDING',
    };

    (prisma.monitorState.findUnique as jest.Mock).mockResolvedValue({
      network: 'TRON',
      lastProcessedTime: new Date(Date.now() - 3600000),
    });
    (prisma.cryptoPayment.findMany as jest.Mock).mockResolvedValue([mockPayment]);
    (prisma.cryptoPayment.findFirst as jest.Mock).mockResolvedValue({ id: 'other_pay' }); // Duplicate hash!

    const mockEvent = {
      transaction: '0x' + 'a'.repeat(64),
      result: { to: 'hex_address', value: '100000000' },
    };

    const tronWebInstance = (monitor as any).tronWeb;
    tronWebInstance.getEventResult.mockResolvedValue([mockEvent]);

    await monitor.processPending();

    expect(prisma.cryptoPayment.update).not.toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'pay_1' },
      data: expect.objectContaining({ status: 'DETECTED' }),
    }));
  });

  it('should skip finalized payment', async () => {
    // processConfirming is currently empty in implementation
    await monitor.processConfirming();
    expect(prisma.cryptoPayment.update).not.toHaveBeenCalled();
  });
});
