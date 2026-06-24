'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  Database,
  HardDrive,
  RefreshCw,
  Zap,
  Server,
  ShieldCheck,
  Clock,
  Gauge
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Button } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function HealthPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/health');
      const json = await res.json();
      if (json.success) setData(json.health);
    } catch (err) {
      toast.error('Telemetry acquisition failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!data && loading) return (
    <div className="flex items-center justify-center h-[60vh]">
        <RefreshCw className="w-12 h-12 animate-spin text-primary/30" />
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <Activity className="w-10 h-10 text-primary not-italic" />
            Node Telemetry
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Infrastructure performance & stability metrics</p>
        </div>

        <Button variant="outline" className="h-12 w-12 rounded-2xl border-white/10 bg-white/5" onClick={fetchHealth}>
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Status */}
          <Card className="lg:col-span-2 bg-[#090909] border-white/5 rounded-[40px] overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-700">
                  <Activity className="w-64 h-64" />
              </div>
              <CardHeader className="p-10 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                          <Server className="w-6 h-6 text-primary" />
                          <CardTitle className="text-2xl font-black uppercase italic tracking-tight">Main Cluster</CardTitle>
                      </div>
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black px-4 py-1.5 rounded-full animate-pulse tracking-widest">
                          {data?.status}
                      </Badge>
                  </div>
              </CardHeader>
              <CardContent className="p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                      <div className="flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                              <Cpu className="w-5 h-5 text-blue-500" />
                          </div>
                          <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Compute Core</span>
                              <span className="text-lg font-black">{data?.system.cpus} x {data?.system.arch} Logical Processors</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                              <HardDrive className="w-5 h-5 text-amber-500" />
                          </div>
                          <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Memory Matrix</span>
                              <span className="text-lg font-black">{formatBytes(data?.system.memory.free)} / {formatBytes(data?.system.memory.total)} Free</span>
                          </div>
                      </div>
                  </div>
                  <div className="space-y-6">
                      <div className="flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                              <Database className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Ledger Latency</span>
                              <span className="text-lg font-black text-emerald-500">{data?.database.latency} (Stable)</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                              <Clock className="w-5 h-5 text-white/40" />
                          </div>
                          <div className="flex flex-col">
                              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Node Uptime</span>
                              <span className="text-lg font-black">{Math.floor(data?.uptime / 3600)}h {Math.floor((data?.uptime % 3600) / 60)}m </span>
                          </div>
                      </div>
                  </div>
              </CardContent>
          </Card>

          {/* Load Analysis */}
          <Card className="lg:col-span-1 bg-white/[0.02] border-white/5 rounded-[40px] overflow-hidden backdrop-blur-xl">
              <CardHeader className="p-8 border-b border-white/5">
                  <div className="flex items-center gap-3">
                      <Gauge className="w-5 h-5 text-primary" />
                      <CardTitle className="text-xs font-black uppercase tracking-[0.2em]">Load Vector</CardTitle>
                  </div>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                  {data?.system.loadAvg.map((avg: number, i: number) => (
                      <div key={i} className="space-y-3">
                          <div className="flex justify-between items-end">
                              <span className="text-[10px] font-black text-white/20 uppercase">Load T+{i === 0 ? '1m' : i === 1 ? '5m' : '15m'}</span>
                              <span className="text-sm font-black tabular-nums">{avg.toFixed(2)}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                              <motion.div
                                  className={cn(
                                      "h-full rounded-full",
                                      avg > 80 ? "bg-primary" : "bg-emerald-500"
                                  )}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${Math.min(avg, 100)}%` }}
                                  transition={{ duration: 1, ease: "easeOut" }}
                              />
                          </div>
                      </div>
                  ))}

                  <div className="pt-8 border-t border-white/5 space-y-4">
                      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
                          <span className="text-[10px] font-black text-white/40 uppercase">Heap Usage</span>
                          <span className="text-xs font-mono font-bold text-white/80">{formatBytes(data?.system.memory.usage.heapUsed)}</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
                          <span className="text-[10px] font-black text-white/40 uppercase">Environment</span>
                          <span className="text-xs font-bold text-primary uppercase italic">{data?.environment}</span>
                      </div>
                  </div>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
