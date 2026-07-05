'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import { PerformanceMonitor } from '@react-three/drei';
import MiningScene from './MiningScene';
import { WorldTreeExperience } from './WorldTreeExperience';

export const MiningHero = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [dpr, setDpr] = useState(1.5);
  const [showExperience, setShowExperience] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <section className="relative w-full h-screen bg-[#050505] overflow-hidden">
      <AnimatePresence>
        {showExperience && (
          <WorldTreeExperience onClose={() => setShowExperience(false)} />
        )}
      </AnimatePresence>

      {/* 3D Scene Container */}
      <div className="absolute inset-0 z-0">
        {isLoaded && (
          <Canvas
            shadows
            dpr={dpr}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              alpha: false,
              stencil: false,
              depth: true,
            }}
            camera={{ position: [0, 2, 10], fov: 45 }}
            className="w-full h-full"
          >
            <PerformanceMonitor
              onDecline={() => setDpr(1)}
              onIncline={() => setDpr(2)}
            />
            <Suspense fallback={null}>
              <MiningScene />
            </Suspense>
          </Canvas>
        )}
      </div>

      {/* Overlay Content */}
      <div className="relative z-10 w-full h-full flex items-center pointer-events-none">
        <div className="container mx-auto px-4 md:px-8 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="max-w-2xl text-left"
          >
            <div className="inline-block px-3 py-1 rounded-full border border-[#ff060a]/30 bg-[#ff060a]/10 text-[#ff060a] text-[10px] font-bold tracking-[0.3em] uppercase mb-6">
              TRON ECOSYSTEM
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] mb-8 tracking-tighter">
              MINING THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff060a] via-[#ff5a1f] to-[#ff3d00]">
                FUTURE.
              </span><br />
              GENERATING <span className="text-white">VALUE.</span>
            </h1>

            <p className="text-gray-400 text-sm md:text-lg lg:text-xl max-w-lg mb-10 leading-relaxed font-medium">
              Experience the power of decentralized mining.
              Secure, transparent and built for the next generation of digital wealth.
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mb-12">
              <div>
                <div className="text-[#ff5a1f] text-[10px] md:text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ff5a1f] animate-pulse" />
                  Total Mined
                </div>
                <div className="text-xl md:text-2xl font-black text-white tracking-tight">24,318.77 <span className="text-[10px] opacity-50 font-mono">TRX</span></div>
                <div className="text-[10px] text-gray-500 font-bold">≈ ,732,532.45</div>
              </div>
              <div>
                <div className="text-[#ff5a1f] text-[10px] md:text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ff5a1f] animate-pulse" />
                  Hashrate
                </div>
                <div className="text-xl md:text-2xl font-black text-white tracking-tight">839.25 <span className="text-[10px] opacity-50 font-mono">TH/s</span></div>
                <div className="text-[10px] text-green-500 font-bold">+12.45%</div>
              </div>
              <div className="hidden md:block">
                <div className="text-[#ff5a1f] text-[10px] md:text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ff5a1f] animate-pulse" />
                  Total Users
                </div>
                <div className="text-xl md:text-2xl font-black text-white tracking-tight">142.8k+</div>
                <div className="text-[10px] text-gray-500 font-bold">Active Miners</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pointer-events-auto">
              <button
                onClick={() => setShowExperience(true)}
                className="group relative px-6 md:px-8 py-3 md:py-4 bg-[#ff060a] text-white font-black text-[10px] md:text-xs uppercase tracking-[0.2em] rounded-sm overflow-hidden transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(255,6,10,0.4)]"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full transition-transform duration-300 group-hover:translate-y-0" />
                <span className="relative flex items-center gap-2">
                  Start Mining Now
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    →
                  </motion.span>
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Luxury Cinematic Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-black/40" />
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]" />
    </section>
  );
};

export default MiningHero;
