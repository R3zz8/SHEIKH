'use client';

import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useMarket } from '@/lib/market/market-provider';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, ChevronRight, Activity } from 'lucide-react';

const Sparkline = ({ data, color }: { data: number[], color: string }) => {
  const id = useId();
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  const width = 100;
  const height = 40;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M 0 ${height} L ${points} L ${width} ${height} Z`}
        fill={`url(#grad-${id})`}
        className="opacity-20"
      />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        className="drop-shadow-[0_0_4px_rgba(0,0,0,0.5)]"
      />
    </svg>
  );
};

export const MarketTable = () => {
  const { data, loading } = useMarket();

  if (loading || !data) return null;

  return (
    <div className="w-full rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 overflow-hidden group/table">
      <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="w-4 h-4 text-[#ff060a]" />
          <h3 className="text-sm font-black text-white uppercase tracking-[0.3em]">Institutional Asset Matrix</h3>
        </div>
        <div className="hidden md:flex items-center gap-6">
           <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Network Status: Optimal</span>
           <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5">
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest">Asset</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Price</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">24h Change</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right hidden lg:table-cell">Market Cap</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right hidden xl:table-cell">24h Volume</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center hidden md:table-cell">Last 7 Days</th>
              <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {data.coins.map((coin, index) => (
                <motion.tr
                  key={coin.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group/row border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-mono text-gray-600 w-4">{coin.market_cap_rank}</span>
                      <div className="relative w-8 h-8 md:w-10 md:h-10">
                        <Image src={coin.image} alt={coin.name} fill className="object-contain" />
                      </div>
                      <div>
                        <div className="text-sm font-black text-white uppercase tracking-tight">{coin.name}</div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{coin.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="text-sm font-mono font-bold text-white">
                      ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase",
                      coin.price_change_percentage_24h >= 0
                        ? "text-green-500 bg-green-500/5 border border-green-500/10"
                        : "text-red-500 bg-red-500/5 border border-red-500/10"
                    )}>
                      {coin.price_change_percentage_24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                    </div>
                  </td>
                  <td className="p-6 text-right hidden lg:table-cell">
                    <div className="text-[11px] font-mono font-bold text-gray-400">
                      ${(coin.market_cap / 1e9).toFixed(2)}B
                    </div>
                  </td>
                  <td className="p-6 text-right hidden xl:table-cell">
                    <div className="text-[11px] font-mono font-bold text-gray-400">
                      ${(coin.total_volume / 1e6).toFixed(2)}M
                    </div>
                  </td>
                  <td className="p-6 hidden md:table-cell">
                    <div className="flex justify-center">
                      <Sparkline
                        data={coin.sparkline_in_7d.price}
                        color={coin.price_change_percentage_24h >= 0 ? '#22c55e' : '#ef4444'}
                      />
                    </div>
                  </td>
                  <td className="p-6 text-center">
                    <button className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-[#ff060a]/50 hover:bg-[#ff060a]/5 transition-all group/btn">
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover/btn:text-[#ff060a] group-hover/btn:translate-x-0.5 transition-all" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};
