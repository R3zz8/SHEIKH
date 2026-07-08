import type { MarketCoin, MarketDataResponse, MarketStats } from './market-types';
import { marketCache } from './market-cache';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const COINS_TO_FETCH = [
  'bitcoin', 'ethereum', 'binancecoin', 'solana', 'ripple',
  'dogecoin', 'the-open-network', 'cardano', 'avalanche-2', 'tron'
];

export class MarketService {
  private static instance: MarketService;
  private readonly CACHE_KEY = 'market_data_live';
  private readonly CACHE_TTL = 30000; // 30 seconds

  private constructor() {}

  public static getInstance(): MarketService {
    if (!MarketService.instance) {
      MarketService.instance = new MarketService();
    }
    return MarketService.instance;
  }

  public async getMarketData(): Promise<MarketDataResponse> {
    const cached = marketCache.get<MarketDataResponse>(this.CACHE_KEY, this.CACHE_TTL);
    if (cached) return cached;

    try {
      const [coins, globalData] = await Promise.all([
        this.fetchCoins(),
        this.fetchGlobalStats()
      ]);

      const sentiment = this.calculateSentiment(coins);

      const response: MarketDataResponse = {
        coins,
        stats: globalData,
        sentiment: sentiment.label,
        sentimentScore: sentiment.score,
        timestamp: Date.now()
      };

      marketCache.set(this.CACHE_KEY, response);
      return response;
    } catch (error) {
      console.error('MarketService Error:', error);
      // Return stale data if available even if expired, or throw
      const stale = marketCache.get<MarketDataResponse>(this.CACHE_KEY, 3600000); // 1 hour stale fallback
      if (stale) return stale;
      throw error;
    }
  }

  private async fetchCoins(): Promise<MarketCoin[]> {
    const ids = COINS_TO_FETCH.join(',');
    const url = `${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h`;

    const res = await fetch(url, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error('Failed to fetch coins from CoinGecko');
    return res.json();
  }

  private async fetchGlobalStats(): Promise<MarketStats | null> {
    try {
      const url = `${COINGECKO_API}/global`;
      const res = await fetch(url, { next: { revalidate: 60 } });
      if (!res.ok) return null;
      const json = await res.json();
      const data = json.data;

      return {
        total_market_cap: data.total_market_cap.usd,
        total_volume: data.total_volume.usd,
        market_cap_percentage: data.market_cap_percentage,
        market_cap_change_percentage_24h_usd: data.market_cap_change_percentage_24h_usd,
        updated_at: data.updated_at
      };
    } catch {
      return null;
    }
  }

  private calculateSentiment(coins: MarketCoin[]): { label: 'bullish' | 'neutral' | 'bearish', score: number } {
    const avgChange = coins.reduce((acc, coin) => acc + coin.price_change_percentage_24h, 0) / coins.length;

    let score = 50 + (avgChange * 5); // Simple mapping
    score = Math.max(0, Math.min(100, score));

    let label: 'bullish' | 'neutral' | 'bearish' = 'neutral';
    if (score > 60) label = 'bullish';
    else if (score < 40) label = 'bearish';

    return { label, score };
  }
}

export const marketService = MarketService.getInstance();
