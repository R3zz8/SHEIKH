'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const MarketTicker = () => {
  const { data } = useMarket();
  if (!data) return null;

  // Duplicate for seamless loop
  const coins = [...data.coins, ...data.coins];

  return (
    <div className="w-full bg-[#0a0a0a]/40 backdrop-blur-md border-y border-white/5 py-4 overflow-hidden relative group">
      <motion.div
        className="flex items-center gap-12 whitespace-nowrap"
        animate={{ x: [0, -2000] }}
        transition={{
          duration: 40,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ width: 'max-content' }}
      >
        {coins.map((coin, i) => (
          <div key={`${coin.id}-${i}`} className="flex items-center gap-3 px-4 border-r border-white/5 last:border-0">
            <div className="relative w-5 h-5">
              <Image src={coin.image} alt={coin.name} fill className="object-contain grayscale group-hover:grayscale-0 transition-all" />
            </div>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">{coin.symbol}</span>
            <span className="text-[10px] font-mono text-gray-400">${coin.current_price.toLocaleString()}</span>
            <span className={cn(
              "text-[9px] font-black flex items-center gap-0.5",
              coin.price_change_percentage_24h >= 0 ? "text-green-500" : "text-red-500"
            )}>
              {coin.price_change_percentage_24h >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {Math.abs(coin.price_change_percentage_24h).toFixed(1)}%
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export const MarketCarousel = () => {
  const { data } = useMarket();
  if (!data) return null;

  return (
    <div className="w-full relative py-8 overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#050505] to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#050505] to-transparent z-10" />

      <motion.div
        className="flex gap-6 px-12"
        animate={{ x: [0, -1500] }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ width: 'max-content' }}
      >
        {[...data.coins, ...data.coins].map((coin, i) => (
          <motion.div
            key={`${coin.id}-carousel-${i}`}
            whileHover={{ y: -5, scale: 1.02 }}
            className="w-64 p-6 rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-xl border border-white/5 flex flex-col gap-4 group cursor-pointer hover:border-[#ff060a]/30 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10">
                  <Image src={coin.image} alt={coin.name} fill className="object-contain" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-widest">{coin.name}</h4>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{coin.symbol}</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#ff060a]/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <TrendingUp className="w-4 h-4 text-[#ff060a]" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="text-xl font-mono font-bold text-white">
                ${coin.current_price.toLocaleString()}
              </div>
              <div className={cn(
                "text-[10px] font-black uppercase tracking-widest",
                coin.price_change_percentage_24h >= 0 ? "text-green-500" : "text-red-500"
              )}>
                {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}% (24H)
              </div>
            </div>

            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
               <motion.div
                initial={{ width: 0 }}
                animate={{ width: '60%' }}
                className="h-full bg-gradient-to-r from-[#ff060a] to-[#ff060a]/20"
               />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
