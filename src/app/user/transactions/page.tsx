'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button
} from '@/components/ui';
import {
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Wallet
} from 'lucide-react';
import { toast } from 'sonner';

interface LedgerEntry {
  id: string;
  amount: number | string;
  type: string;
  description: string;
  referenceId: string;
  createdAt: string;
}

interface CryptoPayment {
  id: string;
  txHash: string | null;
  amountExpected: number | string;
  amountReceived: number | string | null;
  currency: string;
  network: string;
  status: string;
  confirmations: number;
  createdAt: string;
  walletAddress: { address: string };
}

export default function UserTransactionsPage() {
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [cryptoPayments, setCryptoPayments] = useState<CryptoPayment[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/transactions');
      const data = await res.json();
      if (data.success) {
        setLedgerEntries(data.ledgerEntries);
        setCryptoPayments(data.cryptoPayments);
        setBalance(data.balance);
      } else {
        toast.error('Failed to load transactions');
      }
    } catch (err) {
      toast.error('Error loading transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
      case 'SUCCESS':
        return <Badge variant="success" className="gap-1"><CheckCircle2 className="w-3 h-3" /> Confirmed</Badge>;
      case 'PENDING':
        return <Badge variant="warning" className="gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
      case 'DETECTED':
        return <Badge variant="info" className="gap-1 animate-pulse"><RefreshCw className="w-3 h-3" /> Detected</Badge>;
      case 'FAILED':
        return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" /> Failed</Badge>;
      case 'UNDERPAID':
        return <Badge variant="outline" className="text-orange-500 border-orange-500 gap-1"><AlertCircle className="w-3 h-3" /> Underpaid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
      case 'REFUND':
      case 'COMMISSION':
        return <ArrowDownLeft className="w-4 h-4 text-green-500" />;
      case 'WITHDRAWAL':
      case 'PURCHASE':
        return <ArrowUpRight className="w-4 h-4 text-red-500" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Transaction History</h1>
          <p className="text-muted-foreground">View your balance changes and crypto deposits</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground uppercase font-bold">Available Balance</p>
            <p className="text-2xl font-black text-primary">{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-sm">USDT</span></p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchTransactions} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="balance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="balance" className="gap-2">
            <Wallet className="w-4 h-4" />
            Balance Ledger
          </TabsTrigger>
          <TabsTrigger value="crypto" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Crypto Deposits
          </TabsTrigger>
        </TabsList>

        <TabsContent value="balance">
          <Card>
            <CardHeader>
              <CardTitle>Balance Changes</CardTitle>
              <CardDescription>Detailed history of credits and debits to your wallet balance.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-hidden overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
                    ) : ledgerEntries.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No transactions found.</TableCell></TableRow>
                    ) : (
                      ledgerEntries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {getTypeIcon(entry.type)}
                              {entry.type}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{entry.description}</TableCell>
                          <TableCell className={`text-right font-bold ${Number(entry.amount) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {Number(entry.amount) > 0 ? '+' : ''}{Number(entry.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm whitespace-nowrap">{formatDate(entry.createdAt)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crypto">
          <Card>
            <CardHeader>
              <CardTitle>Crypto Deposit Attempts</CardTitle>
              <CardDescription>History of all crypto deposit addresses generated and their statuses.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-hidden overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Currency</TableHead>
                      <TableHead className="text-right">Amount Expected</TableHead>
                      <TableHead className="text-right">Amount Received</TableHead>
                      <TableHead>TX Hash</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                    ) : cryptoPayments.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No deposit attempts found.</TableCell></TableRow>
                    ) : (
                      cryptoPayments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{getStatusBadge(payment.status)}</TableCell>
                          <TableCell>
                            <div className="font-medium">{payment.currency}</div>
                            <div className="text-xs text-muted-foreground">{payment.network}</div>
                          </TableCell>
                          <TableCell className="text-right font-medium">{Number(payment.amountExpected).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-bold text-green-600">
                            {payment.amountReceived ? Number(payment.amountReceived).toLocaleString() : '-'}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {payment.txHash ? (
                              <a
                                href={`https://tronscan.org/#/transaction/${payment.txHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline truncate block max-w-[100px]"
                              >
                                {payment.txHash}
                              </a>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm whitespace-nowrap">{formatDate(payment.createdAt)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
