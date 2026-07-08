'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { whaleService, type WhaleAlert } from '@/lib/market/whale-service';
import { Waves, ArrowRightLeft, ExternalLink, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export const WhaleAlerts = () => {
  const [alerts, setAlerts] = useState<WhaleAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      const data = await whaleService.getLatestAlerts();
      setAlerts(data);
      setLoading(false);
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60000); // Every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Waves className="w-4 h-4 text-[#ff060a]" />
          <h3 className="text-sm font-black text-white uppercase tracking-[0.3em]">Whale Activity Radar</h3>
        </div>
        <div className="flex items-center gap-2">
           <span className="w-2 h-2 rounded-full bg-[#ff060a] animate-pulse" />
           <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Live Tracking</span>
        </div>
      </div>

      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        <div className="divide-y divide-white/5">
          <AnimatePresence mode="popLayout">
            {alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 hover:bg-white/[0.02] transition-colors group cursor-pointer"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#ff060a]/30 transition-colors">
                      <ShieldAlert className="w-5 h-5 text-[#ff060a]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                         <span className="text-sm font-black text-white uppercase tracking-tight">
                           {alert.amount.toLocaleString()} {alert.symbol}
                         </span>
                         <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ff060a]/10 text-[#ff060a] font-bold">
                           ${(alert.amountUsd / 1e6).toFixed(1)}M
                         </span>
                      </div>
                      <div className="text-[10px] text-gray-500 font-medium flex items-center gap-2 mt-1">
                         <span>{alert.blockchain.toUpperCase()}</span>
                         <span>•</span>
                         <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end">
                       <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                         <span className="truncate w-20 text-right">{alert.fromAddress}</span>
                         <ArrowRightLeft className="w-3 h-3 text-gray-600" />
                         <span className="truncate w-20">{alert.toAddress}</span>
                       </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="p-4 bg-white/[0.01] text-center border-t border-white/5">
         <button className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] hover:text-white transition-colors">
           View Global Transaction Stream
         </button>
      </div>
    </div>
  );
};
