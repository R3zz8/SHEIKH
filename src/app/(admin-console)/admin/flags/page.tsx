'use client';

import React, { useState, useEffect } from 'react';
import {
  Flag,
  Zap,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Power,
  Layers,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const DEFAULT_FLAGS = [
  { name: 'mining_enabled', description: 'Enable the 3D Mining operational core' },
  { name: 'investments_enabled', description: 'Enable liquidity pool and asset placement' },
  { name: 'withdrawals_enabled', description: 'Allow external liquidation of available assets' },
  { name: 'referral_enabled', description: 'Activate the network expansion reward protocol' },
  { name: 'registration_enabled', description: 'Permit new entity entry into the system' },
  { name: 'rewards_enabled', description: 'Enable automated loyalty yield distribution' },
  { name: 'maintenance_mode', description: 'Restrict all operations to administrative nodes' },
];

export default function FeatureFlagsPage() {
  const [loading, setLoading] = useState(true);
  const [flags, setFlags] = useState<any[]>([]);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    try {
      const res = await fetch('/api/admin/flags');
      const data = await res.json();
      if (data.success) {
        setFlags(data.flags);
      }
    } catch (err) {
      toast.error('Flag state synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleFlag = async (name: string, currentStatus: boolean, description: string) => {
    setUpdating(name);
    try {
      const res = await fetch('/api/admin/flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, isEnabled: !currentStatus, description })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Flag protocol updated: ${name}`);
        fetchFlags();
      }
    } catch (err) {
      toast.error('Flag transition failure');
    } finally {
      setUpdating(null);
    }
  };

  const getFlagStatus = (name: string) => flags.find(f => f.name === name)?.isEnabled ?? false;

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><RefreshCw className="animate-spin text-primary/20 w-12 h-12" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
          <Flag className="w-10 h-10 text-primary not-italic" />
          Feature Gates
        </h1>
        <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Runtime capability management & protocol toggles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEFAULT_FLAGS.map((f, i) => {
          const isActive = getFlagStatus(f.name);
          return (
            <Card key={i} className={cn(
                "bg-[#090909] border-white/5 rounded-[32px] overflow-hidden group hover:border-white/10 transition-all",
                isActive ? "ring-1 ring-emerald-500/20" : "opacity-60"
            )}>
              <CardHeader className="p-6 pb-2">
                <div className="flex justify-between items-start">
                    <div className={cn(
                        "p-3 rounded-2xl bg-white/5 border border-white/10 transition-colors",
                        isActive && "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                    )}>
                        <Zap className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className={cn(
                        "text-[8px] font-black uppercase tracking-widest border-white/5",
                        isActive ? "text-emerald-500 border-emerald-500/10" : "text-white/20"
                    )}>
                        {isActive ? 'Active' : 'Standby'}
                    </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <h3 className="text-sm font-black uppercase tracking-tight text-white mb-1 group-hover:text-primary transition-colors italic">{f.name.replace(/_/g, ' ')}</h3>
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-wide leading-relaxed mb-6">{f.description}</p>

                <button
                    onClick={() => toggleFlag(f.name, isActive, f.description)}
                    disabled={updating === f.name}
                    className={cn(
                        "w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all text-[10px] font-black uppercase tracking-widest",
                        isActive
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white"
                            : "bg-white/5 text-white/40 border border-white/10 hover:bg-white/10 hover:text-white"
                    )}
                >
                    {updating === f.name ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Power className="w-3 h-3" />}
                    {isActive ? 'Deactivate Protocol' : 'Initialize Protocol'}
                </button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="bg-[#090909] border border-white/5 p-8 rounded-[40px] flex items-center justify-between">
          <div className="flex items-center gap-6">
              <div className="p-4 bg-primary/10 rounded-2xl">
                  <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <div>
                  <h3 className="text-xl font-black uppercase italic text-white tracking-tight">Authoritative Override</h3>
                  <p className="text-sm text-white/40 font-bold uppercase tracking-widest">Global kill-switch for critical infrastructure</p>
              </div>
          </div>
          <button className="px-8 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-[0.2em] italic text-xs hover:scale-105 transition-all shadow-2xl shadow-primary/40">
              Emergency Shutdown
          </button>
      </div>
    </div>
  );
}
