'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui';
import {
  ArrowUpCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

/**
 * User Withdrawal Page
 * Hardened with real-time balance validation
 */
export default function WithdrawalPage() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth() as any;
  const [amount, setAmount] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [network, setNetwork] = useState<string>('TRC20');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/user/withdrawals');
      const data = await res.json();
      if (data.success) setHistory(data.withdrawals);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const numAmount = Number(amount);
    const available = Number(user?.availableBalance || 0);

    if (numAmount < 10) {
      toast.error('Minimum withdrawal is 10 USDT');
      return;
    }

    if (numAmount > available) {
      toast.error('Insufficient available balance');
      return;
    }

    if (!address.trim() || address.length < 20) {
        toast.error('Please enter a valid wallet address');
        return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: numAmount, address, network }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to request withdrawal');

      toast.success('Withdrawal request submitted successfully!');
      setAmount('');
      setAddress('');
      refreshProfile();
      fetchHistory();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Pending</Badge>;
      case 'COMPLETED': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
      case 'REJECTED': return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="flex items-center gap-2 mb-8">
        <div className="p-2 bg-primary/10 rounded-lg">
          <ArrowUpCircle className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Withdrawal</h1>
          <p className="text-muted-foreground font-medium">Securely withdraw funds to your external wallet</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-primary/10 shadow-lg bg-black/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Withdrawal Request</CardTitle>
              <CardDescription>Processed manually within 24 hours for maximum security.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                    <Label>Network</Label>
                    <Select value={network} onValueChange={setNetwork}>
                        <SelectTrigger className="h-12 bg-white/5 border-white/10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="TRC20">TRON (TRC20)</SelectItem>
                            <SelectItem value="ERC20">Ethereum (ERC20)</SelectItem>
                        </SelectContent>
                    </Select>
                   </div>
                   <div className="space-y-2">
                    <Label htmlFor="amount">Amount (USDT)</Label>
                    <div className="relative">
                        <Input
                        id="amount"
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="h-12 pr-16 bg-white/5 border-white/10"
                        required
                        />
                        <button
                            type="button"
                            onClick={() => setAmount(user?.availableBalance?.toString() || '0')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                        >
                            MAX
                        </button>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground px-1">
                        <span>Available: <span className="text-emerald-500 font-bold">{Number(user?.availableBalance || 0).toFixed(2)}</span> USDT</span>
                        <span>Min: 10 USDT</span>
                    </div>
                   </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Your {network} Wallet Address</Label>
                  <Input
                    id="address"
                    placeholder={`Enter your ${network} address`}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="h-12 font-mono bg-white/5 border-white/10 focus:ring-primary/20"
                    required
                  />
                  <p className="text-[10px] text-amber-500/80 flex items-center gap-1 mt-1 uppercase tracking-tight font-bold">
                    <AlertCircle className="w-3 h-3" />
                    Warning: Ensure the address matches the network.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_-5px_rgba(var(--primary),0.5)]"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                      Processing Request...
                    </>
                  ) : (
                    <>
                      Confirm Withdrawal
                      <ArrowUpCircle className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-primary/10 bg-black/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Recent History</CardTitle>
            </CardHeader>
            <CardContent>
              {history.length > 0 ? (
                <div className="rounded-xl border border-white/5 overflow-hidden">
                    <Table>
                    <TableHeader className="bg-white/5">
                        <TableRow className="border-white/5">
                        <TableHead className="text-xs uppercase font-bold text-muted-foreground">Date</TableHead>
                        <TableHead className="text-xs uppercase font-bold text-muted-foreground">Amount</TableHead>
                        <TableHead className="text-xs uppercase font-bold text-muted-foreground">Network</TableHead>
                        <TableHead className="text-xs uppercase font-bold text-muted-foreground">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.map((wd) => (
                        <TableRow key={wd.id} className="border-white/5 hover:bg-white/[0.02] transition-colors">
                            <TableCell className="text-[10px] font-medium">{new Date(wd.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell className="font-bold text-sm">{Number(wd.amount).toFixed(2)} USDT</TableCell>
                            <TableCell className="text-[10px] font-mono">{wd.network}</TableCell>
                            <TableCell>{getStatusBadge(wd.status)}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground border rounded-xl border-dashed border-white/10">
                    No withdrawal history.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20 backdrop-blur-md">
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2 text-primary">
                    <ShieldCheck className="w-5 h-5" />
                    Hardened Security
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-4 leading-relaxed">
                    <div className="space-y-1">
                        <p className="font-bold text-foreground">Anti-Fraud Protection</p>
                        <p>Each request is manually audited against 24+ risk parameters before approval.</p>
                    </div>
                    <div className="space-y-1">
                        <p className="font-bold text-foreground">Balance Locking</p>
                        <p>Withdrawal amount is locked immediately and deducted from your available balance.</p>
                    </div>
                    <div className="space-y-1">
                        <p className="font-bold text-foreground">Audit Trail</p>
                        <p>Immutable ledger entries are created for every step of the withdrawal lifecycle.</p>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-primary/10 bg-black/40">
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Balance Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="text-xs font-bold text-muted-foreground uppercase">Available</div>
                        <div className="font-black text-xl text-emerald-500">{Number(user?.availableBalance || 0).toFixed(2)} USDT</div>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="text-xs font-bold text-muted-foreground uppercase">Locked</div>
                        <div className="font-black text-xl text-amber-500">{Number(user?.lockedBalance || 0).toFixed(2)} USDT</div>
                    </div>
                    <div className="pt-4 mt-2 border-t border-white/10 flex justify-between items-center px-2">
                        <div className="text-sm font-black uppercase text-muted-foreground">Total Portfolio</div>
                        <div className="text-2xl font-black text-white">{Number(user?.balance || 0).toFixed(2)} <span className="text-sm">USDT</span></div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
