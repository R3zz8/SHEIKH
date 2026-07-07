'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useRouter } from 'next/navigation';
import { ArrowRight, Gift, Users, Trophy, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import BeaconScene from './BeaconScene';
import { useAuth } from '@/hooks/useAuth';
import { usePathname } from 'next/navigation';
import ErrorBoundary from '@/components/ErrorBoundary';

/**
 * ReferralBeacon - Premium floating CTA component.
 */
export default function ReferralBeacon() {
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExploding, setIsExploding] = useState(false);
  const [badgeIndex, setBadgeIndex] = useState(0);
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { scrollY } = useScroll();

  // Subtle scroll following
  const yRange = useTransform(scrollY, [0, 1000], [0, 50]);
  const ySpring = useSpring(yRange, { stiffness: 100, damping: 30 });

  const badges = ["NEW", "10% Monthly", "Earn Together", "Exclusive"];

  useEffect(() => {
    const interval = setInterval(() => {
      setBadgeIndex((prev) => (prev + 1) % badges.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [badges.length]);

  // Reset explosion state on route change to prevent black screen overlay
  useEffect(() => {
    setIsExploding(false);
  }, [pathname]);

  const handleOpenReferral = () => {
    setIsExploding(true);
    const target = user ? '/referral-program/dashboard' : '/referral-program';
    setTimeout(() => {
      router.push(target);
    }, 800);
  };

  return (
    <>
      <AnimatePresence>
        {isExploding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black backdrop-blur-3xl flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.1, opacity: 1 }}
              animate={{ scale: 20, opacity: 0 }}
              transition={{ duration: 1, ease: "easeIn" }}
              className="w-20 h-20 bg-gradient-to-r from-[#ff060a] via-[#cc00ff] to-[#0066ff] rounded-full blur-3xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{ y: ySpring }}
        className="fixed top-12 md:top-24 right-4 md:right-8 z-[60] hidden sm:block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsExpanded(false);
        }}
      >
        <div className="relative flex items-center justify-end">
          {/* CTA PANEL */}
          <AnimatePresence>
            {(isHovered || isExpanded) && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.95, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 20, scale: 0.95, filter: 'blur(10px)' }}
                className="absolute right-full mr-6 w-72 p-6 rounded-3xl bg-[#050505]/40 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden group/panel"
              >
                {/* Animated Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#ff060a]/10 via-transparent to-[#0066ff]/10 opacity-50 group-hover/panel:opacity-100 transition-opacity duration-700" />

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ff060a]/20 flex items-center justify-center border border-[#ff060a]/30">
                      <Gift className="w-5 h-5 text-[#ff060a]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white uppercase tracking-wider leading-none mb-1">Grow Your Crypto Network</h4>
                      <div className="h-4 overflow-hidden">
                        <AnimatePresence mode="wait">
                          <motion.p
                            key={badgeIndex}
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -10, opacity: 0 }}
                            className="text-[10px] text-[#ff060a] font-black uppercase tracking-widest"
                          >
                            {badges[badgeIndex]}
                          </motion.p>
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-[10px] font-bold text-gray-300 uppercase tracking-tighter">
                      <Users className="w-3 h-3 text-[#ff060a]" />
                      Invite Friends
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-gray-300 uppercase tracking-tighter">
                      <Trophy className="w-3 h-3 text-[#ff060a]" />
                      Earn Monthly Rewards
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-gray-300 uppercase tracking-tighter">
                      <Zap className="w-3 h-3 text-[#ff060a]" />
                      Unlock Exclusive Bonuses
                    </div>
                  </div>

                  {/* LIQUID GLASS BUTTON */}
                  <button
                    onClick={handleOpenReferral}
                    className="group/btn relative w-full h-12 rounded-xl overflow-hidden transition-all duration-500 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {/* Liquid Effect Background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#ff060a] to-[#ff4500] group-hover/btn:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.2)_0%,_transparent_70%)]" />

                    <div className="relative z-10 flex items-center justify-center gap-2 text-white text-[11px] font-black uppercase tracking-widest">
                      <span>Open Referral Program</span>
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </div>

                    {/* Shine effect */}
                    <div className="absolute top-0 -left-[100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-25deg] group-hover/btn:animate-shine" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3D BEACON CONTAINER */}
          <motion.div
            animate={{
              scale: isHovered ? 1.1 : 0.8,
              filter: isHovered ? 'drop-shadow(0 0 30px rgba(255,6,10,0.4))' : 'drop-shadow(0 0 10px rgba(0,0,0,0.5))',
            }}
            className="w-20 h-20 md:w-24 md:h-24 cursor-pointer relative transition-all duration-500"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent rounded-full border border-white/10 pointer-events-none" />

            <Suspense fallback={<div className="w-full h-full rounded-full bg-gray-900 animate-pulse" />}>
              <ErrorBoundary fallback={<div className="w-full h-full rounded-full bg-gray-900 border border-[#ff060a]/20 flex items-center justify-center text-[#ff060a] text-[10px] font-black">CV</div>}>
                <Canvas className="w-full h-full pointer-events-none">
                  <BeaconScene isHovered={isHovered} isExploding={isExploding} />
                  <EffectComposer multisampling={0}>
                    <Bloom
                      intensity={isHovered ? 2.5 : 1.5}
                      luminanceThreshold={0.2}
                      luminanceSmoothing={0.9}
                      mipmapBlur
                    />
                  </EffectComposer>
                </Canvas>
              </ErrorBoundary>
            </Suspense>

            {/* Micro-interaction Overlay */}
            <motion.div
              animate={{
                opacity: isHovered ? 1 : [0.4, 0.6, 0.4],
                scale: isHovered ? 1.2 : 1,
              }}
              transition={{ repeat: isHovered ? 0 : Infinity, duration: 2 }}
              className="absolute inset-0 rounded-full border-2 border-[#ff060a]/20 pointer-events-none"
            />
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
