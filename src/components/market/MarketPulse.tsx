'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';

const AnimatedCounter = ({ value, prefix = '', suffix = '', decimals = 2 }: { value: number, prefix?: string, suffix?: string, decimals?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = displayValue;
    const end = value;
    const duration = 1000;
    const startTime = performance.now();

    let frameId: number;
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutQuad = (t: number) => t * (2 - t);
      const current = start + (end - start) * easeOutQuad(progress);

      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
};

export const MarketPulse = () => {
  const { data } = useMarket();

  return (
    <div className="relative group overflow-hidden rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 p-6 md:p-8 transition-all duration-500 hover:border-[#ff060a]/20">
      <div className="absolute inset-0 bg-gradient-to-br from-[#ff060a]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
            <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Market Pulse Live</h3>
          </div>

          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase"
          >
            Real-time <span className="text-[#ff060a]">Intelligence</span>
          </motion.h2>
          <p className="text-gray-500 text-xs font-bold tracking-widest uppercase">
            Powered by Crypto Vault Intelligence Engine
          </p>
        </div>

        <div className="grid grid-cols-2 md:flex items-center gap-4 md:gap-12">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Global Cap</span>
            <div className="text-lg md:text-2xl font-mono font-bold text-white">
              {data?.stats ? (
                <AnimatedCounter value={data.stats.total_market_cap / 1e12} prefix="$" suffix="T" />
              ) : '---'}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">24h Vol</span>
            <div className="text-lg md:text-2xl font-mono font-bold text-white">
               {data?.stats ? (
                <AnimatedCounter value={data.stats.total_volume / 1e9} prefix="$" suffix="B" />
              ) : '---'}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">BTC Dominance</span>
            <div className="text-lg md:text-2xl font-mono font-bold text-[#ff060a]">
               {data?.stats ? (
                <AnimatedCounter value={data.stats.market_cap_percentage.bitcoin || 0} suffix="%" />
              ) : '---'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
