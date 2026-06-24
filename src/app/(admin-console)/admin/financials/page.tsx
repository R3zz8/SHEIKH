'use client';

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Minus,
  History,
  RefreshCw,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function FinancialCenterPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    fetchLedger();
  }, [page]);

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/financials?page=${page}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items);
        setPagination(data.pagination);
      }
    } catch (err) {
      toast.error('Ledger synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  const getTypeStyle = (type: string) => {
    if (type.includes('DEPOSIT') || type.includes('CREDIT')) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (type.includes('WITHDRAW') || type.includes('DEBIT')) return 'text-primary bg-primary/10 border-primary/20';
    return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <Wallet className="w-10 h-10 text-primary not-italic" />
            Financial Core
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Immutable system ledger & transaction sequence</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 p-1.5 rounded-2xl border border-white/10">
            <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl hover:bg-white/5 disabled:opacity-20 transition-all"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-black uppercase tracking-widest px-4 tabular-nums">Page {page} / {pagination?.pages || 1}</span>
            <button
                onClick={() => setPage(p => p + 1)}
                disabled={page >= (pagination?.pages || 1)}
                className="p-2.5 rounded-xl hover:bg-white/5 disabled:opacity-20 transition-all"
            >
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
      </div>

      <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full text-left">
                  <thead>
                      <tr className="border-b border-white/5 bg-white/[0.01]">
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Entity</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Protocol Type</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Sequence ID</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Amount</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 text-right">Timestamp</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                      {loading ? (
                          <tr>
                              <td colSpan={5} className="px-8 py-20 text-center">
                                  <RefreshCw className="w-8 h-8 animate-spin text-primary/20 mx-auto" />
                              </td>
                          </tr>
                      ) : items.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="px-8 py-20 text-center opacity-20 uppercase font-black tracking-widest text-xs italic">
                                  Ledger isolated: No financial movements detected
                              </td>
                          </tr>
                      ) : (
                          items.map((item) => (
                              <tr key={item.id} className="group hover:bg-white/[0.01] transition-colors">
                                  <td className="px-8 py-6">
                                      <div className="flex flex-col">
                                          <span className="text-xs font-black text-white group-hover:text-primary transition-colors uppercase italic">{item.user?.username || 'Core Protocol'}</span>
                                          <span className="text-[10px] font-bold text-white/20 uppercase tracking-tighter">{item.user?.email}</span>
                                      </div>
                                  </td>
                                  <td className="px-8 py-6">
                                      <Badge variant="outline" className={cn("text-[9px] font-black italic uppercase", getTypeStyle(item.type))}>
                                          {item.type}
                                      </Badge>
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-tighter tabular-nums">{item.referenceId}</span>
                                  </td>
                                  <td className="px-8 py-6">
                                      <div className="flex items-center gap-2">
                                          {item.amount > 0 ? <TrendingUp className="w-3 h-3 text-emerald-500" /> : <TrendingDown className="w-3 h-3 text-primary" />}
                                          <span className={cn(
                                              "text-sm font-black tabular-nums italic",
                                              item.amount > 0 ? "text-emerald-500" : "text-primary"
                                          )}>
                                              {item.amount > 0 ? '+' : ''}{Number(item.amount).toLocaleString()} USDT
                                          </span>
                                      </div>
                                  </td>
                                  <td className="px-8 py-6 text-right">
                                      <div className="flex flex-col items-end">
                                          <span className="text-[10px] font-black tabular-nums text-white/20 uppercase">{new Date(item.createdAt).toLocaleTimeString()}</span>
                                          <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest">{new Date(item.createdAt).toLocaleDateString()}</span>
                                      </div>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </Card>
    </div>
  );
}
