'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';
import { Gauge, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export const FearAndGreedWidget = () => {
  const { data } = useMarket();
  const fng = data?.fearAndGreed;

  // Placeholder logic if not yet connected to live API
  const value = fng?.value ?? 65;
  const classification = fng?.value_classification ?? 'Greed';
  const isLive = !!fng;

  const getColor = (val: number) => {
    if (val < 25) return '#ef4444'; // Extreme Fear
    if (val < 45) return '#f97316'; // Fear
    if (val < 55) return '#f59e0b'; // Neutral
    if (val < 75) return '#22c55e'; // Greed
    return '#10b981'; // Extreme Greed
  };

  const color = getColor(value);

  return (
    <div className="relative group rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 p-6 md:p-8 overflow-hidden transition-all duration-500 hover:border-white/10 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Gauge className="w-4 h-4 text-gray-400" />
          <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Fear & Greed</h3>
        </div>
        {!isLive && (
          <div className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
            <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Live Soon</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <svg className="w-32 h-32 md:w-40 md:h-40 transform -rotate-180">
          <circle
            cx="50%"
            cy="50%"
            r="40%"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray="251"
            strokeDashoffset="125"
            className="text-white/5"
            strokeLinecap="round"
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="40%"
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray="125"
            initial={{ strokeDashoffset: 125 }}
            animate={{ strokeDashoffset: 125 - (125 * value) / 100 }}
            transition={{ duration: 2, ease: "easeOut" }}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 10px ${color}44)` }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
           <span className="text-3xl font-black text-white">{value}</span>
           <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Value</span>
        </div>
      </div>

      <div className="mt-6 text-center">
        <div className="text-lg font-black uppercase tracking-tighter mb-1" style={{ color }}>
          {classification}
        </div>
        <div className="flex items-center justify-center gap-2 text-gray-500">
           <Info className="w-3 h-3" />
           <span className="text-[9px] font-medium uppercase tracking-widest">Market Sentiment Index</span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/5">
        <div className="h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>
    </div>
  );
};
