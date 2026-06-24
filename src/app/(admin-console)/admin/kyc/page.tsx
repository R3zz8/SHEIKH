'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Badge } from '@/components/ui';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function KYCRegistryPage() {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');

  useEffect(() => {
    fetchSubmissions();
  }, [statusFilter]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/kyc?status=${statusFilter}`);
      const data = await res.json();
      if (data.success) {
        setSubmissions(data.items);
      }
    } catch (err) {
      toast.error('Identity registry synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 uppercase font-black italic">Verified</Badge>;
      case 'REJECTED': return <Badge className="bg-primary/10 text-primary border-primary/20 uppercase font-black italic">Rejected</Badge>;
      case 'PENDING': return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 uppercase font-black italic">Awaiting Review</Badge>;
      case 'RESUBMISSION_REQUESTED': return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 uppercase font-black italic">Action Required</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 uppercase italic">
            <ShieldCheck className="w-10 h-10 text-primary not-italic" />
            Identity Registry
          </h1>
          <p className="text-white/40 font-bold mt-1 uppercase tracking-widest text-xs">KYC compliance & AML verification gateway</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
            {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map((s) => (
                <button
                    key={s}
                    onClick={() => setStatusFilter(s === 'ALL' ? '' : s)}
                    className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        (statusFilter === s || (s === 'ALL' && !statusFilter))
                            ? "bg-primary text-white"
                            : "text-white/40 hover:text-white"
                    )}
                >
                    {s}
                </button>
            ))}
        </div>
      </div>

      <Card className="bg-[#090909] border-white/5 rounded-[40px] overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full text-left">
                  <thead>
                      <tr className="border-b border-white/5 bg-white/[0.01]">
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Entity</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Document Type</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Status</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Submission Date</th>
                          <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 text-right">Protocol</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                      {loading ? (
                          <tr>
                              <td colSpan={5} className="px-8 py-20 text-center">
                                  <RefreshCw className="w-8 h-8 animate-spin text-primary/20 mx-auto" />
                              </td>
                          </tr>
                      ) : submissions.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="px-8 py-20 text-center">
                                  <div className="opacity-20">
                                      <ShieldCheck className="w-12 h-12 mx-auto mb-4" />
                                      <p className="font-black uppercase tracking-widest text-xs">No pending identities in registry</p>
                                  </div>
                              </td>
                          </tr>
                      ) : (
                          submissions.map((kyc) => (
                              <tr key={kyc.id} className="group hover:bg-white/[0.02] transition-colors cursor-pointer">
                                  <td className="px-8 py-6">
                                      <div className="flex flex-col">
                                          <span className="text-sm font-black text-white group-hover:text-primary transition-colors uppercase italic">{kyc.user.username || 'Anonymous Entity'}</span>
                                          <span className="text-[10px] font-bold text-white/20 uppercase tracking-tighter">{kyc.user.email}</span>
                                      </div>
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-black text-white/60 uppercase tracking-widest italic">{kyc.documentType}</span>
                                  </td>
                                  <td className="px-8 py-6">
                                      {getStatusBadge(kyc.status)}
                                  </td>
                                  <td className="px-8 py-6">
                                      <span className="text-[10px] font-bold text-white/40 tabular-nums uppercase">
                                          {new Date(kyc.submittedAt).toLocaleDateString()}
                                      </span>
                                  </td>
                                  <td className="px-8 py-6 text-right">
                                      <Link href={`/admin/kyc/${kyc.id}`}>
                                          <button className="p-3 bg-white/5 rounded-2xl border border-white/10 group-hover:border-primary/50 transition-all">
                                              <Eye className="w-4 h-4 text-white/40 group-hover:text-primary" />
                                          </button>
                                      </Link>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </Card>
    </div>
  );
}
