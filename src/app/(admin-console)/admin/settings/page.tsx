'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldCheck,
  Layers,
  Zap,
  AlertTriangle,
  Save,
  RefreshCw,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [settings, setSettings] = useState<any[]>([]);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (err) {
      toast.error('Failed to synchronize global configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (key: string, value: any) => {
    setSaving(key);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value, reason: 'Manual admin override' })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`${key} updated successfully`);
        fetchSettings();
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch (err) {
      toast.error('Network error during configuration update');
    } finally {
      setSaving(null);
    }
  };

  const getSetting = (key: string) => settings.find(s => s.key === key)?.value;

  if (loading) {
    return (
        <div className="flex items-center justify-center h-[60vh]">
            <RefreshCw className="w-12 h-12 animate-spin text-primary/30" />
        </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
          <Settings className="w-10 h-10 text-primary not-italic" />
          System Configuration
        </h1>
        <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Global platform parameters & security gates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Security & Access */}
        <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
            <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-4">
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                    <div>
                        <CardTitle className="text-lg font-black uppercase italic text-white">Security Gates</CardTitle>
                        <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Global access control</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex flex-col">
                        <span className="text-sm font-black uppercase">Maintenance Mode</span>
                        <span className="text-[10px] text-white/40 uppercase font-bold">Restrict platform to administrators only</span>
                    </div>
                    <button
                        onClick={() => handleUpdate('maintenance_mode', getSetting('maintenance_mode') === 'true' ? 'false' : 'true')}
                        disabled={saving === 'maintenance_mode'}
                        className={cn(
                            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            getSetting('maintenance_mode') === 'true'
                                ? "bg-primary text-white"
                                : "bg-white/5 text-white/40 hover:bg-white/10"
                        )}
                    >
                        {saving === 'maintenance_mode' ? 'Processing...' : (getSetting('maintenance_mode') === 'true' ? 'Active' : 'Disabled')}
                    </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex flex-col">
                        <span className="text-sm font-black uppercase">Registration Gate</span>
                        <span className="text-[10px] text-white/40 uppercase font-bold">Allow new entities to join the platform</span>
                    </div>
                    <button
                        onClick={() => handleUpdate('allow_registration', getSetting('allow_registration') === 'false' ? 'true' : 'false')}
                        disabled={saving === 'allow_registration'}
                        className={cn(
                            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            getSetting('allow_registration') !== 'false'
                                ? "bg-emerald-500 text-white"
                                : "bg-primary/20 text-primary"
                        )}
                    >
                        {saving === 'allow_registration' ? 'Processing...' : (getSetting('allow_registration') !== 'false' ? 'Open' : 'Locked')}
                    </button>
                </div>
            </CardContent>
        </Card>

        {/* Financial Logic */}
        <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
            <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-4">
                    <Zap className="w-6 h-6 text-primary" />
                    <div>
                        <CardTitle className="text-lg font-black uppercase italic text-white">Financial Logic</CardTitle>
                        <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Immutable & configurable coefficients</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex flex-col">
                        <span className="text-sm font-black uppercase flex items-center gap-2">
                            Referral Reward
                            <Lock className="w-3 h-3 text-white/20" />
                        </span>
                        <span className="text-[10px] text-white/40 uppercase font-bold">Standard Network Commission</span>
                    </div>
                    <Badge className="bg-white/5 border-white/10 text-white/60 font-black px-4 py-2 rounded-lg">10% FIXED</Badge>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Minimum Withdrawal ($)</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            defaultValue={getSetting('min_withdrawal') || '50'}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-primary/50 transition-colors"
                            id="min_withdrawal_input"
                        />
                        <button
                            onClick={() => handleUpdate('min_withdrawal', (document.getElementById('min_withdrawal_input') as HTMLInputElement).value)}
                            className="p-3 bg-primary/10 text-primary border border-primary/20 rounded-xl hover:bg-primary transition-all hover:text-white"
                        >
                            <Save className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>

      <div className="bg-primary/5 border border-primary/10 p-8 rounded-[40px] flex items-start gap-6">
          <div className="p-4 bg-primary/10 rounded-2xl">
              <AlertTriangle className="w-8 h-8 text-primary" />
          </div>
          <div>
              <h3 className="text-xl font-black uppercase italic tracking-tight text-white mb-2">Protocol Override Notice</h3>
              <p className="text-sm text-white/60 leading-relaxed max-w-2xl">
                  Modifying global configuration parameters has immediate system-wide effects. Every change is logged in the immutable Audit Registry with your operator ID and timestamp. Ensure you have proper authorization before proceeding with critical gate adjustments.
              </p>
          </div>
      </div>
    </div>
  );
}
