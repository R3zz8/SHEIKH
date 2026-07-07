'use client';

import React, { memo } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Cpu, ShieldCheck, ArrowRight, TrendingUp, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const PremiumMiningBanner = () => {
  return (
    <section className="container mx-auto px-4 md:px-6 pt-0 pb-0 md:py-24 relative z-30 overflow-hidden" aria-labelledby="hero-headline">
      {/* Background Ambient Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.03, 0.07, 0.03],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-[#FF7A00] blur-[150px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.02, 0.05, 0.02],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-[#FF7A00] blur-[120px]"
        />
      </div>

      <div className="grid grid-cols-10 md:grid-cols-1 lg:grid-cols-10 gap-2.5 md:gap-8 relative z-10">

        {/* Main Hero Card (70%) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="col-span-7 md:col-span-full lg:col-span-7 group relative"
        >
          <TiltCard className="h-full min-h-[320px] md:min-h-[550px] flex flex-col justify-center p-5 min-[375px]:p-6 md:p-16 overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-gradient-to-br from-[#121212]/80 to-[#050505]/95 border border-white/10 backdrop-blur-3xl shadow-[0_30px_100px_rgba(0,0,0,0.8)] relative">

            {/* Animated Glow Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,122,0,0.05)_0%,transparent_70%)] pointer-events-none" />

            {/* Floating Dust Particles */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -60, 0],
                    x: [0, Math.random() * 40 - 20, 0],
                    opacity: [0, 0.4, 0],
                    scale: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 8 + Math.random() * 8,
                    repeat: Infinity,
                    delay: Math.random() * 5,
                  }}
                  className="absolute w-1 h-1 bg-white/40 rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                />
              ))}
            </div>

            {/* Content Container */}
            <div className="relative z-10 max-w-xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-[#FF7A00]/10 border border-[#FF7A00]/20 mb-4 md:mb-10 backdrop-blur-md"
                aria-label="Premium Digital Wealth Status"
              >
                <Sparkles className="w-3 h-3 text-[#FF7A00] animate-pulse" />
                <span className="text-[8px] md:text-xs font-black uppercase tracking-[0.25em] text-[#FF7A00]">Premium Digital Wealth</span>
              </motion.div>

              <motion.h2
                id="hero-headline"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-[2.2rem] min-[375px]:text-[2.5rem] sm:text-6xl md:text-8xl font-black text-white tracking-tighter mb-3 md:mb-8 leading-[0.95]"
              >
                Mine <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A00] via-[#FFAE42] to-[#FF7A00] bg-[length:200%_auto] animate-gradient-slow">
                  Beyond Limits
                </span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-zinc-400 text-xs min-[375px]:text-sm md:text-xl mb-6 md:mb-14 leading-relaxed max-w-md font-medium"
              >
                Institutional-grade digital asset growth powered by <span className="text-white font-bold">Crypto Vault.</span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap gap-3 md:gap-6"
              >
                <motion.button
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group/btn relative px-6 py-3.5 min-[375px]:px-8 min-[375px]:py-4 md:px-12 md:py-6 rounded-xl md:rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#FF9A3C] text-white text-[11px] min-[375px]:text-sm md:text-lg font-black transition-all shadow-[0_15px_40px_rgba(255,122,0,0.4)] overflow-hidden"
                  aria-label="Start Mining Now"
                >
                  <span className="relative z-10 flex items-center gap-2 md:gap-3">
                    Start Mining
                    <ArrowRight className="w-3.5 h-3.5 md:w-6 h-6 group-hover/btn:translate-x-2 transition-transform duration-300" />
                  </span>
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 scale-0 group-hover/btn:scale-150 rounded-full origin-center blur-2xl" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/btn:animate-shimmer pointer-events-none" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3.5 min-[375px]:px-8 min-[375px]:py-4 md:px-12 md:py-6 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-white text-[11px] min-[375px]:text-sm md:text-lg font-black backdrop-blur-xl transition-all flex items-center gap-2 md:gap-3 group/sec hover:border-white/20"
                  aria-label="View Portfolio"
                >
                  Portfolio
                  <div className="relative overflow-hidden w-3.5 h-3.5 md:w-6 md:h-6">
                    <ArrowRight className="absolute inset-0 group-hover/sec:translate-x-full transition-transform duration-300" />
                    <ArrowRight className="absolute inset-0 -translate-x-full group-hover/sec:translate-x-0 transition-transform duration-300 text-[#FF7A00]" />
                  </div>
                </motion.button>
              </motion.div>
            </div>

            {/* Artwork Positioning */}
            <div className="absolute top-0 right-0 h-full w-full lg:w-3/5 pointer-events-none overflow-hidden flex items-center justify-end">
                <motion.div
                    animate={{
                        y: [0, -30, 0],
                        rotate: [0, 4, 0],
                        scale: [1, 1.02, 1],
                    }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="relative w-full h-full opacity-20 sm:opacity-40 lg:opacity-100"
                >
                    <Image
                        src="/images/home/premium-nft-hero.webp"
                        alt="Premium NFT Artwork"
                        fill
                        className="object-contain object-right mask-fade-left scale-125 md:scale-100 translate-x-12 md:translate-x-0"
                        priority
                    />
                </motion.div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Right Column (30%) */}
        <div className="col-span-3 md:col-span-full lg:col-span-3 flex flex-col gap-2.5 md:gap-8">

          {/* AI Portfolio Widget */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -4 }}
            className="flex-1 group"
            aria-label="AI Portfolio Neural Optimizer"
          >
            <TiltCard className="h-full p-3.5 min-[375px]:p-5 md:p-10 rounded-[1.5rem] md:rounded-[2rem] bg-[#121212]/60 border border-white/10 backdrop-blur-2xl flex flex-col justify-between overflow-hidden relative shadow-2xl hover:border-[#FF7A00]/30 transition-colors duration-500">
              <motion.div
                animate={{ opacity: [0.05, 0.1, 0.05], scale: [1, 1.2, 1] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="absolute -top-12 -right-12 w-40 h-40 bg-[#FF7A00]/20 blur-[80px] rounded-full"
              />

              <div className="relative z-10">
                <div className="w-8 h-8 min-[375px]:w-10 min-[375px]:h-10 md:w-16 md:h-16 rounded-lg min-[375px]:rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3 md:mb-10 group-hover:border-[#FF7A00]/50 transition-all duration-500 relative overflow-hidden">
                  <Cpu className="w-4 h-4 min-[375px]:w-5 min-[375px]:h-5 md:w-8 md:h-8 text-[#FF7A00] relative z-10" />
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent,rgba(255,122,0,0.2),transparent)]"
                  />
                  <div className="absolute inset-0 bg-[#FF7A00]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-[10px] min-[375px]:text-xs md:text-3xl font-black text-white mb-1 md:mb-4 tracking-tight uppercase leading-none">AI Portfolio</h3>
                <p className="text-zinc-500 text-[8px] min-[375px]:text-[10px] md:text-lg leading-tight md:leading-relaxed font-medium">
                  Next-gen neural optimization.
                </p>
              </div>

              <div className="mt-3 md:mt-12 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5 md:gap-3">
                  <div className="relative flex items-center justify-center">
                    <span className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 rounded-full bg-[#FF7A00] shadow-[0_0_10px_#FF7A00]" />
                    <span className="absolute w-1.5 h-1.5 md:w-2.5 md:h-2.5 rounded-full bg-[#FF7A00] animate-ping" />
                  </div>
                  <span className="text-[7px] md:text-xs font-black text-[#FF7A00] uppercase tracking-[0.1em] md:tracking-[0.2em] whitespace-nowrap">Active</span>
                </div>
                <TrendingUp className="w-3 h-3 md:w-6 h-6 text-[#FF7A00] opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all" />
              </div>
            </TiltCard>
          </motion.div>

          {/* Secure Vault Widget */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            whileHover={{ y: -4 }}
            className="flex-1 group"
            aria-label="Secure Vault Encryption Status"
          >
            <TiltCard className="h-full p-3.5 min-[375px]:p-5 md:p-10 rounded-[1.5rem] md:rounded-[2rem] bg-[#121212]/60 border border-white/10 backdrop-blur-2xl flex flex-col justify-between overflow-hidden relative shadow-2xl hover:border-white/30 transition-colors duration-500">
              <motion.div
                animate={{ opacity: [0.03, 0.08, 0.03], scale: [1, 1.3, 1] }}
                transition={{ duration: 8, repeat: Infinity, delay: 1 }}
                className="absolute -bottom-16 -right-16 w-48 h-48 bg-white/5 blur-[100px] rounded-full"
              />

              <div className="relative z-10">
                <div className="w-8 h-8 min-[375px]:w-10 min-[375px]:h-10 md:w-16 md:h-16 rounded-lg min-[375px]:rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3 md:mb-10 group-hover:border-white/40 transition-all duration-500 relative">
                  <ShieldCheck className="w-4 h-4 min-[375px]:w-5 min-[375px]:h-5 md:w-8 md:h-8 text-white relative z-10" />
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg min-[375px]:rounded-xl md:rounded-2xl" />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0, 0.2, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute inset-0 bg-white rounded-lg min-[375px]:rounded-xl md:rounded-2xl blur-xl"
                  />
                </div>
                <h3 className="text-[10px] min-[375px]:text-xs md:text-3xl font-black text-white mb-1 md:mb-4 tracking-tight uppercase leading-none">Secure Vault</h3>
                <p className="text-zinc-500 text-[8px] min-[375px]:text-[10px] md:text-lg leading-tight md:leading-relaxed font-medium">
                  Quantum encryption.
                </p>
              </div>

              <div className="mt-3 md:mt-12 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5 md:gap-3">
                  <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 rounded-full bg-white/20 group-hover:bg-white/40 transition-colors" />
                  <span className="text-[7px] md:text-xs font-black text-white/50 group-hover:text-white/80 uppercase tracking-[0.1em] md:tracking-[0.2em] whitespace-nowrap transition-colors">EAL7</span>
                </div>
                <Zap className="w-3 h-3 md:w-6 h-6 text-white/20 group-hover:text-white group-hover:drop-shadow-[0_0_8px_white] transition-all" />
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
        @keyframes gradient-slow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-slow {
          background-size: 200% auto;
          animation: gradient-slow 8s linear infinite;
        }
        .mask-fade-left {
          mask-image: linear-gradient(to left, black 60%, transparent 100%);
        }
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </section>
  );
};

const TiltCard = memo(({ children, className }: { children: React.ReactNode, className?: string }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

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
      className={cn("perspective-1000", className)}
    >
      <div style={{ transform: "translateZ(30px)" }} className="h-full w-full">
        {children}
      </div>
    </motion.div>
  );
});

TiltCard.displayName = 'TiltCard';

const MemoizedPremiumMiningBanner = memo(PremiumMiningBanner);
MemoizedPremiumMiningBanner.displayName = 'PremiumMiningBanner';

export default MemoizedPremiumMiningBanner;
