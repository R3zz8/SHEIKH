'use client';

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  ShieldAlert,
  Activity,
  Wallet,
  Gift,
  RefreshCw,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui';
import { motion } from 'framer-motion';

export default function OverviewPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      toast.error('Oversight data synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000); // Auto-refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) {
    return (
        <div className="flex items-center justify-center h-[60vh]">
            <RefreshCw className="w-12 h-12 animate-spin text-primary/30" />
        </div>
    );
  }

  const kpiData = [
    { label: 'Total Platform Equity', value: `$${Number(stats?.totalAssets).toLocaleString()}`, sub: 'Aggregate Ledger Value', icon: Wallet, color: 'text-white' },
    { label: 'Settled Deposits', value: `$${Number(stats?.totalDeposits).toLocaleString()}`, sub: 'Lifetime Inbound Flow', icon: ArrowDownLeft, color: 'text-emerald-500' },
    { label: 'Authorized Payouts', value: `$${Number(stats?.totalWithdrawals).toLocaleString()}`, sub: 'Lifetime Liquidation', icon: ArrowUpRight, color: 'text-primary' },
    { label: 'Referral Program Yield', value: `$${Number(stats?.totalRewards).toLocaleString()}`, sub: 'Network Distribution', icon: Gift, color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <LayoutDashboard className="w-10 h-10 text-primary not-italic" />
            Executive Oversight
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Real-time system state & financial intelligence</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 px-4 py-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,1)]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">Authoritative Node: Active</span>
            </div>
            <button onClick={fetchStats} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                <RefreshCw className={cn("w-4 h-4 text-white/40 group-hover:text-white transition-all", loading && "animate-spin")} />
            </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, i) => (
            <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
            >
                <Card className="bg-[#090909] border-white/5 rounded-[32px] overflow-hidden group hover:border-white/10 transition-colors relative">
                    <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                        <kpi.icon className="w-24 h-24 rotate-12" />
                    </div>
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div className={cn("p-3 rounded-2xl bg-white/5 border border-white/10", kpi.color)}>
                                <kpi.icon className="w-5 h-5" />
                            </div>
                            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-white/5 text-white/20 italic">Validated</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col">
                            <span className="text-3xl font-black tracking-tighter tabular-nums">{kpi.value}</span>
                            <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{kpi.label}</span>
                        </div>
                    </CardContent>
                    <div className={cn("h-1 w-full bg-white/5 mt-4 group-hover:bg-primary transition-colors", kpi.color === 'text-emerald-500' && "group-hover:bg-emerald-500")} />
                </Card>
            </motion.div>
        ))}
      </div>

      {/* Primary Intelligence Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card className="bg-white/[0.02] border-white/5 rounded-[40px] overflow-hidden min-h-[400px] flex flex-col backdrop-blur-xl">
                <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between bg-white/[0.01]">
                    <div className="flex items-center gap-4">
                        <TrendingUp className="w-6 h-6 text-primary" />
                        <div>
                            <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Flow Analysis</CardTitle>
                            <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-[0.2em]">Liquidity Velocity Tracking</CardDescription>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {['24H', '7D', '30D', 'ALL'].map((p) => (
                            <button key={p} className={cn(
                                "px-4 py-1.5 rounded-full text-[10px] font-black transition-all border",
                                p === '24H' ? "bg-primary/10 border-primary/20 text-primary" : "bg-white/5 border-white/5 text-white/20 hover:text-white"
                            )}>{p}</button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="flex-1 flex items-center justify-center">
                    <div className="text-center opacity-10">
                        <Activity className="w-24 h-24 mx-auto mb-4 animate-pulse" />
                        <p className="font-black uppercase tracking-[0.4em] text-xs italic">Analytical Engine Initializing...</p>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-8">
            <Card className="bg-black/40 border-white/5 rounded-[40px] overflow-hidden flex flex-col h-full backdrop-blur-xl shadow-2xl">
                <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                    <div className="flex items-center gap-4">
                        <ShieldAlert className="w-6 h-6 text-primary" />
                        <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Active Queue</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-0 flex-1">
                    <div className="divide-y divide-white/5">
                        <div className="p-8 group hover:bg-white/[0.01] transition-colors cursor-pointer">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Withdrawal Registry</span>
                                <Badge variant="destructive" className="font-black italic px-3">{stats?.pendingWithdrawals} Pending</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-2xl font-black italic tracking-tighter">Action Required</span>
                                    <span className="text-[10px] font-bold text-white/20 uppercase mt-1">Manual liquidation verification</span>
                                </div>
                                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 group-hover:border-primary/50 transition-colors">
                                    <ArrowUpRight className="w-5 h-5 text-primary" />
                                </div>
                            </div>
                        </div>

                        <div className="p-8 group hover:bg-white/[0.01] transition-colors cursor-pointer">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Deposit Registry</span>
                                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black italic px-3">{stats?.pendingDeposits} Detected</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-2xl font-black italic tracking-tighter">Observing</span>
                                    <span className="text-[10px] font-bold text-white/20 uppercase mt-1">On-chain confirmation pending</span>
                                </div>
                                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 group-hover:border-emerald-500/50 transition-colors">
                                    <Clock className="w-5 h-5 text-emerald-500" />
                                </div>
                            </div>
                        </div>

                        <div className="p-8 group hover:bg-white/[0.01] transition-colors cursor-pointer border-t border-white/5">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Personnel Status</span>
                                <Badge variant="outline" className="bg-white/5 border-white/10 text-white/50 font-black italic px-3">Stable</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-2xl font-black italic tracking-tighter">{stats?.totalUsers} Registered</span>
                                    <span className="text-[10px] font-bold text-white/20 uppercase mt-1">Global Entity Registry</span>
                                </div>
                                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 group-hover:border-white/50 transition-colors">
                                    <Users className="w-5 h-5 text-white/50" />
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
