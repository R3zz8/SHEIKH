'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Shield, Clock, Award, Users, Wallet, ChevronRight, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MiningDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/mining/stats');
        const data = await res.json();
        if (res.ok) setStats(data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-[#ff060a] animate-spin" />
      </div>
    );
  }

  const chartData = stats?.contracts?.slice(-7).map((c: any) => ({
    name: new Date(c.startDate).toLocaleDateString('en-US', { weekday: 'short' }),
    mined: parseFloat(c.totalRewards) || 0
  })) || [];

  const activeMining = parseFloat(stats?.activeMining || '0').toLocaleString();
  const totalMined = parseFloat(stats?.totalMined || '0').toLocaleString();

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-20 px-6 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-[#ff060a] shadow-[0_0_10px_#ff060a] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">Node Status: Operational</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase">Mining <span className="text-[#ff060a]">Command</span> Center</h1>
          </div>

          <div className="flex gap-4">
            <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
              <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Global Hashrate</div>
              <div className="text-lg font-black tracking-tight">12.84 <span className="text-[10px] text-[#ff060a]">EH/s</span></div>
            </div>
            <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
              <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Network Difficulty</div>
              <div className="text-lg font-black tracking-tight">84.2 <span className="text-[10px] text-[#ff060a]">T</span></div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Mined', value: totalMined, unit: 'USDT', icon: Zap, color: '#ff060a' },
            { label: 'Active Mining', value: activeMining, unit: 'USDT', icon: TrendingUp, color: '#00ffff' },
            { label: 'Active Contracts', value: stats?.activeContractsCount || 0, unit: 'PLANS', icon: Clock, color: '#ffae00' },
            { label: 'Vault Security', value: '99.9%', unit: 'SLA', icon: Shield, color: '#00ffcc' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 hover:border-white/10 transition-all relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <stat.icon className="w-16 h-16" style={{ color: stat.color }} />
              </div>
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">{stat.label}</div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black tracking-tighter">{stat.value}</span>
                <span className="text-xs font-bold text-gray-500 font-mono">{stat.unit}</span>
              </div>
              <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '70%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2 p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">Mining Performance History</h3>
              <div className="flex gap-2">
                {['24H', '7D', '30D', 'ALL'].map(t => (
                  <button key={t} className="px-3 py-1 text-[8px] font-black border border-white/10 rounded hover:bg-[#ff060a] hover:border-[#ff060a] transition-all">{t}</button>
                ))}
              </div>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.length > 0 ? chartData : [
                  { name: 'Mon', mined: 0 },
                  { name: 'Tue', mined: 0 },
                  { name: 'Wed', mined: 0 },
                  { name: 'Thu', mined: 0 },
                  { name: 'Fri', mined: 0 },
                  { name: 'Sat', mined: 0 },
                  { name: 'Sun', mined: 0 },
                ]}>
                  <defs>
                    <linearGradient id="colorMined" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff060a" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ff060a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#ffffff20"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#ffffff20"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px' }}
                    itemStyle={{ color: '#ff060a' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="mined"
                    stroke="#ff060a"
                    strokeWidth={4}
                    fillOpacity={1}
                    fill="url(#colorMined)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side Panels */}
          <div className="space-y-8">
            {/* Achievements */}
            <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-6">Achievements</h3>
              <div className="space-y-4">
                {[
                  { label: 'First Seed', desc: 'Mining reactor initialized', icon: Award, unlocked: true },
                  { label: 'Growing Roots', desc: '1,000 TRX total mined', icon: TrendingUp, unlocked: true },
                  { label: 'Golden Crown', desc: 'Active Genesis contract', icon: Zap, unlocked: false },
                ].map((ach, i) => (
                  <div key={i} className={cn("flex items-center gap-4 p-4 rounded-2xl border transition-all", ach.unlocked ? "bg-[#ff060a]/5 border-[#ff060a]/20" : "bg-white/[0.02] border-white/5 opacity-50")}>
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", ach.unlocked ? "bg-[#ff060a]/20 text-[#ff060a]" : "bg-white/5 text-gray-600")}>
                      <ach.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-white">{ach.label}</div>
                      <div className="text-[9px] text-gray-500 font-medium">{ach.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Referral Stats */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-[#ff060a]/10 to-transparent border border-[#ff060a]/20">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white mb-6">Referral Network</h3>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[24px] font-black tracking-tighter">142</div>
                  <div className="text-[10px] font-black text-[#ff060a] uppercase tracking-widest">Active Referrals</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#ff060a] flex items-center justify-center shadow-[0_0_20px_#ff060a]">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed mb-6">Your network roots have expanded by <span className="text-white font-bold">12%</span> this week. Referral bonuses are automatically credited to your Vault balance.</p>
              <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2">
                View Network <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Wallet Summary */}
        <div className="mt-12 p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 flex flex-wrap items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center">
              <Wallet className="w-7 h-7 text-[#ff060a]" />
            </div>
            <div>
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Available Balance</div>
              <div className="text-3xl font-black tracking-tighter">124,532.90 <span className="text-xs text-gray-500 font-mono">CV</span></div>
            </div>
          </div>
          <div className="flex gap-4">
            <button className="px-8 py-4 bg-white text-black font-black text-xs uppercase tracking-widest rounded-xl hover:scale-105 transition-all">Withdraw</button>
            <button className="px-8 py-4 bg-[#ff060a] text-white font-black text-xs uppercase tracking-widest rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,6,10,0.4)]">Deposit</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const cn = (...classes: (string | undefined | boolean)[]) => classes.filter(Boolean).join(' ');
