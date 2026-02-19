import { TronMonitor } from '@/lib/crypto/tron-monitor';
import { prisma } from '@/lib/prisma';
import { BalanceService } from '@/lib/services/balance-service';

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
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
    },
    auditLog: {
      create: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(prisma)),
  },
}));

jest.mock('@/lib/services/balance-service', () => ({
  BalanceService: {
    credit: jest.fn(),
  },
}));

jest.mock('tronweb', () => {
  return jest.fn().mockImplementation(() => ({
    address: {
      fromHex: jest.fn((hex) => 'TRON_ADDRESS'),
    },
    getEventResult: jest.fn(),
    trx: {
      getCurrentBlock: jest.fn(),
      getTransactionInfo: jest.fn(),
    },
  }));
});

describe('TronMonitor', () => {
  let monitor: TronMonitor;

  beforeEach(() => {
    jest.clearAllMocks();
    monitor = new TronMonitor();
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

    const mockEvent = {
      transaction: '0x' + 'a'.repeat(64),
      result: { to: 'hex_address', value: '100000000' }, // 100 USDT
    };

    const tronWebInstance = (monitor as any).tronWeb;
    tronWebInstance.getEventResult.mockResolvedValue([mockEvent]);

    await monitor.processPending();

    expect(prisma.cryptoPayment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'pay_1' },
      data: expect.objectContaining({
        status: 'DETECTED',
        txHash: mockEvent.transaction,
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

  it('should finalize payment when enough confirmations are reached', async () => {
    const mockPayment = {
      id: 'pay_1',
      userId: 'user_1',
      amountExpected: 100,
      amountReceived: 100,
      status: 'DETECTED',
      txHash: '0x' + 'a'.repeat(64),
      currency: 'USDT_TRC20',
    };

    (prisma.cryptoPayment.findMany as jest.Mock).mockResolvedValue([mockPayment]);
    (prisma.cryptoPayment.findUnique as jest.Mock).mockResolvedValue(mockPayment);

    const tronWebInstance = (monitor as any).tronWeb;
    tronWebInstance.trx.getCurrentBlock.mockResolvedValue({
      block_header: { raw_data: { number: 1000 } }
    });
    tronWebInstance.trx.getTransactionInfo.mockResolvedValue({
      blockNumber: 970 // 30 confirmations
    });

    await monitor.processConfirming();

    expect(prisma.cryptoPayment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'pay_1' },
      data: expect.objectContaining({
        status: 'CONFIRMED',
        isConfirmed: true,
      }),
    }));

    expect(BalanceService.credit).toHaveBeenCalled();
  });
});
