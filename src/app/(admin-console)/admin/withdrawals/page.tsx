'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Textarea
} from '@/components/ui';
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldAlert,
  RefreshCw,
  Wallet,
  ArrowUpRight,
  User as UserIcon,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Enterprise Admin Withdrawal Management Dashboard
 */
export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWd, setSelectedWd] = useState<any>(null);
  const [txId, setTxId] = useState('');
  const [notes, setNotes] = useState('');
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/withdrawals');
      const data = await res.json();
      if (data.success) setWithdrawals(data.withdrawals);
    } catch (err) {
      toast.error('Failed to fetch withdrawal registry');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!txId) {
        toast.error('TXID is required for on-chain verification');
        return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/withdrawals/${selectedWd.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txId, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success('Withdrawal finalized and ledger closed');
      setIsApproveOpen(false);
      fetchWithdrawals();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!notes) {
        toast.error('Audit requires a rejection reason');
        return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/withdrawals/${selectedWd.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success('Withdrawal rejected. Funds restored to user balance.');
      setIsRejectOpen(false);
      fetchWithdrawals();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const filteredWithdrawals = withdrawals.filter(wd =>
    wd.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    wd.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 font-bold px-3 py-1">PENDING</Badge>;
      case 'COMPLETED': return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-bold px-3 py-1">COMPLETED</Badge>;
      case 'REJECTED': return <Badge variant="destructive" className="font-bold px-3 py-1">REJECTED</Badge>;
      default: return <Badge variant="secondary" className="font-bold px-3 py-1">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <ShieldAlert className="w-10 h-10 text-primary not-italic" />
            Liquidation Hub
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">Financial Oversight & Asset Liquidation Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="relative w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <Input
                    placeholder="Search by identity or address..."
                    className="pl-12 h-12 bg-white/5 border-white/10 rounded-2xl focus:ring-primary/20 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-white/10 bg-white/5" onClick={fetchWithdrawals} disabled={loading}>
                <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Pending Queue', val: withdrawals.filter(w => w.status === 'PENDING').length, sub: 'Requires Review' },
          { label: 'Liquidity at Risk', val: `${withdrawals.filter(w => w.status === 'PENDING').reduce((acc, w) => acc + Number(w.amount), 0).toLocaleString()} USDT`, sub: 'In Escrow' },
          { label: 'Finalized Today', val: withdrawals.filter(w => w.status === 'COMPLETED' && new Date(w.updatedAt).toDateString() === new Date().toDateString()).length, sub: 'On-chain' },
          { label: 'Manual Approval', val: 'Active', sub: 'Hardened Mode', icon: ShieldAlert, color: 'text-primary' }
        ].map((stat, i) => (
            <Card key={i} className="bg-white/[0.02] border-white/5 rounded-[32px] overflow-hidden group">
                <CardHeader className="pb-2">
                    <CardDescription className="text-[10px] uppercase font-black tracking-widest flex items-center justify-between text-white/30">
                        {stat.label}
                        {stat.icon && <stat.icon className={cn("w-4 h-4", stat.color)} />}
                    </CardDescription>
                    <CardTitle className={cn("text-3xl font-black", stat.color || '')}>{stat.val}</CardTitle>
                    <p className="text-[9px] font-bold text-white/20 uppercase mt-1">{stat.sub}</p>
                </CardHeader>
                <div className="h-1 w-full bg-primary/20 group-hover:bg-primary transition-colors" />
            </Card>
        ))}
      </div>

      <Card className="bg-black/40 border border-white/5 rounded-[32px] overflow-hidden backdrop-blur-xl shadow-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent bg-white/[0.03]">
                  <TableHead className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">User Identity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Value (USDT)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">On-Chain Target</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Status</TableHead>
                  <TableHead className="text-right py-6 px-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-20">
                            <RefreshCw className="w-12 h-12 animate-spin mx-auto text-primary/30 mb-4" />
                            <p className="font-black text-[10px] uppercase tracking-widest text-white/20">Syncing Ledger Registry...</p>
                        </TableCell>
                    </TableRow>
                ) : filteredWithdrawals.length > 0 ? (
                    filteredWithdrawals.map((wd) => (
                    <TableRow key={wd.id} className="border-white/5 hover:bg-white/[0.01] transition-colors group">
                        <TableCell className="py-6 px-8">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-black text-primary">
                                    {wd.user.firstName?.[0] || 'U'}
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-black text-sm uppercase tracking-tight group-hover:text-primary transition-colors">{wd.user.firstName} {wd.user.lastName}</span>
                                    <span className="text-[10px] text-white/30 font-mono tracking-tighter">{wd.user.email}</span>
                                    <span className="text-[8px] mt-1 font-bold text-white/10 uppercase tracking-widest">{new Date(wd.createdAt).toLocaleString()}</span>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col">
                                <span className="font-black text-xl leading-none tabular-nums tracking-tighter">{Number(wd.amount).toLocaleString()}</span>
                                <span className="text-[9px] font-bold text-white/20 uppercase mt-1.5 tracking-widest">USDT ({wd.currency})</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-1.5">
                                <Badge variant="secondary" className="w-fit text-[9px] font-black uppercase tracking-widest py-0.5 px-2 bg-white/5 border-white/10 text-white/40">{wd.network}</Badge>
                                <div className="flex items-center gap-2 group/addr cursor-pointer" onClick={() => {
                                    navigator.clipboard.writeText(wd.address);
                                    toast.success('Target hash secured');
                                }}>
                                    <code className="text-[10px] font-mono bg-white/5 px-2 py-1 rounded border border-white/5 text-white/40 truncate max-w-[150px]">{wd.address}</code>
                                    <Wallet className="h-3 w-3 text-white/20 group-hover/addr:text-primary transition-colors" />
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(wd.status)}</TableCell>
                        <TableCell className="text-right py-6 px-8">
                            {wd.status === 'PENDING' ? (
                                <div className="flex justify-end gap-3">
                                    <Button size="sm" variant="outline" className="text-[9px] font-black uppercase tracking-widest h-10 px-6 rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
                                            onClick={() => { setSelectedWd(wd); setIsRejectOpen(true); setNotes(''); }}>
                                        Reject
                                    </Button>
                                    <Button size="sm" className="text-[9px] font-black uppercase tracking-widest h-10 px-6 rounded-xl bg-primary hover:bg-primary/90 shadow-[0_0_15px_-5px_rgba(255,6,10,0.5)]"
                                            onClick={() => { setSelectedWd(wd); setIsApproveOpen(true); setTxId(''); setNotes(''); }}>
                                        Authorize
                                    </Button>
                                </div>
                            ) : wd.txId ? (
                                <Button variant="ghost" size="sm" className="text-[9px] font-black uppercase tracking-widest h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10" asChild>
                                    <a href={`https://tronscan.org/#/transaction/${wd.txId}`} target="_blank" rel="noopener noreferrer">
                                        Explorer <ExternalLink className="ml-2 w-3 h-3" />
                                    </a>
                                </Button>
                            ) : (
                                <span className="text-[10px] font-black text-white/10 uppercase tracking-widest italic">Archived</span>
                            )}
                        </TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-24 text-muted-foreground">
                            <ShieldAlert className="w-12 h-12 mx-auto opacity-10 mb-4" />
                            <p className="font-black uppercase tracking-[0.3em] text-xs opacity-20 italic">Audit Registry is Empty</p>
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent className="bg-[#090909] border-white/10 text-white rounded-[40px] sm:max-w-[500px]">
          <DialogHeader>
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <div>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Authorize Liquidation</DialogTitle>
                    <DialogDescription className="text-white/40 font-medium">Confirm manual transfer completion on-chain</DialogDescription>
                </div>
            </div>
          </DialogHeader>
          {selectedWd && (
              <div className="space-y-6 py-6">
                <div className="grid grid-cols-2 gap-4 p-6 bg-white/[0.02] border border-white/5 rounded-[32px]">
                    <div className="space-y-1">
                        <Label className="text-[9px] font-black uppercase tracking-widest text-white/30">Settlement Amount</Label>
                        <div className="font-black text-2xl text-white leading-none tabular-nums">{Number(selectedWd.amount).toFixed(2)} <span className="text-xs font-bold text-white/20">USDT</span></div>
                    </div>
                    <div className="space-y-1 border-l border-white/5 pl-6">
                        <Label className="text-[9px] font-black uppercase tracking-widest text-white/30">Network Protocol</Label>
                        <div className="font-black text-sm uppercase tracking-widest text-emerald-500">{selectedWd.network}</div>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Blockchain Hash (TXID)</Label>
                    <Input placeholder="Paste full hash here..." className="h-14 bg-white/5 border-white/10 rounded-2xl font-mono text-xs focus:ring-emerald-500/20 transition-all" value={txId} onChange={(e) => setTxId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Internal Ledger Commentary</Label>
                    <Textarea placeholder="Optional audit details..." className="bg-white/5 border-white/10 rounded-2xl min-h-[120px] focus:ring-emerald-500/20 transition-all" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
              </div>
          )}
          <DialogFooter className="gap-3">
            <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px]" onClick={() => setIsApproveOpen(false)}>Abort</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 font-black uppercase tracking-widest text-[10px] h-14 px-10 rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.3)]" onClick={handleApprove} disabled={processing}>
                {processing ? <RefreshCw className="w-5 h-5 mr-3 animate-spin" /> : null}
                Commit & Close Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="bg-[#090909] border-white/10 text-white rounded-[40px] sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
                    <XCircle className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Reject Request</DialogTitle>
                    <DialogDescription className="text-white/40 font-medium">Funds will be restored to available balance</DialogDescription>
                </div>
            </div>
          </DialogHeader>
          <div className="space-y-6 py-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Audit Rejection Reason</Label>
                <Textarea placeholder="e.g. Risk check failed, Incorrect address format..." className="bg-white/5 border-white/10 rounded-2xl min-h-[150px] focus:ring-primary/20 transition-all" value={notes} onChange={(e) => setNotes(e.target.value)} required />
              </div>
          </div>
          <DialogFooter className="gap-3">
            <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px]" onClick={() => setIsRejectOpen(false)}>Abort</Button>
            <Button variant="destructive" className="font-black uppercase tracking-widest text-[10px] h-14 px-10 rounded-2xl shadow-[0_0_25px_rgba(255,6,10,0.3)]" onClick={handleReject} disabled={processing}>
                {processing ? <RefreshCw className="w-5 h-5 mr-3 animate-spin" /> : null}
                Execute Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
