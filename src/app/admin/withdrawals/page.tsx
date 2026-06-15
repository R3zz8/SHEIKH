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
    <div className="container mx-auto py-10 px-4 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase">
            <ShieldAlert className="w-8 h-8 text-primary" />
            Withdrawal Ops
          </h1>
          <p className="text-muted-foreground font-medium mt-1">Financial Oversight & Asset Liquidation Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Search by email or address..."
                    className="pl-10 h-11 bg-white/5 border-white/10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" size="icon" className="h-11 w-11" onClick={fetchWithdrawals} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
            <Card key={i} className="border-white/5 bg-white/[0.02] backdrop-blur-sm overflow-hidden group">
                <CardHeader className="pb-2">
                    <CardDescription className="text-xs uppercase font-black tracking-widest flex items-center justify-between">
                        {stat.label}
                        {stat.icon && <stat.icon className={`w-4 h-4 ${stat.color}`} />}
                    </CardDescription>
                    <CardTitle className={`text-3xl font-black ${stat.color || ''}`}>{stat.val}</CardTitle>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">{stat.sub}</p>
                </CardHeader>
                <div className="h-1 w-full bg-primary/20 group-hover:bg-primary transition-colors" />
            </Card>
        ))}
      </div>

      <Card className="border-white/5 bg-black/40 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-white/5 border-white/5 hover:bg-white/5">
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-5">User Identity</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-5">Value (USDT)</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-5">On-Chain Target</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-5">Status</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest py-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-20">
                            <RefreshCw className="w-12 h-12 animate-spin mx-auto text-primary/30 mb-4" />
                            <p className="font-black text-sm uppercase tracking-widest text-muted-foreground">Syncing Ledger Registry...</p>
                        </TableCell>
                    </TableRow>
                ) : filteredWithdrawals.length > 0 ? (
                    filteredWithdrawals.map((wd) => (
                    <TableRow key={wd.id} className="border-white/5 hover:bg-white/[0.01] transition-colors group">
                        <TableCell className="py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary border border-primary/20">
                                    {wd.user.firstName?.[0] || 'U'}
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-black text-sm uppercase tracking-tight">{wd.user.firstName} {wd.user.lastName}</span>
                                    <span className="text-[10px] text-muted-foreground font-mono">{wd.user.email}</span>
                                    <span className="text-[8px] mt-1 font-bold text-muted-foreground/50 uppercase">{new Date(wd.createdAt).toLocaleString()}</span>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col">
                                <span className="font-black text-xl leading-none">{Number(wd.amount).toLocaleString()}</span>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1">USDT ({wd.currency})</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-1 max-w-[220px]">
                                <Badge variant="secondary" className="w-fit text-[9px] font-black uppercase tracking-widest py-0.5 px-2">{wd.network}</Badge>
                                <div className="flex items-center gap-2 group/addr">
                                    <code className="text-[10px] font-mono bg-white/5 px-2 py-1 rounded truncate border border-white/5">{wd.address}</code>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover/addr:opacity-100 transition-opacity"
                                            onClick={() => {
                                                navigator.clipboard.writeText(wd.address);
                                                toast.success('Address copied to clipboard');
                                            }}>
                                        <Wallet className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(wd.status)}</TableCell>
                        <TableCell className="text-right py-4">
                            {wd.status === 'PENDING' ? (
                                <div className="flex justify-end gap-2">
                                    <Button size="sm" variant="outline" className="text-[10px] font-black uppercase tracking-widest h-9 px-4 border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white"
                                            onClick={() => { setSelectedWd(wd); setIsRejectOpen(true); setNotes(''); }}>
                                        Reject
                                    </Button>
                                    <Button size="sm" className="text-[10px] font-black uppercase tracking-widest h-9 px-4 bg-emerald-600 hover:bg-emerald-700 shadow-[0_0_15px_-5px_rgba(16,185,129,0.5)]"
                                            onClick={() => { setSelectedWd(wd); setIsApproveOpen(true); setTxId(''); setNotes(''); }}>
                                        Approve
                                    </Button>
                                </div>
                            ) : wd.txId ? (
                                <Button variant="ghost" size="sm" className="text-[9px] font-black uppercase tracking-widest h-8 bg-white/5 hover:bg-white/10" asChild>
                                    <a href={`https://tronscan.org/#/transaction/${wd.txId}`} target="_blank" rel="noopener noreferrer">
                                        Explorer <ArrowUpRight className="ml-1 w-3 h-3" />
                                    </a>
                                </Button>
                            ) : (
                                <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest italic">Archived</span>
                            )}
                        </TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-24 text-muted-foreground">
                            <ShieldAlert className="w-10 h-10 mx-auto opacity-10 mb-4" />
                            <p className="font-black uppercase tracking-widest text-xs opacity-30">Audit Registry is Empty</p>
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
        <DialogContent className="sm:max-w-[500px] border-emerald-500/20 bg-black/95 backdrop-blur-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tight">
                <div className="p-2 rounded-lg bg-emerald-500/20">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                Authorize Liquidation
            </DialogTitle>
            <DialogDescription className="font-medium">
              Confirm the manual transfer is finalized on the blockchain.
            </DialogDescription>
          </DialogHeader>
          {selectedWd && (
              <div className="space-y-5 py-6">
                <div className="grid grid-cols-2 gap-4 p-5 bg-white/5 border border-white/5 rounded-2xl">
                    <div className="space-y-1">
                        <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Settlement Amount</Label>
                        <div className="font-black text-2xl text-white leading-none">{Number(selectedWd.amount).toFixed(2)} <span className="text-xs">{selectedWd.currency}</span></div>
                    </div>
                    <div className="space-y-1 border-l border-white/10 pl-4">
                        <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Network Protocol</Label>
                        <div className="font-black text-sm uppercase tracking-wider">{selectedWd.network}</div>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="txid" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Blockchain Transaction ID (TXID)</Label>
                    <Input id="txid" placeholder="Paste full hash here..." className="h-12 bg-white/5 border-white/10 font-mono text-xs" value={txId} onChange={(e) => setTxId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="notes" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Internal Ledger Notes</Label>
                    <Textarea id="notes" placeholder="Optional audit commentary..." className="bg-white/5 border-white/10 min-h-[100px]" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
              </div>
          )}
          <DialogFooter className="gap-3">
            <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px]" onClick={() => setIsApproveOpen(false)}>Abort</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 font-black uppercase tracking-widest text-[10px] h-12 px-8" onClick={handleApprove} disabled={processing}>
                {processing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : null}
                Finalize & Close Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-[425px] border-red-500/20 bg-black/95 backdrop-blur-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tight text-red-500">
                <div className="p-2 rounded-lg bg-red-500/20">
                    <XCircle className="w-6 h-6" />
                </div>
                Reject Request
            </DialogTitle>
            <DialogDescription className="font-medium">
              Funds will be immediately restored to the user's available balance.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-6">
              <div className="space-y-2">
                <Label htmlFor="reason" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Audit Rejection Reason</Label>
                <Textarea id="reason" placeholder="e.g. Risk check failed, Incorrect address format..." className="bg-white/5 border-white/10 min-h-[120px]" value={notes} onChange={(e) => setNotes(e.target.value)} required />
              </div>
          </div>
          <DialogFooter className="gap-3">
            <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px]" onClick={() => setIsRejectOpen(false)}>Abort</Button>
            <Button variant="destructive" className="font-black uppercase tracking-widest text-[10px] h-12 px-8" onClick={handleReject} disabled={processing}>
                {processing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : null}
                Execute Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
