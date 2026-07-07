'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Zap, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { MiningPlan } from '@/lib/constants/mining-plans';
import { cn } from '@/lib/utils';

interface MiningPaymentModalProps {
  plan: MiningPlan;
  onClose: () => void;
  onSuccess: () => void;
}

export const MiningPaymentModal = ({ plan, onClose, onSuccess }: MiningPaymentModalProps) => {
  const [amount, setAmount] = useState<string>(plan.minInvestment.toString());
  const [loading, setLoading] = useState(false);

  const numAmount = parseFloat(amount) || 0;
  const isOutOfRange = numAmount < plan.minInvestment || (plan.maxInvestment !== null && numAmount > plan.maxInvestment);

  const rangeText = plan.maxInvestment
    ? `between ${plan.minInvestment} and ${plan.maxInvestment} USDT`
    : `of at least ${plan.minInvestment} USDT`;

  const handlePayment = async () => {
    if (isOutOfRange) {
      toast.error(`This plan accepts investments ${rangeText}.`);
      return;
    }

    setLoading(true);
    try {
      // Connect to the existing deposit API
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmount,
          currency: 'USDT_TRC20',
          network: 'TRON',
          miningPlanId: plan.id,
          miningDuration: plan.durationDays
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize deposit');

      if (data.invoiceUrl) {
        toast.success('Redirecting to secure payment page...');
        // In a real scenario, we would store that this deposit is for a specific mining plan
        // For this implementation, we will redirect and assume the webhook handles activation
        setTimeout(() => {
          window.location.href = data.invoiceUrl;
        }, 1500);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const estimatedRewards = numAmount * plan.monthlyRoi;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-xl bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
      >
        <div className="p-8 md:p-12">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="text-[#ff060a] text-[10px] font-black tracking-[0.3em] uppercase mb-2">Secure Deployment</div>
              <h2 className="text-3xl font-black tracking-tighter text-white uppercase">Initialize <span className="text-[#ff060a]">{plan.name}</span></h2>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Mining Amount (USDT)</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={cn(
                    "w-full bg-white/5 border rounded-2xl px-6 py-5 text-2xl font-black text-white focus:outline-none transition-all",
                    isOutOfRange ? "border-red-500/50" : "border-white/10 focus:border-[#ff060a]/50"
                  )}
                  placeholder="0.00"
                />
                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 font-mono text-sm">USDT</div>
              </div>

              <AnimatePresence mode="wait">
                {isOutOfRange ? (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4 text-[10px] text-red-500 font-bold flex items-center gap-2"
                  >
                    <AlertCircle className="w-3 h-3" />
                    This plan accepts investments {rangeText}.
                  </motion.p>
                ) : (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4 text-[10px] text-gray-500 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-3 h-3 text-green-500" />
                    Valid investment range for {plan.name}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-2">Investment Range</div>
                <div className="text-sm font-black text-white">
                  {plan.minInvestment} - {plan.maxInvestment || '∞'} <span className="text-[8px] text-gray-500">USDT</span>
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                <div className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-2">Monthly ROI</div>
                <div className="text-lg font-black text-green-500">{(plan.monthlyRoi * 100).toFixed(0)}%</div>
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-gradient-to-br from-[#ff060a]/10 to-transparent border border-[#ff060a]/20">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-3 h-3 text-[#ff060a]" />
                  Estimated Monthly Profit
                </span>
                <span className="text-xl font-black text-[#ff060a]">{estimatedRewards.toFixed(2)} USDT</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  className="h-full bg-gradient-to-r from-[#ff060a] to-[#ff6a00]"
                />
              </div>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading || isOutOfRange}
              className={cn(
                "w-full py-6 font-black text-sm uppercase tracking-[0.2em] rounded-2xl transition-all shadow-[0_10px_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 group",
                isOutOfRange
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                  : "bg-white text-black hover:bg-[#ff060a] hover:text-white"
              )}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  Confirm Activation
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
