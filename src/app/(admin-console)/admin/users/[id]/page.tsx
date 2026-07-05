'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Shield,
  Wallet,
  History,
  Activity,
  Smartphone,
  Globe,
  CheckCircle2,
  AlertCircle,
  Lock,
  RefreshCw,
  Users,
  Download,
  Terminal,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, CardDescription, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { toast } from 'sonner';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function UserProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const [userRes, refRes] = await Promise.all([
          fetch(`/api/admin/users/${id}`),
          fetch(`/api/admin/users/${id}/referrals`)
      ]);
      const userData = await userRes.json();
      const refData = await refRes.json();

      if (userData.success) {
        setUser(userData.user);
      }
      if (refData.success) {
          setReferrals(refData.referrals);
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  const handleExport = () => {
      window.open(`/api/admin/users/${id}/export`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <RefreshCw className="w-12 h-12 animate-spin text-primary/30" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <Link href="/admin/users" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-primary transition-colors group w-fit">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Registry
          </Link>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center font-black text-3xl text-white/60 border border-white/5 shadow-2xl relative">
              {user.firstName?.[0] || user.email[0].toUpperCase()}
              <div className="absolute -bottom-2 -right-2 p-2 rounded-2xl bg-[#090909] border border-white/10">
                <Shield className="w-4 h-4 text-primary" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-black tracking-tighter uppercase italic">{user.firstName} {user.lastName}</h1>
                <Badge className="bg-primary/10 text-primary border-primary/20 font-black text-[10px] px-3 py-1">LVL: {user.role}</Badge>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <p className="font-mono text-sm text-white/40">{user.email}</p>
                <div className="w-1 h-1 rounded-full bg-white/10" />
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">ID: {user.id}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-white/10 bg-white/5 font-black uppercase tracking-widest text-[10px]" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <Button className="h-12 px-8 rounded-2xl bg-primary hover:bg-primary/90 font-black uppercase tracking-widest text-[10px] shadow-[0_0_20px_rgba(255,6,10,0.3)]">
            Authorization Override
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-white/5 border border-white/10 p-1.5 rounded-[24px] h-14 w-full md:w-auto overflow-x-auto no-scrollbar justify-start">
            <TabsTrigger value="overview" className="rounded-2xl px-6 font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-primary data-[state=active]:text-white h-full transition-all">Overview</TabsTrigger>
            <TabsTrigger value="financials" className="rounded-2xl px-6 font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-primary data-[state=active]:text-white h-full transition-all">Financials</TabsTrigger>
            <TabsTrigger value="referrals" className="rounded-2xl px-6 font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-primary data-[state=active]:text-white h-full transition-all">Network Tree</TabsTrigger>
            <TabsTrigger value="security" className="rounded-2xl px-6 font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-primary data-[state=active]:text-white h-full transition-all">Security & Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-in fade-in duration-500">
            {/* Asset Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                { label: 'Available Balance', value: `$${Number(user.availableBalance).toLocaleString()}`, icon: Wallet, color: 'text-emerald-500', sub: 'Liquid' },
                { label: 'Locked Balance', value: `$${Number(user.lockedBalance).toLocaleString()}`, icon: Lock, color: 'text-amber-500', sub: 'Escrow' },
                { label: 'Total Value', value: `$${Number(user.balance).toLocaleString()}`, icon: Activity, color: 'text-primary', sub: 'Aggregate' },
                { label: 'Network Reach', value: `${referrals.length} Nodes`, icon: Users, color: 'text-blue-500', sub: 'Referrals' }
                ].map((asset, i) => (
                <Card key={i} className="bg-white/[0.02] border-white/5 rounded-[32px] overflow-hidden group">
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div className={`p-2.5 rounded-2xl bg-white/5 border border-white/10 ${asset.color}`}>
                                <asset.icon className="w-5 h-5" />
                            </div>
                            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-white/10 text-white/30 italic">{asset.sub}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col">
                            <span className="text-2xl font-black tracking-tighter tabular-nums">{asset.value}</span>
                            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">{asset.label}</span>
                        </div>
                    </CardContent>
                </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Identity & Access Card */}
                <Card className="lg:col-span-1 bg-black/40 border border-white/5 rounded-[40px] overflow-hidden backdrop-blur-xl">
                    <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                        <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-3">
                            <Shield className="w-4 h-4 text-primary" />
                            Security Clearance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-white/5">
                            <div className="p-8 flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white/20 block">Protocol Access</span>
                                    <span className="text-sm font-bold uppercase">{user.disabled ? 'SUSPENDED' : 'AUTHORIZED'}</span>
                                </div>
                                <div className={cn(
                                    "w-3 h-3 rounded-full shadow-[0_0_12px_rgba(0,0,0,0.5)]",
                                    user.disabled ? "bg-primary animate-pulse" : "bg-emerald-500 animate-pulse shadow-emerald-500/50"
                                )} />
                            </div>
                            <div className="p-8 flex items-center justify-between">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white/20 block">Verification Status</span>
                                    <span className="text-sm font-bold uppercase">{user.emailVerified ? 'LEVEL 1 VERIFIED' : 'PENDING VERIFICATION'}</span>
                                </div>
                                {user.emailVerified ? <CheckCircle2 className="text-emerald-500 w-6 h-6" /> : <AlertCircle className="text-amber-500 w-6 h-6" />}
                            </div>
                            <div className="p-8 space-y-6">
                                <span className="text-[10px] font-black uppercase tracking-widest text-white/20 block">Last Known Origin</span>
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                                        <Globe className="w-4 h-4 text-white/40" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-mono font-bold text-white/80">192.168.1.1</span>
                                        <span className="text-[9px] text-white/20 uppercase font-black">Secure IP Hash</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                                        <Smartphone className="w-4 h-4 text-white/40" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-white/80 truncate max-w-[150px]">Desktop / MacOS 14.2</span>
                                        <span className="text-[9px] text-white/20 uppercase font-black">Authorized Environment</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Ledger Stream Card */}
                <Card className="lg:col-span-2 bg-white/[0.02] border border-white/5 rounded-[40px] overflow-hidden backdrop-blur-xl">
                    <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between bg-white/[0.01]">
                        <div className="flex items-center gap-4">
                            <History className="w-5 h-5 text-primary" />
                            <div>
                                <CardTitle className="text-xs font-black uppercase tracking-[0.2em]">Ledger Stream</CardTitle>
                                <CardDescription className="text-[9px] font-bold text-white/20 uppercase">Recent immutable records</CardDescription>
                            </div>
                        </div>
                        <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-white/30 hover:text-white">View Full History</Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b border-white/5">
                                    <tr>
                                        <th className="py-5 px-8 text-[9px] font-black uppercase tracking-widest text-white/20">Protocol</th>
                                        <th className="py-5 px-8 text-[9px] font-black uppercase tracking-widest text-white/20">Delta</th>
                                        <th className="py-5 px-8 text-[9px] font-black uppercase tracking-widest text-white/20">Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {user.balanceLedger?.map((entry: any) => (
                                        <tr key={entry.id} className="hover:bg-white/[0.01] transition-colors group">
                                            <td className="py-6 px-8">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black uppercase tracking-tight group-hover:text-primary transition-colors italic">{entry.type}</span>
                                                    <span className="text-[10px] text-white/20 font-bold truncate max-w-[200px] mt-0.5">{entry.description}</span>
                                                </div>
                                            </td>
                                            <td className="py-6 px-8">
                                                <span className={cn(
                                                    "text-sm font-black tabular-nums tracking-tighter",
                                                    Number(entry.amount) >= 0 ? "text-emerald-500" : "text-primary"
                                                )}>
                                                    {Number(entry.amount) >= 0 ? '+' : ''}{Number(entry.amount).toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="py-6 px-8">
                                                <span className="text-[10px] font-mono text-white/20 uppercase">{new Date(entry.createdAt).toLocaleDateString()}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-8 animate-in fade-in duration-500">
            <Card className="bg-white/[0.02] border-white/5 rounded-[40px] overflow-hidden">
                <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                    <div className="flex items-center gap-4">
                        <Users className="w-6 h-6 text-primary" />
                        <div>
                            <CardTitle className="text-lg font-black uppercase tracking-tight italic">Referral Program Tree</CardTitle>
                            <CardDescription className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Downline entities & network performance</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-8">
                        {referrals.map((ref) => (
                            <div key={ref.id} className="p-6 rounded-[32px] bg-white/5 border border-white/5 hover:border-primary/20 transition-all group relative overflow-hidden">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center font-black text-white/30 border border-white/10 group-hover:border-primary/30 transition-colors">
                                        {ref.firstName?.[0] || 'U'}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-black uppercase tracking-tight group-hover:text-primary transition-colors">{ref.firstName} {ref.lastName}</span>
                                        <span className="text-[10px] font-mono text-white/20 uppercase tracking-tight">{ref.email}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-white/20 uppercase">AUM Contribution</span>
                                        <span className="text-sm font-black text-emerald-500">${Number(ref.balance).toLocaleString()}</span>
                                    </div>
                                    <Link href={`/admin/users/${ref.id}`} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                        <ChevronRight className="w-4 h-4 text-white/40" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                        {referrals.length === 0 && (
                            <div className="col-span-full py-20 text-center opacity-10">
                                <Users className="w-20 h-20 mx-auto mb-4" />
                                <p className="font-black uppercase tracking-[0.4em] text-xs">No Downline Nodes Detected</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
