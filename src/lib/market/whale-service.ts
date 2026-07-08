export interface WhaleAlert {
  id: string;
  blockchain: string;
  symbol: string;
  amount: number;
  amountUsd: number;
  fromAddress: string;
  toAddress: string;
  transactionType: 'transfer' | 'liquidation' | 'mint' | 'burn';
  timestamp: number;
}

export class WhaleService {
  private static instance: WhaleService;

  private constructor() {}

  public static getInstance(): WhaleService {
    if (!WhaleService.instance) {
      WhaleService.instance = new WhaleService();
    }
    return WhaleService.instance;
  }

  public async getLatestAlerts(): Promise<WhaleAlert[]> {
    // Abstraction for future live Whale Alert API (e.g. whale-alert.io)
    // For now returning high-quality placeholders
    return [
      {
        id: 'w1',
        blockchain: 'bitcoin',
        symbol: 'BTC',
        amount: 450.25,
        amountUsd: 28600000,
        fromAddress: 'Unknown Wallet',
        toAddress: 'Binance',
        transactionType: 'transfer',
        timestamp: Date.now() - 120000
      },
      {
        id: 'w2',
        blockchain: 'ethereum',
        symbol: 'ETH',
        amount: 12000.00,
        amountUsd: 32400000,
        fromAddress: 'Kraken',
        toAddress: 'Unknown Wallet',
        transactionType: 'transfer',
        timestamp: Date.now() - 450000
      },
      {
        id: 'w3',
        blockchain: 'tron',
        symbol: 'TRX',
        amount: 50000000,
        amountUsd: 7500000,
        fromAddress: 'Unknown Wallet',
        toAddress: 'Huobi',
        transactionType: 'transfer',
        timestamp: Date.now() - 900000
      },
      {
        id: 'w4',
        blockchain: 'solana',
        symbol: 'SOL',
        amount: 150000,
        amountUsd: 21000000,
        fromAddress: 'Solana Whale',
        toAddress: 'Raydium',
        transactionType: 'transfer',
        timestamp: Date.now() - 1500000
      }
    ];
  }
}

export const whaleService = WhaleService.getInstance();
