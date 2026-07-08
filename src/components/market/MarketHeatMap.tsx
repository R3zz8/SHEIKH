'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';
import { cn } from '@/lib/utils';

export const MarketHeatMap = () => {
  const { data } = useMarket();
  if (!data) return null;

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em]">Market Sector Heatmap</h3>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-1.5">
             <div className="w-2 h-2 rounded-full bg-green-500" />
             <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Growth</span>
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2 h-2 rounded-full bg-red-500" />
             <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Correction</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
        {data.coins.map((coin, index) => {
          const change = coin.price_change_percentage_24h;
          const isPositive = change >= 0;
          const absChange = Math.abs(change);

          let bgColor = 'bg-gray-900/50';
          let borderColor = 'border-white/5';
          let glowColor = '';

          if (isPositive) {
            if (absChange > 10) {
              bgColor = 'bg-green-500/20';
              borderColor = 'border-green-500/40';
              glowColor = 'shadow-[0_0_20px_rgba(34,197,94,0.1)]';
            } else if (absChange > 5) {
              bgColor = 'bg-green-500/10';
              borderColor = 'border-green-500/20';
            } else {
              bgColor = 'bg-green-500/5';
              borderColor = 'border-green-500/10';
            }
          } else {
            if (absChange > 10) {
              bgColor = 'bg-red-500/20';
              borderColor = 'border-red-500/40';
              glowColor = 'shadow-[0_0_20px_rgba(239,68,68,0.1)]';
            } else if (absChange > 5) {
              bgColor = 'bg-red-500/10';
              borderColor = 'border-red-500/20';
            } else {
              bgColor = 'bg-red-500/5';
              borderColor = 'border-red-500/10';
            }
          }

          return (
            <motion.div
              key={coin.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4, scale: 1.05 }}
              className={cn(
                "p-4 md:p-6 rounded-2xl border backdrop-blur-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between h-32 md:h-40",
                bgColor,
                borderColor,
                glowColor
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs md:text-sm font-black text-white uppercase tracking-widest">{coin.symbol}</span>
                <div className="w-1.5 h-1.5 rounded-full bg-white/20 group-hover:bg-white/40 transition-colors" />
              </div>

              <div className="mt-auto">
                 <div className="text-xl md:text-2xl font-mono font-bold text-white mb-1">
                   {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                 </div>
                 <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest truncate">
                    ${coin.current_price.toLocaleString()}
                 </div>
              </div>

              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
