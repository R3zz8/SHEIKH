'use client';

import React, { useState, useEffect } from 'react';
import {
  Zap,
  Activity,
  Database,
  Cpu,
  RefreshCw,
  Server,
  Network,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function DiagnosticsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchDiagnostics();
    const itv = setInterval(fetchDiagnostics, 15000);
    return () => clearInterval(itv);
  }, []);

  const fetchDiagnostics = async () => {
    try {
      const res = await fetch('/api/admin/ops/diagnostics');
      const json = await res.json();
      if (json.success) setData(json.diagnostics);
    } catch (err) {
      toast.error('Diagnostics protocol failure');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) return <div className="flex items-center justify-center h-[60vh]"><RefreshCw className="animate-spin text-primary/20 w-12 h-12" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <Zap className="w-10 h-10 text-primary not-italic" />
            System Diagnostics
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Deep-layer infrastructure health & protocol integrity</p>
        </div>
        <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black italic px-4 py-2 uppercase tracking-widest text-[10px]">
                Global Status: Operational
            </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Database Layer */}
          <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <Database className="w-6 h-6 text-emerald-500" />
                      <CardTitle className="text-lg font-black uppercase italic text-white">Ledger Layer</CardTitle>
                  </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">PostgreSQL Engine</span>
                      <Badge className="bg-emerald-500/10 text-emerald-500 font-black italic">{data?.database.status}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Query Latency</span>
                      <span className="text-sm font-black text-white tabular-nums">{data?.database.latency}</span>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Connection Pool</span>
                      <span className="text-sm font-black text-white italic">{data?.database.pool}</span>
                  </div>
              </CardContent>
          </Card>

          {/* API Engine */}
          <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <Server className="w-6 h-6 text-primary" />
                      <CardTitle className="text-lg font-black uppercase italic text-white">API Engine</CardTitle>
                  </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Next.js Framework</span>
                      <Badge className="bg-primary/10 text-primary font-black italic">{data?.api.status}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Protocol Version</span>
                      <span className="text-sm font-black text-white italic">{data?.api.version}</span>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Security Layer</span>
                      <span className="text-sm font-black text-emerald-500 italic uppercase">Active</span>
                  </div>
              </CardContent>
          </Card>

          {/* Job Queue */}
          <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <Activity className="w-6 h-6 text-blue-500" />
                      <CardTitle className="text-lg font-black uppercase italic text-white">Job Scheduler</CardTitle>
                  </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Queue Status</span>
                      <Badge className="bg-blue-500/10 text-blue-500 font-black italic">{data?.queue.status}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Active Threads</span>
                      <span className="text-sm font-black text-white tabular-nums">{data?.queue.workers} Workers</span>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Pending Protocols</span>
                      <span className="text-sm font-black text-white tabular-nums">{data?.queue.activeJobs}</span>
                  </div>
              </CardContent>
          </Card>
      </div>

      <Card className="bg-white/[0.02] border-white/5 rounded-[40px] overflow-hidden backdrop-blur-xl">
          <CardHeader className="p-8 border-b border-white/5">
              <div className="flex items-center gap-4">
                  <Search className="w-6 h-6 text-white/20" />
                  <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Operational Telemetry</CardTitle>
              </div>
          </CardHeader>
          <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-white/5">
                  {[
                      { label: 'Personnel Entities', value: data?.metrics.totalUsers, icon: CheckCircle2 },
                      { label: 'Ledger Sequence', value: data?.metrics.totalTransactions, icon: CheckCircle2 },
                      { label: 'Pending Liquidations', value: data?.metrics.pendingWithdrawals, icon: AlertCircle, warn: data?.metrics.pendingWithdrawals > 0 },
                      { label: 'Protocol Failures', value: data?.metrics.failedPayments, icon: AlertCircle, warn: data?.metrics.failedPayments > 0 },
                  ].map((m, i) => (
                      <div key={i} className="p-8 flex flex-col items-center justify-center text-center group hover:bg-white/[0.01] transition-colors">
                          <m.icon className={cn("w-8 h-8 mb-4", m.warn ? "text-primary animate-pulse" : "text-white/10")} />
                          <span className="text-3xl font-black italic tracking-tighter text-white tabular-nums">{m.value}</span>
                          <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mt-2">{m.label}</span>
                      </div>
                  ))}
              </div>
          </CardContent>
      </Card>
    </div>
  );
}
