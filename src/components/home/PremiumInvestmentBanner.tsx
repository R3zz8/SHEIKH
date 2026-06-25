'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Cpu, ShieldCheck, ArrowRight, TrendingUp, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const PremiumInvestmentBanner = () => {
  return (
    <section className="container mx-auto px-6 pt-0 pb-0 md:py-24 relative z-30 overflow-hidden">
      <div className="grid grid-cols-10 md:grid-cols-1 lg:grid-cols-10 gap-2 md:gap-6">

        {/* Main Hero Card (70%) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="col-span-7 md:col-span-full lg:col-span-7 group relative"
        >
          <TiltCard className="h-full min-h-[280px] md:min-h-[500px] flex flex-col justify-center p-4 min-[375px]:p-6 md:p-12 overflow-hidden rounded-[24px] md:rounded-[32px] bg-[#090909] border border-white/10 backdrop-blur-[24px] shadow-2xl">
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#FF7A00]/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#FF7A00]/5 blur-[100px] rounded-full pointer-events-none" />

            {/* Content Container */}
            <div className="relative z-10 max-w-xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-1.5 md:gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-white/5 border border-white/10 mb-4 md:mb-8"
              >
                <Sparkles className="w-3 h-3 md:w-4 h-4 text-[#FF7A00]" />
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7A00]">PREMIUM INVESTING</span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-2xl min-[375px]:text-[28px] min-[393px]:text-[32px] min-[430px]:text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tighter mb-2 md:mb-6 leading-[1.1]"
              >
                Invest <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A00] to-[#FF9A3C]">
                  Beyond Limits
                </span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-zinc-400 text-[13px] min-[375px]:text-sm min-[393px]:text-[15px] sm:text-base md:text-lg mb-4 md:mb-10 leading-relaxed max-w-md"
              >
                Build long-term digital wealth with premium crypto investment strategies powered by CryptoVault.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap gap-2 md:gap-4"
              >
                <button className="group/btn relative px-4 py-3 min-[375px]:py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-[#FF7A00] text-white text-[10px] min-[375px]:text-xs md:text-base font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,122,0,0.3)]">
                  <span className="relative z-10 flex items-center gap-1 md:gap-2">
                    Explore
                    <ArrowRight className="w-3 h-3 md:w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                </button>
                <button className="px-4 py-3 min-[375px]:py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-white text-[10px] min-[375px]:text-xs md:text-base font-bold hover:bg-white/10 transition-all hover:border-white/20">
                  Portfolio
                </button>
              </motion.div>
            </div>

            {/* Artwork Positioning */}
            <div className="absolute top-0 right-0 h-full w-full lg:w-1/2 pointer-events-none overflow-hidden flex items-center justify-end">
                <motion.div
                    animate={{
                        y: [0, -20, 0],
                        rotate: [0, 2, 0]
                    }}
                    transition={{
                        duration: 6,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="relative w-full h-full opacity-30 sm:opacity-50 lg:opacity-100"
                >
                    <Image
                        src="/images/home/premium-nft-hero.webp"
                        alt="Premium NFT Artwork"
                        fill
                        className="object-contain object-right mask-fade-left"
                        priority
                    />
                </motion.div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Right Column (30%) */}
        <div className="col-span-3 md:col-span-full lg:col-span-3 flex flex-col gap-2 md:gap-6">

          {/* Top Small Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex-1 group"
          >
            <TiltCard className="h-full p-4 min-[375px]:p-5 md:p-8 rounded-[24px] md:rounded-[32px] bg-[#090909] border border-white/10 backdrop-blur-[24px] flex flex-col justify-between overflow-hidden relative">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#FF7A00]/10 blur-3xl rounded-full" />

              <div className="relative z-10">
                <div className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 md:w-12 md:h-12 rounded-lg min-[375px]:rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3 md:mb-6 group-hover:scale-110 transition-transform duration-500">
                  <Cpu className="w-4 h-4 md:w-6 md:h-6 text-[#FF7A00]" />
                  <div className="absolute inset-0 bg-[#FF7A00]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-[12px] md:text-xl font-bold text-white mb-1 md:mb-2 leading-tight">AI Portfolio</h3>
                <p className="text-zinc-500 text-[10px] md:text-sm leading-relaxed">
                  AI-driven asset allocation for growth.
                </p>
              </div>

              <div className="mt-4 md:mt-8 flex items-center gap-1 md:gap-2 text-[#FF7A00] text-[8px] md:text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                Active <TrendingUp className="w-2 h-2 md:w-3 md:h-3" />
              </div>
            </TiltCard>
          </motion.div>

          {/* Bottom Small Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex-1 group"
          >
            <TiltCard className="h-full p-4 min-[375px]:p-5 md:p-8 rounded-[24px] md:rounded-[32px] bg-[#090909] border border-white/10 backdrop-blur-[24px] flex flex-col justify-between overflow-hidden relative">
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[#22C55E]/5 blur-3xl rounded-full" />

              <div className="relative z-10">
                <div className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 md:w-12 md:h-12 rounded-lg min-[375px]:rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3 md:mb-6 group-hover:scale-110 transition-transform duration-500">
                  <ShieldCheck className="w-4 h-4 md:w-6 md:h-6 text-[#22C55E]" />
                  <div className="absolute inset-0 bg-[#22C55E]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-[12px] md:text-xl font-bold text-white mb-1 md:mb-2 leading-tight">Secure Vault</h3>
                <p className="text-zinc-500 text-[10px] md:text-sm leading-relaxed">
                  Institutional-grade asset security.
                </p>
              </div>

              <div className="mt-4 md:mt-8 flex items-center gap-1 md:gap-2 text-[#22C55E] text-[8px] md:text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                EAL6+ <ShieldCheck className="w-2 h-2 md:w-3 md:h-3" />
              </div>
            </TiltCard>
          </motion.div>

        </div>
      </div>

      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        .mask-fade-left {
          mask-image: linear-gradient(to left, black 60%, transparent 100%);
        }
      `}</style>
    </section>
  );
};

const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      <div style={{ transform: "translateZ(50px)" }} className="h-full w-full">
        {children}
      </div>
    </motion.div>
  );
};

export default PremiumInvestmentBanner;
