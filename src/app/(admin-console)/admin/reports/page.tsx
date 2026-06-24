'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  Users,
  Wallet,
  FileText,
  RefreshCw,
  ArrowUpRight,
  ChevronRight,
  Table as TableIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7D');
  const [summary, setSummary] = useState<any>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => {
    fetchSummary();
  }, [period]);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports/summary?period=${period}`);
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
      }
    } catch (err) {
      toast.error('Financial intelligence synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: string) => {
    setExporting(type);
    try {
      window.location.href = `/api/admin/reports/export?type=${type}&format=csv`;
      toast.success(`Exporting ${type} protocol: Initialized`);
    } catch (err) {
      toast.error('Export protocol failure');
    } finally {
      setTimeout(() => setExporting(null), 2000);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <BarChart3 className="w-10 h-10 text-primary not-italic" />
            Financial Intelligence
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Aggregate system performance & liquidation metrics</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
            {['24H', '7D', '30D', 'ALL'].map((p) => (
                <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        period === p ? "bg-primary text-white" : "text-white/40 hover:text-white"
                    )}
                >
                    {p}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
              { label: 'Settled Volume', value: `$${summary?.deposits.total.toLocaleString()}`, sub: `${summary?.deposits.count} Operations`, icon: Wallet, color: 'text-emerald-500' },
              { label: 'Net Liquidations', value: `$${summary?.withdrawals.total.toLocaleString()}`, sub: `${summary?.withdrawals.count} Operations`, icon: TrendingDown, color: 'text-primary' },
              { label: 'Network Yield', value: `$${summary?.commissions.total.toLocaleString()}`, sub: `${summary?.commissions.count} Operations`, icon: TrendingUp, color: 'text-blue-500' },
              { label: 'Entity Growth', value: summary?.newUsers, sub: 'New Personnel', icon: Users, color: 'text-white' },
          ].map((kpi, i) => (
              <Card key={i} className="bg-[#090909] border-white/5 rounded-[32px] overflow-hidden group hover:border-white/10 transition-all">
                  <CardHeader className="p-6 pb-2">
                      <div className={cn("p-3 rounded-2xl bg-white/5 border border-white/10 w-fit", kpi.color)}>
                          <kpi.icon className="w-5 h-5" />
                      </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-0">
                      <p className="text-2xl font-black italic tracking-tighter tabular-nums">{loading ? '...' : kpi.value}</p>
                      <div className="flex justify-between items-center mt-1">
                          <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{kpi.label}</span>
                          <span className="text-[9px] font-black text-white/40 uppercase tabular-nums italic">{loading ? '' : kpi.sub}</span>
                      </div>
                  </CardContent>
              </Card>
          ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-[#090909] border-white/5 rounded-[40px] overflow-hidden h-full">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <FileText className="w-6 h-6 text-primary" />
                      <div>
                          <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Export Protocols</CardTitle>
                          <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Generate immutable operational snapshots</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="p-8 space-y-4">
                  {[
                      { id: 'users', label: 'Personnel Registry', desc: 'Full entity list with balance state & activity history' },
                      { id: 'transactions', label: 'Financial Ledger', desc: 'Complete movement of funds across all protocol layers' },
                      { id: 'audit', label: 'Audit Log', desc: 'Immutable administrative action sequence' }
                  ].map((ex) => (
                      <div key={ex.id} className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl group hover:border-primary/20 transition-all">
                          <div>
                              <h4 className="text-sm font-black uppercase italic text-white group-hover:text-primary transition-colors">{ex.label}</h4>
                              <p className="text-[10px] text-white/30 font-bold uppercase tracking-wide mt-1">{ex.desc}</p>
                          </div>
                          <div className="flex gap-2">
                              <button
                                  onClick={() => handleExport(ex.id)}
                                  disabled={exporting === ex.id}
                                  className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary transition-all hover:text-white flex items-center gap-2"
                              >
                                  {exporting === ex.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                                  CSV
                              </button>
                          </div>
                      </div>
                  ))}
              </CardContent>
          </Card>

          <Card className="lg:col-span-1 bg-black/40 border-white/10 rounded-[40px] shadow-2xl overflow-hidden ring-1 ring-primary/20">
              <CardHeader className="p-8 border-b border-white/5 bg-primary/5 text-center">
                  <TrendingUp className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle className="text-2xl font-black uppercase italic tracking-tight text-white">Net Liquidity</CardTitle>
                  <CardDescription className="text-primary/40 text-[9px] font-black uppercase tracking-widest">Protocol Retained Value</CardDescription>
              </CardHeader>
              <CardContent className="p-8 text-center flex flex-col items-center justify-center min-h-[200px]">
                  <p className="text-5xl font-black italic tracking-tighter text-white tabular-nums mb-2">
                      {loading ? '...' : `$${summary?.netFlow.toLocaleString()}`}
                  </p>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black italic px-4 py-1">SURPLUS ACTIVE</Badge>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
