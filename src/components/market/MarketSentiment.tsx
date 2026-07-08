'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';

export const MarketSentiment = () => {
  const { data } = useMarket();
  const score = data?.sentimentScore ?? 50;
  const sentiment = data?.sentiment ?? 'neutral';

  const getColor = () => {
    if (sentiment === 'bullish') return '#22c55e';
    if (sentiment === 'bearish') return '#ef4444';
    return '#f59e0b';
  };

  const color = getColor();

  return (
    <div className="relative group h-full rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 p-6 md:p-8 flex flex-col items-center justify-center text-center overflow-hidden transition-all duration-500 hover:border-white/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.02)_0%,transparent_70%)] pointer-events-none" />

      <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-8 relative z-10">AI Market Mood</h3>

      <div className="relative w-40 h-40 md:w-48 md:h-48 mb-6">
        {/* Gauge Background */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-white/5"
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke={color}
            strokeWidth="10"
            fill="transparent"
            strokeDasharray="283"
            initial={{ strokeDashoffset: 283 }}
            animate={{ strokeDashoffset: 283 - (283 * score) / 100 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
            className="drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]"
            style={{ filter: `drop-shadow(0 0 12px ${color}44)` }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl md:text-5xl font-black text-white"
          >
            {Math.round(score)}
          </motion.span>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Index</span>
        </div>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10"
      >
        <div
          className="text-lg md:text-xl font-black uppercase tracking-tighter mb-1"
          style={{ color }}
        >
          {sentiment}
        </div>
        <p className="text-xs text-gray-500 font-medium px-4">
          Based on weighted average of top 10 assets 24h performance.
        </p>
      </motion.div>

      {/* Decorative pulse */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute w-64 h-64 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}22 0%, transparent 70%)` }}
      />
    </div>
  );
};
