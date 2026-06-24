'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  ShieldAlert,
  Wallet,
  ArrowUpRight,
  UserPlus,
  AlertTriangle,
  Info,
  CheckCircle2,
  RefreshCw,
  Trash2,
  MailOpen
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function NotificationCenterPage() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Polling for real-time alerts
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/admin/notifications');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      toast.error('Alert stream synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id: string) => {
    try {
      await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'MARK_READ' })
      });
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to update alert state');
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MARK_ALL_READ' })
      });
      fetchNotifications();
      toast.success('System clear: All alerts acknowledged');
    } catch (err) {
      toast.error('Batch update failed');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT': return <Wallet className="w-5 h-5 text-emerald-500" />;
      case 'WITHDRAWAL_REQUEST': return <ArrowUpRight className="w-5 h-5 text-primary" />;
      case 'KYC_SUBMISSION': return <ShieldAlert className="w-5 h-5 text-blue-500" />;
      case 'SECURITY_ALERT': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'SYSTEM_ERROR': return <Trash2 className="w-5 h-5 text-primary" />;
      case 'NEW_USER': return <UserPlus className="w-5 h-5 text-white/60" />;
      default: return <Info className="w-5 h-5 text-white/20" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <Badge className="bg-primary/20 text-primary border-primary/20 font-black px-3">Critical</Badge>;
      case 'WARNING': return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/20 font-black px-3">Warning</Badge>;
      default: return <Badge variant="outline" className="text-white/20 border-white/5 font-black px-3">Info</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <Bell className="w-10 h-10 text-primary not-italic" />
            Intelligence Stream
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Real-time system events & security telemetry</p>
        </div>
        <button
            onClick={markAllRead}
            className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2 group"
        >
            <MailOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Acknowledge All
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading && notifications.length === 0 ? (
            <div className="flex items-center justify-center h-[40vh]">
                <RefreshCw className="w-12 h-12 animate-spin text-primary/30" />
            </div>
        ) : notifications.length === 0 ? (
            <Card className="bg-[#090909] border-white/5 rounded-[40px] p-20 text-center border-dashed border-2">
                <div className="opacity-20">
                    <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
                    <p className="font-black uppercase tracking-[0.4em] text-xs italic">All systems nominal. No pending alerts.</p>
                </div>
            </Card>
        ) : (
            notifications.map((n) => (
                <Card
                    key={n.id}
                    className={cn(
                        "bg-[#090909] border-white/5 rounded-[32px] overflow-hidden group hover:border-white/10 transition-all relative",
                        !n.isRead && "ring-1 ring-primary/20 bg-primary/[0.02]"
                    )}
                >
                    <div className="flex items-center p-6 gap-6">
                        <div className={cn(
                            "p-4 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform",
                            !n.isRead && "bg-primary/10 border-primary/20"
                        )}>
                            {getIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="font-black text-sm uppercase italic tracking-tight text-white">{n.title}</h3>
                                {getSeverityBadge(n.severity)}
                                {!n.isRead && <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,6,10,1)]" />}
                            </div>
                            <p className="text-[11px] text-white/40 font-bold uppercase tracking-wide truncate">{n.message}</p>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right hidden sm:block">
                                <p className="text-[10px] font-black tabular-nums text-white/20 uppercase">{new Date(n.createdAt).toLocaleTimeString()}</p>
                                <p className="text-[8px] font-bold text-white/10 uppercase tracking-widest">{new Date(n.createdAt).toLocaleDateString()}</p>
                            </div>
                            {!n.isRead && (
                                <button
                                    onClick={() => markRead(n.id)}
                                    className="p-3 bg-primary text-white rounded-xl hover:scale-105 transition-all shadow-lg shadow-primary/20"
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </Card>
            ))
        )}
      </div>
    </div>
  );
}
