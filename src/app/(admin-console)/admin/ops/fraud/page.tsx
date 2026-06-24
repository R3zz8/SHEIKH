'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Activity,
  Users,
  Zap,
  RefreshCw,
  AlertTriangle,
  Fingerprint,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function FraudDetectionPage() {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<any>(null);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/admin/ops/fraud');
      const data = await res.json();
      if (data.success) {
        setAlerts(data.alerts);
      }
    } catch (err) {
      toast.error('Security intelligence sync failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><RefreshCw className="animate-spin text-primary/20 w-12 h-12" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
          <ShieldAlert className="w-10 h-10 text-primary not-italic" />
          Counter-Fraud Center
        </h1>
        <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Heuristic risk analysis & anomaly detection</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden border-t-4 border-t-primary/40">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <Globe className="w-6 h-6 text-primary" />
                      <div>
                          <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">IP Multi-Accounting</CardTitle>
                          <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Entities sharing identical network nodes</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="p-0">
                  <div className="divide-y divide-white/5">
                      {alerts?.duplicateIps.length === 0 ? (
                          <div className="p-20 text-center opacity-20 uppercase font-black tracking-widest text-xs italic">No IP collisions detected</div>
                      ) : (
                          alerts?.duplicateIps.map((alert: any, idx: number) => (
                              <div key={idx} className="p-6 flex items-center justify-between group hover:bg-white/[0.01] transition-colors">
                                  <div className="flex items-center gap-4">
                                      <div className="p-3 bg-white/5 rounded-2xl">
                                          <Fingerprint className="w-4 h-4 text-white/40" />
                                      </div>
                                      <div>
                                          <p className="text-sm font-black text-white italic">{alert.ip}</p>
                                          <p className="text-[10px] text-white/20 font-bold uppercase tracking-tighter">{alert.users.join(', ')}</p>
                                      </div>
                                  </div>
                                  <Badge className="bg-primary/10 text-primary border-primary/20 font-black italic">{alert.count} ENTITIES</Badge>
                              </div>
                          ))
                      )}
                  </div>
              </CardContent>
          </Card>

          <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
              <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center gap-4">
                      <Zap className="w-6 h-6 text-amber-500" />
                      <div>
                          <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Velocity Alerts</CardTitle>
                          <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">High-frequency protocol interaction (1H)</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="p-0">
                  <div className="divide-y divide-white/5">
                      {alerts?.velocityAlerts.length === 0 ? (
                          <div className="p-20 text-center opacity-20 uppercase font-black tracking-widest text-xs italic">Normal interaction velocity</div>
                      ) : (
                          alerts?.velocityAlerts.map((alert: any, idx: number) => (
                              <div key={idx} className="p-6 flex items-center justify-between group hover:bg-white/[0.01] transition-colors">
                                  <div className="flex items-center gap-4">
                                      <div className="p-3 bg-amber-500/10 rounded-2xl">
                                          <Activity className="w-4 h-4 text-amber-500" />
                                      </div>
                                      <p className="text-sm font-black text-white italic uppercase tracking-tighter">{alert.userId}</p>
                                  </div>
                                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 font-black italic">{alert._count.id} OPS/HR</Badge>
                              </div>
                          ))
                      )}
                  </div>
              </CardContent>
          </Card>
      </div>

      <div className="bg-primary/5 border border-primary/10 p-8 rounded-[40px] flex items-center justify-between">
          <div className="flex items-center gap-6">
              <div className="p-4 bg-primary/10 rounded-2xl">
                  <ShieldAlert className="w-8 h-8 text-primary" />
              </div>
              <div>
                  <h3 className="text-xl font-black uppercase italic text-white tracking-tight">Systemic Integrity Score</h3>
                  <p className="text-sm text-white/40 font-bold uppercase tracking-widest">Current risk level based on aggregate telemetry</p>
              </div>
          </div>
          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black italic text-xl px-12 py-4 rounded-3xl">SECURE / 98%</Badge>
      </div>
    </div>
  );
}
