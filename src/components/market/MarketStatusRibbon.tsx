'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';
import { Clock, BarChart3, Radio, Server } from 'lucide-react';

export const MarketStatusRibbon = () => {
  const { data } = useMarket();
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-4 py-3 px-6 rounded-full bg-white/[0.02] border border-white/5 backdrop-blur-md mb-12">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </div>
          <span className="text-[10px] font-black text-white uppercase tracking-widest">Market Open</span>
        </div>

        <div className="h-4 w-[1px] bg-white/10 hidden md:block" />

        <div className="hidden md:flex items-center gap-2">
           <BarChart3 className="w-3 h-3 text-gray-500" />
           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
             Assets Tracked: <span className="text-white">{data?.coins.length ?? 0}</span>
           </span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
           <Server className="w-3 h-3 text-[#ff060a]" />
           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
             Node: <span className="text-white">CV-US-EAST-01</span>
           </span>
        </div>

        <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

        <div className="flex items-center gap-2">
           <Clock className="w-3 h-3 text-gray-500" />
           <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
             {time}
           </span>
        </div>

        <div className="hidden lg:flex items-center gap-2">
           <Radio className="w-3 h-3 text-green-500 animate-pulse" />
           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
             Last Sync: <span className="text-white">
               {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : '...'}
             </span>
           </span>
        </div>
      </div>
    </div>
  );
};
