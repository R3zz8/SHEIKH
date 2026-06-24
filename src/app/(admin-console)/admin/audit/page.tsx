'use client';

import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  User,
  Monitor,
  Globe,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Database,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function AuditLogPage() {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/audit?page=${page}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setPagination(data.pagination);
      }
    } catch (err) {
      toast.error('Audit registry sync failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <History className="w-10 h-10 text-primary not-italic" />
            Audit Registry
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Immutable administrative action sequence</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 p-1.5 rounded-2xl border border-white/10">
            <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl hover:bg-white/5 disabled:opacity-20 transition-all"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-black uppercase tracking-widest px-4 tabular-nums">Sequence {page} / {pagination?.pages || 1}</span>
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
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Operator</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Protocol / Action</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Target</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Delta</th>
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
                      ) : logs.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="px-8 py-20 text-center opacity-20 uppercase font-black tracking-widest text-xs italic">
                                  Registry empty: No actions recorded
                              </td>
                          </tr>
                      ) : (
                          logs.map((log) => (
                              <tr key={log.id} className="group hover:bg-white/[0.01] transition-colors">
                                  <td className="px-8 py-6">
                                      <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-primary/30 transition-colors">
                                              <User className="w-4 h-4 text-white/40 group-hover:text-primary" />
                                          </div>
                                          <div className="flex flex-col">
                                              <span className="text-xs font-black text-white uppercase italic">{log.user?.username || 'System Core'}</span>
                                              <span className="text-[9px] font-bold text-white/20 tabular-nums uppercase">{log.ip}</span>
                                          </div>
                                      </div>
                                  </td>
                                  <td className="px-8 py-6">
                                      <Badge variant="outline" className="text-[9px] font-black border-white/10 bg-white/5 text-white/60 italic uppercase">{log.action}</Badge>
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-tighter tabular-nums">{log.targetId || 'N/A'}</span>
                                  </td>
                                  <td className="px-8 py-6">
                                      <div className="flex items-center gap-2">
                                          <span className="text-[9px] font-black text-white/20 uppercase line-through truncate max-w-[80px]">{String(log.previousValue || 'INIT')}</span>
                                          <ArrowRight className="w-3 h-3 text-primary/40 shrink-0" />
                                          <span className="text-[9px] font-black text-emerald-500 uppercase truncate max-w-[80px]">{String(log.newValue || 'NONE')}</span>
                                      </div>
                                  </td>
                                  <td className="px-8 py-6 text-right">
                                      <div className="flex flex-col items-end">
                                          <span className="text-[10px] font-black tabular-nums text-white/20 uppercase">{new Date(log.createdAt).toLocaleTimeString()}</span>
                                          <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest">{new Date(log.createdAt).toLocaleDateString()}</span>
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
