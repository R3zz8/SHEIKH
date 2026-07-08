'use client';

import React from 'react';
import { MarketFeaturedCoin } from './MarketFeaturedCoin';
import { MarketSentiment } from './MarketSentiment';
import { MarketPulse } from './MarketPulse';
import { CVTokenCard } from './CVTokenCard';
import { FearAndGreedWidget } from './FearAndGreedWidget';

export const MarketHero = () => {
  return (
    <div className="space-y-8">
      <MarketPulse />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
           <MarketFeaturedCoin />
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FearAndGreedWidget />
              <div className="rounded-2xl bg-gradient-to-br from-[#ff060a]/10 to-transparent border border-[#ff060a]/20 p-8 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4">
                  <div className="w-2 h-2 rounded-full bg-[#ff060a] animate-ping" />
                </div>
                <h4 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-4">Neural Signal</h4>
                <p className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Algorithm Optimized</p>
                <p className="text-sm text-gray-400 font-medium leading-relaxed">
                  Our proprietary AI has finished re-indexing top tier assets. Volatility indices are within nominal parameters.
                </p>
                <div className="mt-6 flex items-center gap-2 text-[#ff060a] text-[10px] font-black uppercase tracking-widest cursor-pointer group-hover:gap-4 transition-all">
                  Access Engine <span>→</span>
                </div>
              </div>
           </div>
        </div>
        <div className="flex flex-col gap-8">
           <MarketSentiment />
           <CVTokenCard />
        </div>
      </div>
    </div>
  );
};
