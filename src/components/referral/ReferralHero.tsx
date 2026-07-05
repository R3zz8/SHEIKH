'use client';
import React from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { ArrowRight, Zap, Shield, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

const Referral3DScene = dynamic(() => import('./Referral3DScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-br from-red-950/20 to-black/20 animate-pulse" />
});

export default function ReferralHero() {
  const { user } = useAuth();
  const target = user ? '/referral-program/dashboard' : '/referral-program';

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden py-20">
      <Referral3DScene />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-black z-[1]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,6,10,0.1),transparent_70%)] z-[1]" />
      <div className="container relative z-10 mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8">
            <Zap className="w-4 h-4 text-[#ff060a]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Institutional Referral Program</span>
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter text-white mb-8 leading-[0.9]">
            Invite & <span className="text-[#ff060a] italic">Earn</span> <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/40">Crypto Vault.</span>
          </h1>
          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12">
            Join our premium network. Earn up to <span className="text-white font-bold">10% commission</span> on every successful deposit from your referrals.
          </p>

          <Link
            href={target}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#ff060a] text-white font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,6,10,0.3)]"
          >
            <span>Start Earning Now</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
