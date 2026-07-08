'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { MarketDataResponse } from './market-types';

interface MarketContextType {
  data: MarketDataResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

export const MarketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<MarketDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketData = useCallback(async () => {
    try {
      const res = await fetch('/api/market/live');
      if (!res.ok) throw new Error('Failed to fetch market data');
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [fetchMarketData]);

  return (
    <MarketContext.Provider value={{ data, loading, error, refresh: fetchMarketData }}>
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => {
  const context = useContext(MarketContext);
  if (context === undefined) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
};
