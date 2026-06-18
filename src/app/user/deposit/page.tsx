'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Progress,
  Separator
} from '@/components/ui';
import {
  Wallet,
  Copy,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Zap,
  ChevronRight,
  Info
} from 'lucide-react';
import QRCode from 'qrcode';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';

type PaymentStatus = 'PENDING' | 'DETECTED' | 'CONFIRMED' | 'FAILED' | 'UNDERPAID';

interface Payment {
  id: string;
  address: string;
  amountExpected: number;
  amountReceived?: number;
  currency: string;
  network: string;
  status: PaymentStatus;
  confirmations: number;
}

const NETWORKS = [
  { id: 'TRON', name: 'TRON (TRC20)', icon: 'T', color: 'text-red-500' },
  { id: 'ETHEREUM', name: 'Ethereum (ERC20)', icon: 'E', color: 'text-blue-500', disabled: true },
  { id: 'DOGE', name: 'Dogecoin', icon: 'D', color: 'text-yellow-500', disabled: true },
];

const CURRENCIES = [
  { id: 'USDT_TRC20', name: 'USDT', network: 'TRON' },
  { id: 'TRX', name: 'TRON', network: 'TRON', disabled: true },
];

export default function DepositPage() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth() as any;
  const [amount, setAmount] = useState<string>('');
  const [network, setNetwork] = useState<string>('TRON');
  const [currency, setCurrency] = useState<string>('USDT_TRC20');
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [polling, setPolling] = useState(false);
  const pollCountRef = useRef<number>(0);
  const pollingRef = useRef<boolean>(false);

  const generateQRCode = async (text: string) => {
    try {
      const url = await QRCode.toDataURL(text, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrCodeUrl(url);
    } catch (err) {
      console.error('QR Code error:', err);
    }
  };

  const fetchLatestPayment = useCallback(async () => {
    try {
      const res = await fetch('/api/crypto/payments/latest');
      const data = await res.json();
      if (data.success && data.payment) {
        setPayment(data.payment);
        if (data.payment.address) {
          await generateQRCode(data.payment.address);
        }

        const activeStatuses = ['PENDING', 'DETECTED', 'PARTIALLY_PAID', 'UNDERPAID', 'waiting', 'confirming', 'confirmed'];
        if (activeStatuses.includes(data.payment.status) || data.payment.status.toLowerCase() === 'finished') {
           // If it's finished but we just fetched it, it might need one last poll to trigger UI refresh or show success
           if (data.payment.status !== 'CONFIRMED' && data.payment.status !== 'FAILED' && data.payment.status !== 'FINISHED') {
             setPolling(true);
             pollingRef.current = true;
           }
        }
      }
    } catch (err) {
      console.error('Failed to fetch latest payment:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLatestPayment();
  }, [fetchLatestPayment]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) < 10) {
      toast.error('Minimum deposit is 10 USDT');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount), currency, network }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize deposit');

      if (data.invoiceUrl) {
        toast.success('Redirecting to secure payment page...');
        setTimeout(() => {
          window.location.href = data.invoiceUrl;
        }, 1500);
      } else {
        throw new Error('Payment URL not received');
      }
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  const checkStatus = useCallback(async () => {
    if (!payment || !pollingRef.current) return;

    try {
      pollCountRef.current += 1;
      // Timeout after 30 minutes of polling (360 polls at 5s)
      if (pollCountRef.current > 360) {
        setPolling(false);
        pollingRef.current = false;
        toast.error('Session timed out. Please refresh the page to continue tracking.');
        return;
      }

      const res = await fetch(`/api/crypto/payments/${payment.id}`);
      if (!res.ok) {
         if (res.status === 404) {
             setPolling(false);
             pollingRef.current = false;
         }
         return;
      }
      const data = await res.json();

      if (data.success) {
        const updatedPayment = data.payment;

        // Only update state if there's a real change to avoid unnecessary renders
        setPayment((prev) => {
          if (!prev) return null;
          if (
            prev.status === updatedPayment.status &&
            prev.confirmations === updatedPayment.confirmations &&
            prev.amountReceived === updatedPayment.amountReceived
          ) {
            return prev;
          }
          return {
            ...prev,
            status: updatedPayment.status,
            confirmations: updatedPayment.confirmations,
            amountReceived: updatedPayment.amountReceived,
          };
        });

        const s = updatedPayment.status.toUpperCase();
        if (s === 'CONFIRMED' || s === 'FINISHED' || s === 'COMPLETED') {
          setPolling(false);
          pollingRef.current = false;
          toast.success('Deposit confirmed and credited to your balance!');
          if (refreshProfile) refreshProfile();
        } else if (s === 'FAILED' || s === 'EXPIRED') {
          setPolling(false);
          pollingRef.current = false;
          toast.error(`Payment ${s.toLowerCase()}.`);
        }
      }
    } catch (err) {
      console.error('Status check error:', err);
    }
  }, [payment, refreshProfile]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (polling && payment) {
      interval = setInterval(checkStatus, 5000);
    }
    return () => clearInterval(interval);
  }, [polling, payment, checkStatus]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getStatusIcon = (status: string) => {
    const s = status.toUpperCase();
    if (s === 'PENDING' || s === 'WAITING') return <Clock className="w-5 h-5 text-amber-500 animate-pulse" />;
    if (s === 'DETECTED' || s === 'CONFIRMING') return <Zap className="w-5 h-5 text-blue-500 animate-bounce" />;
    if (s === 'CONFIRMED' || s === 'FINISHED' || s === 'COMPLETED') return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    if (s === 'FAILED' || s === 'EXPIRED') return <AlertCircle className="w-5 h-5 text-red-500" />;
    if (s === 'UNDERPAID' || s === 'PARTIALLY_PAID') return <AlertCircle className="w-5 h-5 text-orange-500" />;
    return <Clock className="w-5 h-5 text-amber-500" />;
  };

  const getStatusText = (status: string) => {
    const s = status.toUpperCase();
    if (s === 'PENDING' || s === 'WAITING') return 'Waiting for Deposit';
    if (s === 'DETECTED' || s === 'CONFIRMING') return 'Confirming';
    if (s === 'CONFIRMED' || s === 'FINISHED' || s === 'COMPLETED') return 'Deposit Confirmed';
    if (s === 'FAILED') return 'Deposit Failed';
    if (s === 'EXPIRED') return 'Expired';
    if (s === 'UNDERPAID' || s === 'PARTIALLY_PAID') return 'Underpaid';
    return status;
  };

  const resetPayment = () => {
    setPayment(null);
    setQrCodeUrl('');
    setPolling(false);
    pollingRef.current = false;
    pollCountRef.current = 0;
    setAmount('');
  };

  if (loading && !payment) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex items-center gap-2 mb-8">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Wallet className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Crypto Deposit</h1>
          <p className="text-muted-foreground">Securely fund your account with cryptocurrency</p>
        </div>
      </div>

      {!payment ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Deposit Details</CardTitle>
              <CardDescription>Enter the amount and select your preferred network</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePayment} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (USDT)</Label>
                  <div className="relative">
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      min="10"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="text-lg h-12 pl-4"
                      required
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 font-medium text-muted-foreground">
                      USDT
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Minimum deposit: 10 USDT
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Network</Label>
                    <Select value={network} onValueChange={setNetwork}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select Network" />
                      </SelectTrigger>
                      <SelectContent>
                        {NETWORKS.map((net) => (
                          <SelectItem key={net.id} value={net.id} disabled={net.disabled}>
                            <div className="flex items-center gap-2">
                              <span className={`font-bold ${net.color}`}>{net.icon}</span>
                              {net.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select Currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.filter(c => c.network === network).map((curr) => (
                          <SelectItem key={curr.id} value={curr.id} disabled={curr.disabled}>
                            {curr.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                      Generating Address...
                    </>
                  ) : (
                    <>
                      Deposit Now
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  Secure Deposit
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <p>• Unique deposit address for every transaction.</p>
                <p>• Funds are automatically credited after network confirmation.</p>
                <p>• Real-time tracking of your transaction status.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recent Deposits</CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => router.push('/user/transactions')}
                >
                  View History
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="max-w-2xl mx-auto overflow-hidden">
          <div className={`h-2 w-full transition-colors duration-500 ${
            payment.status === 'CONFIRMED' ? 'bg-green-500' :
            payment.status === 'DETECTED' ? 'bg-blue-500' :
            payment.status === 'FAILED' ? 'bg-red-500' : 'bg-amber-500'
          }`} />
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <div className={`p-4 rounded-full transition-colors duration-500 ${
                ['CONFIRMED', 'FINISHED', 'COMPLETED'].includes(payment.status.toUpperCase()) ? 'bg-green-100' :
                ['DETECTED', 'CONFIRMING'].includes(payment.status.toUpperCase()) ? 'bg-blue-100' :
                ['FAILED', 'EXPIRED'].includes(payment.status.toUpperCase()) ? 'bg-red-100' : 'bg-amber-100'
              }`}>
                {getStatusIcon(payment.status)}
              </div>
            </div>
            <CardTitle className="text-2xl">{getStatusText(payment.status)}</CardTitle>
            <CardDescription>
              {['PENDING', 'WAITING'].includes(payment.status.toUpperCase()) ? 'Please send the exact amount to the address below' :
               ['DETECTED', 'CONFIRMING'].includes(payment.status.toUpperCase()) ? 'Your transaction is being confirmed by the network' :
               ['UNDERPAID', 'PARTIALLY_PAID'].includes(payment.status.toUpperCase()) ? 'The amount received is less than the expected amount.' :
               ['CONFIRMED', 'FINISHED', 'COMPLETED'].includes(payment.status.toUpperCase()) ? 'Transaction complete' :
               'Transaction status updated'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8 pt-6">
            {/* Amount Display */}
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground uppercase font-semibold tracking-wider">
                {payment.status === 'UNDERPAID' ? 'Amount Received' : 'Amount to Pay'}
              </p>
              <div className="text-4xl font-black text-primary">
                {payment.status === 'UNDERPAID' || payment.status === 'DETECTED' || payment.status === 'CONFIRMED'
                  ? (payment.amountReceived || 0)
                  : payment.amountExpected}
                <span className="text-xl"> USDT</span>
              </div>
              {payment.status === 'UNDERPAID' && (
                <div className="text-sm font-medium text-orange-600 bg-orange-50 py-1 px-3 rounded-full inline-block">
                  Expected: {payment.amountExpected} USDT
                </div>
              )}
            </div>

            {/* QR Code and Address */}
            <div className="flex flex-col items-center gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-inner border max-w-full">
                {qrCodeUrl ? (
                  <Image src={qrCodeUrl} alt="Deposit QR Code" width={200} height={200} className="rounded-lg max-w-full h-auto" />
                ) : (
                  <div className="w-[200px] h-[200px] bg-gray-100 animate-pulse rounded-lg" />
                )}
              </div>
              <div className="flex flex-col items-center gap-2 w-full max-w-sm">
                <p className="text-xs text-muted-foreground font-medium uppercase">Deposit Address ({payment.network})</p>
                <div className="flex items-center gap-2 w-full bg-secondary/50 p-3 rounded-xl border group">
                  <code className="text-xs sm:text-sm font-mono truncate flex-1 break-all overflow-hidden">{payment.address}</code>
                  <Button size="icon" variant="ghost" className="h-8 w-8 flex-shrink-0" onClick={() => copyToClipboard(payment.address)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Confirmation Progress */}
            {(['DETECTED', 'CONFIRMING', 'UNDERPAID', 'PARTIALLY_PAID'].includes(payment.status.toUpperCase()) || (['PENDING', 'WAITING'].includes(payment.status.toUpperCase()) && (payment.confirmations || 0) > 0)) && (
              <div className="space-y-3 px-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Network Confirmations</span>
                  <span>{payment.confirmations || 0} / 2</span>
                </div>
                <Progress value={((payment.confirmations || 0) / 2) * 100} className="h-2" />
                {['UNDERPAID', 'PARTIALLY_PAID'].includes(payment.status.toUpperCase()) ? (
                  <div className="bg-orange-50 p-3 rounded-lg flex gap-2 items-start">
                    <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-orange-800">
                      <strong>Partial payment detected.</strong> Please send the remaining <strong>{(payment.amountExpected - (payment.amountReceived || 0)).toFixed(6)} USDT</strong> to the same address to complete your deposit.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-center text-muted-foreground">
                    Do not close this page. Your balance will update automatically.
                  </p>
                )}
              </div>
            )}

            <Separator />

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="outline" className="flex-1 h-12" onClick={resetPayment}>
                {payment.status === 'CONFIRMED' || payment.status === 'FAILED' ? 'New Deposit' : 'Cancel & Go Back'}
              </Button>
              {payment.status === 'CONFIRMED' && (
                <Button className="flex-1 h-12" onClick={() => router.push('/user/transactions')}>
                  View Transactions
                </Button>
              )}
            </div>
          </CardContent>

          <div className="bg-secondary/30 p-4 text-center">
            <p className="text-xs text-muted-foreground">
              Payment ID: <span className="font-mono">{payment.id}</span>
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
