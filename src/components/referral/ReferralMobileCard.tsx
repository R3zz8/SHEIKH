'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Gift, ArrowRight, Users, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface ReferralMobileCardProps {
  className?: string;
  onClose?: () => void;
}

/**
 * ReferralMobileCard - Premium glassmorphism card for mobile viewports.
 */
export default function ReferralMobileCard({ className, onClose }: ReferralMobileCardProps) {
  const { user } = useAuth();
  const target = user ? '/referral-program/dashboard' : '/referral-program';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        "relative p-6 rounded-3xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/10 overflow-hidden group",
        className
      )}
    >
      {/* Premium Background Accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff060a]/10 blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#0066ff]/10 blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ff060a]/20 flex items-center justify-center border border-[#ff060a]/30 shadow-[0_0_20px_rgba(255,6,10,0.2)]">
            <Gift className="w-6 h-6 text-[#ff060a]" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white uppercase tracking-tight">Referral Program</h3>
            <p className="text-xs text-[#ff060a] font-bold uppercase tracking-widest">Earn 10% Monthly</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <Users className="w-3 h-3 text-[#ff060a]" />
              Network
            </div>
            <p className="text-[11px] text-white font-bold leading-tight">Grow Your Inner Circle</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <Trophy className="w-3 h-3 text-[#ff060a]" />
              Rewards
            </div>
            <p className="text-[11px] text-white font-bold leading-tight">Unlock Elite Status</p>
          </div>
        </div>

        <Link
          href={target}
          onClick={onClose}
          className="relative group/btn w-full h-12 rounded-xl bg-white text-black flex items-center justify-center gap-2 font-black text-xs uppercase tracking-[0.2em] transition-all duration-300 active:scale-95 shadow-[0_10px_20px_rgba(255,255,255,0.1)]"
        >
          Invite Friends
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Decorative scan line */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff060a]/50 to-transparent" />
    </motion.div>
  );
}
