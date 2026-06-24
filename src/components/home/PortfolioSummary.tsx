'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Wallet,
  Users,
  Zap,
  Gift,
  ArrowUpRight,
  Shield,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PortfolioData {
  totalAssets: number;
  miningBalance: number;
  referralEarnings: number;
  accountFunding: number;
  rewardBalance: number;
  currency: string;
}

const AnimatedNumber = ({ value, prefix = '$', decimals = 2 }: { value: number; prefix?: string; decimals?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = displayValue;
    const end = value;
    const duration = 1000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out expo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      const current = start + (end - start) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return (
    <span>
      {prefix}{displayValue.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </span>
  );
};

const StatCard = ({
  icon: Icon,
  title,
  value,
  trend = "+2.5%",
  delay = 0
}: {
  icon: any;
  title: string;
  value: number;
  trend?: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    viewport={{ once: true }}
    className="group relative p-5 rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-xl border border-white/5 hover:border-[#ff060a]/30 transition-all duration-500 overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-[#ff060a]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

    <div className="flex items-start justify-between mb-4 relative z-10">
      <div className="p-2.5 rounded-xl bg-[#ff060a]/10 text-[#ff060a] group-hover:scale-110 transition-transform duration-500">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold">
        <TrendingUp className="w-3 h-3" />
        {trend}
      </div>
    </div>

    <div className="relative z-10">
      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-xl font-black text-white tracking-tight">
        <AnimatedNumber value={value} />
      </h4>
      <div className="mt-4 flex items-center justify-between text-[9px] text-gray-600 font-medium">
        <span>LAST UPDATE: JUST NOW</span>
        <div className="flex gap-1">
            <div className="w-1 h-1 rounded-full bg-[#ff060a]/40 animate-pulse" />
            <div className="w-1 h-1 rounded-full bg-[#ff060a]/40 animate-pulse [animation-delay:200ms]" />
            <div className="w-1 h-1 rounded-full bg-[#ff060a]/40 animate-pulse [animation-delay:400ms]" />
        </div>
      </div>
    </div>
  </motion.div>
);

export const PortfolioSummary = () => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/user/portfolio-summary');
        if (!response.ok) {
            if (response.status === 401) {
                // Not logged in, we can show mock or empty state
                setLoading(false);
                return;
            }
            throw new Error('Failed to fetch portfolio data');
        }
        const json = await response.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <section className="container mx-auto px-6 py-12">
        <div className="h-64 w-full bg-[#0a0a0a]/60 backdrop-blur-xl border border-white/5 rounded-3xl animate-pulse flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-[#ff060a] animate-spin" />
        </div>
      </section>
    );
  }

  if (error || !data) {
    return null; // Don't show if error or not logged in (to keep Home clean)
  }

  return (
    <section className="container mx-auto px-6 py-12 relative z-20">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Top Header Card: Total Assets */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="relative p-8 md:p-12 rounded-[2rem] bg-gradient-to-br from-[#0a0a0a] to-[#050505] border border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden group"
        >
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#ff060a]/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-[#ff060a]/10 transition-colors duration-1000" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#ff060a]/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="absolute inset-0 bg-[url('/images/noise.png')] opacity-[0.02] mix-blend-overlay" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <div className="px-3 py-1 rounded-full border border-[#ff060a]/30 bg-[#ff060a]/10 text-[#ff060a] text-[10px] font-black tracking-[0.2em] uppercase">
                  Institutional Vault
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold">
                    <Shield className="w-3 h-3" />
                    AES-256 ENCRYPTED
                </div>
              </div>
              <h2 className="text-xs md:text-sm font-black text-gray-400 uppercase tracking-[0.4em] mb-2">Total Net Assets</h2>
              <div className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter">
                <AnimatedNumber value={data.totalAssets} />
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end gap-4">
               <button className="px-8 py-4 bg-white text-black text-sm font-black uppercase tracking-widest rounded-full hover:bg-[#ff060a] hover:text-white transition-all duration-500 flex items-center gap-3 group/btn">
                  Manage Portfolio
                  <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
               </button>
               <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                  Last Sync: {new Date().toLocaleTimeString()}
               </div>
            </div>
          </div>

          {/* Bottom Scanline Animation */}
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff060a]/30 to-transparent animate-scan" />
        </motion.div>

        {/* 2x2 Grid of Sub-Balances */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            icon={Zap}
            title="Mining Balance"
            value={data.miningBalance}
            delay={0.1}
          />
          <StatCard
            icon={Users}
            title="Referral Earnings"
            value={data.referralEarnings}
            delay={0.2}
          />
          <StatCard
            icon={Wallet}
            title="Account Funding"
            value={data.accountFunding}
            delay={0.3}
          />
          <StatCard
            icon={Gift}
            title="Reward Balance"
            value={data.rewardBalance}
            delay={0.4}
          />
        </div>

      </div>
    </section>
  );
};

export default PortfolioSummary;
