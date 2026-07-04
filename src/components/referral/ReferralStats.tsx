'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Wallet, Zap, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const StatItem = ({ label, value, icon: Icon, trend, color = "primary", index = 0 }: { label: string, value: any, icon: LucideIcon, trend?: string, color?: string, index?: number }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="relative group p-8 rounded-2xl border border-white/5 bg-[#090909] overflow-hidden">
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">{label}</p>
    <h3 className="text-3xl font-black text-white tabular-nums tracking-tighter">{value}</h3>
  </motion.div>
);

export default function ReferralStats({ data }: { data: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatItem label="Total Referrals" value={data.totalReferrals} icon={Users} trend="+12%" index={0} />
      <StatItem label="Active Referrals" value={data.activeReferrals} icon={Zap} color="cyan" index={1} />
      <StatItem label="Total Commission" value={`$${data.totalCommission.toFixed(2)}`} icon={Wallet} trend="+18.5%" index={2} />
      <StatItem label="Pending Rewards" value={`$${data.pendingCommission.toFixed(2)}`} icon={TrendingUp} color="cyan" index={3} />
    </div>
  );
}
