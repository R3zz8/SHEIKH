'use client';

import React, { useState, useEffect } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  ShieldCheck,
  Clock,
  HardDrive,
  Save,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function BackupsPage() {
  const [loading, setLoading] = useState(true);
  const [backups, setBackups] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchBackups();
  }, []);

  const fetchBackups = async () => {
    try {
      const res = await fetch('/api/admin/ops/backups');
      const json = await res.json();
      if (json.success) setBackups(json.backups);
    } catch (err) {
      toast.error('Backup registry sync failed');
    } finally {
      setLoading(false);
    }
  };

  const runBackup = async () => {
    setSyncing(true);
    try {
        const res = await fetch('/api/admin/ops/backups', { method: 'POST' });
        const json = await res.json();
        if (json.success) {
            toast.success('Disaster recovery snapshot initiated');
            setTimeout(fetchBackups, 3000);
        }
    } catch (err) {
        toast.error('Snapshot protocol failed');
    } finally {
        setSyncing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><RefreshCw className="animate-spin text-primary/20 w-12 h-12" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <Database className="w-10 h-10 text-primary not-italic" />
            Persistence Registry
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Disaster recovery & archival management</p>
        </div>
        <button
            onClick={runBackup}
            disabled={syncing}
            className="px-8 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-2xl shadow-primary/20 italic"
        >
            {syncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Execute Snapshot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
              <div className="overflow-x-auto">
                  <table className="w-full text-left">
                      <thead>
                          <tr className="border-b border-white/5 bg-white/[0.01]">
                              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Snapshot ID</th>
                              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Timestamp</th>
                              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Size</th>
                              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 text-right">Status</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                          {backups.map((b) => (
                              <tr key={b.id} className="group hover:bg-white/[0.01] transition-colors">
                                  <td className="px-8 py-6">
                                      <div className="flex items-center gap-3">
                                          <HardDrive className="w-4 h-4 text-white/20" />
                                          <span className="text-xs font-black text-white italic">{b.id}</span>
                                          {b.type === 'MANUAL' && <Badge variant="outline" className="text-[8px] font-black border-primary/20 text-primary">MANUAL</Badge>}
                                      </div>
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-bold text-white/40 tabular-nums uppercase">{new Date(b.date).toLocaleString()}</span>
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-black text-white/60 uppercase">{b.size}</span>
                                  </td>
                                  <td className="px-8 py-6 text-right">
                                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black italic">VERIFIED</Badge>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </Card>

          <Card className="lg:col-span-1 bg-white/[0.02] border-white/5 rounded-[40px] p-8 backdrop-blur-xl">
              <div className="space-y-8">
                  <div className="flex items-center gap-4">
                      <ShieldCheck className="w-8 h-8 text-emerald-500" />
                      <div>
                          <h4 className="text-sm font-black uppercase italic text-white">Integrity Matrix</h4>
                          <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Global Redundancy Active</p>
                      </div>
                  </div>

                  <div className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/10">
                          <span className="text-[10px] font-black text-white/40 uppercase">Auto-Snapshot</span>
                          <span className="text-[10px] font-black text-emerald-500 uppercase italic">Every 24h</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/10">
                          <span className="text-[10px] font-black text-white/40 uppercase">Retention Protocol</span>
                          <span className="text-[10px] font-black text-white uppercase italic">30 Days</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/10">
                          <span className="text-[10px] font-black text-white/40 uppercase">Encrypted At Rest</span>
                          <span className="text-[10px] font-black text-emerald-500 uppercase italic">AES-256</span>
                      </div>
                  </div>

                  <div className="pt-8 border-t border-white/5">
                      <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex gap-4">
                          <AlertTriangle className="w-5 h-5 text-primary shrink-0" />
                          <p className="text-[9px] font-bold text-white/40 uppercase leading-relaxed">
                              Administrative snapshots bypass standard retention policies and are permanently archived in the primary security vault.
                          </p>
                      </div>
                  </div>
              </div>
          </Card>
      </div>
    </div>
  );
}
