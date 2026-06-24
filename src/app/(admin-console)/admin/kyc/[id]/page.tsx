'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  History,
  User,
  Mail,
  FileText,
  MessageSquare,
  RefreshCw,
  Eye,
  Maximize2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function KYCReviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [kyc, setKyc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchKyc();
  }, [id]);

  const fetchKyc = async () => {
    try {
      const res = await fetch(`/api/admin/kyc/${id}`);
      const data = await res.json();
      if (data.success) {
        setKyc(data.kyc);
      } else {
        toast.error(data.error);
        router.push('/admin/kyc');
      }
    } catch (err) {
      toast.error('Data retrieval failure');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (status: string) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/kyc/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Identity status transition: ${status}`);
        fetchKyc();
        setNotes('');
      } else {
        toast.error(data.error);
      }
    } catch (err) {
      toast.error('Transition protocol failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><RefreshCw className="animate-spin" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <Link href="/admin/kyc" className="flex items-center gap-2 text-white/40 hover:text-white transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest italic">Back to Registry</span>
        </Link>
        <Badge className={cn(
            "px-6 py-2 rounded-full font-black italic uppercase text-[10px]",
            kyc.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
            kyc.status === 'REJECTED' ? "bg-primary/10 text-primary border-primary/20" :
            "bg-blue-500/10 text-blue-500 border-blue-500/20"
        )}>
            {kyc.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            {/* Visual Evidence */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { label: 'Document Front', url: kyc.documentFront },
                    { label: 'Document Back', url: kyc.documentBack },
                    { label: 'Identity Selfie', url: kyc.selfie },
                ].filter(i => i.url).map((img, idx) => (
                    <Card key={idx} className="bg-[#090909] border-white/5 rounded-[32px] overflow-hidden group">
                        <CardHeader className="p-6 border-b border-white/5">
                            <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{img.label}</span>
                        </CardHeader>
                        <div className="relative aspect-[4/3] bg-black">
                            <img src={img.url} alt={img.label} className="w-full h-full object-contain" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20 hover:scale-110 transition-transform">
                                    <Maximize2 className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Audit Trail */}
            <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
                <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <History className="w-6 h-6 text-white/40" />
                        <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Verification History</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-white/5">
                        {kyc.auditLogs.map((log: any, idx: number) => (
                            <div key={idx} className="p-6 flex items-start gap-6">
                                <div className="p-3 bg-white/5 rounded-2xl">
                                    <Clock className="w-4 h-4 text-white/20" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-xs font-black uppercase tracking-widest text-white">{log.action}</span>
                                        <span className="text-[9px] font-bold text-white/20 tabular-nums uppercase">{new Date(log.createdAt).toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge variant="outline" className="text-[8px] font-black italic border-white/5 text-white/30">{log.previousStatus || 'INIT'}</Badge>
                                        <span className="text-white/20">→</span>
                                        <Badge className="text-[8px] font-black italic bg-primary/10 text-primary border-primary/10">{log.newStatus}</Badge>
                                    </div>
                                    {log.notes && <p className="text-[11px] text-white/40 bg-white/[0.02] p-3 rounded-xl border border-white/5 italic">"{log.notes}"</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-8">
            {/* Entity Intelligence */}
            <Card className="bg-white/[0.02] border-white/5 rounded-[40px] backdrop-blur-xl">
                <CardHeader className="p-8 border-b border-white/5">
                    <CardTitle className="text-lg font-black uppercase italic tracking-tight text-white">Subject Profile</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                            <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase italic text-white">{kyc.user.username}</p>
                            <p className="text-[10px] font-bold text-white/20 uppercase">Registered {new Date(kyc.user.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-white/40">Email Protocol</span>
                            <span className="text-white">{kyc.user.email}</span>
                        </div>
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-white/40">Document Class</span>
                            <span className="text-white">{kyc.documentType}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Decision Engine */}
            {kyc.status === 'PENDING' && (
                <Card className="bg-black/40 border-white/10 rounded-[40px] shadow-2xl overflow-hidden ring-1 ring-primary/20">
                    <CardHeader className="p-8 border-b border-white/5 bg-primary/5">
                        <CardTitle className="text-lg font-black uppercase italic tracking-tight text-primary">Decision Engine</CardTitle>
                        <CardDescription className="text-primary/40 text-[9px] font-black uppercase tracking-widest">Final Status Determination</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Reviewer Intelligence / Rejection Reason</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs font-bold text-white min-h-[120px] focus:outline-none focus:border-primary/50 transition-colors"
                                placeholder="Enter observation data or required actions..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => handleAction('REJECTED')}
                                disabled={submitting}
                                className="flex flex-col items-center justify-center p-6 rounded-[24px] bg-primary/10 border border-primary/20 hover:bg-primary transition-all group"
                            >
                                <XCircle className="w-8 h-8 text-primary group-hover:text-white mb-2" />
                                <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-white">Reject</span>
                            </button>
                            <button
                                onClick={() => handleAction('APPROVED')}
                                disabled={submitting}
                                className="flex flex-col items-center justify-center p-6 rounded-[24px] bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 transition-all group"
                            >
                                <CheckCircle className="w-8 h-8 text-emerald-500 group-hover:text-white mb-2" />
                                <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-white">Verify</span>
                            </button>
                        </div>

                        <button
                            onClick={() => handleAction('RESUBMISSION_REQUESTED')}
                            disabled={submitting}
                            className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all text-white/60"
                        >
                            Request Resubmission
                        </button>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
