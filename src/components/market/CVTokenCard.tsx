'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CVTokenCard = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 45,
    hours: 12,
    minutes: 30,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative group h-full rounded-2xl bg-gradient-to-br from-[#121212]/80 to-[#050505]/95 border border-[#ff060a]/20 backdrop-blur-3xl p-8 flex flex-col overflow-hidden transition-all duration-700 hover:border-[#ff060a]/50 shadow-[0_20px_50px_rgba(255,6,10,0.1)]">

      {/* Holographic Overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,6,10,0.1)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.05)_45%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.05)_55%,transparent_80%)] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none" />

      {/* Genesis Badge */}
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className="px-3 py-1 rounded-full bg-[#ff060a]/10 border border-[#ff060a]/30 flex items-center gap-2">
          <Sparkles className="w-3 h-3 text-[#ff060a] animate-pulse" />
          <span className="text-[9px] font-black text-white uppercase tracking-[0.2em]">Genesis Badge</span>
        </div>
        <div className="text-[10px] font-black text-[#ff060a] uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ff060a] animate-ping" />
          Status: Incoming
        </div>
      </div>

      <div className="mb-8 relative z-10">
        <h3 className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Internal Protocol</h3>
        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none">
          CV <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff060a] to-[#ff4d4d]">Token</span>
        </h2>
      </div>

      {/* Countdown Grid */}
      <div className="grid grid-cols-4 gap-4 mb-10 relative z-10">
        {[
          { label: 'Days', value: timeLeft.days },
          { label: 'Hrs', value: timeLeft.hours },
          { label: 'Min', value: timeLeft.minutes },
          { label: 'Sec', value: timeLeft.seconds }
        ].map((item, i) => (
          <div key={i} className="flex flex-col items-center p-2 rounded-xl bg-white/5 border border-white/5">
            <span className="text-xl font-mono font-black text-white leading-none">
              {item.value.toString().padStart(2, '0')}
            </span>
            <span className="text-[7px] font-bold text-gray-500 uppercase tracking-widest mt-1">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-6 mt-auto relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Globe className="w-3 h-3" />
            <span className="text-[8px] font-black uppercase tracking-widest">Network</span>
          </div>
          <p className="text-xs font-bold text-white uppercase tracking-tight">Vault Core (V1)</p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Zap className="w-3 h-3" />
            <span className="text-[8px] font-black uppercase tracking-widest">Supply</span>
          </div>
          <p className="text-xs font-bold text-white uppercase tracking-tight">1,000,000,000</p>
        </div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <motion.div
          animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-1/2 left-1/4 w-1 h-1 bg-[#ff060a] rounded-full"
        />
        <motion.div
          animate={{ y: [0, 30, 0], x: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity, delay: 1 }}
          className="absolute bottom-1/4 right-1/3 w-1.5 h-1.5 bg-white rounded-full"
        />
      </div>
    </div>
  );
};
