export interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi: null | {
    times: number;
    currency: string;
    percentage: number;
  };
  last_updated: string;
  sparkline_in_7d: {
    price: number[];
  };
}

export interface MarketStats {
  total_market_cap: number;
  total_volume: number;
  market_cap_percentage: Record<string, number>;
  market_cap_change_percentage_24h_usd: number;
  updated_at: number;
}

export interface FearAndGreedData {
  value: number;
  value_classification: string;
  timestamp: string;
}

export interface MarketDataResponse {
  coins: MarketCoin[];
  stats: MarketStats | null;
  sentiment: 'bullish' | 'neutral' | 'bearish';
  sentimentScore: number;
  fearAndGreed?: FearAndGreedData;
  timestamp: number;
}
