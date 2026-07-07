'use client';

import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, TrendingUp, Shield, ChevronRight, LayoutDashboard, Loader2 } from 'lucide-react';
import * as THREE from 'three';
import { WorldTree, type EvolutionState } from './WorldTree/WorldTree';
import { MiningPaymentModal } from './MiningPaymentModal';
import Link from 'next/link';
import { MINING_PLANS } from '@/lib/constants/mining-plans';
import type { MiningPlan } from '@/lib/constants/mining-plans';

interface WorldTreeExperienceProps {
  onClose: () => void;
}

export const WorldTreeExperience = ({ onClose }: WorldTreeExperienceProps) => {
  const [activeState, setActiveState] = useState<EvolutionState>('Seed');
  const [showPlans, setShowPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<MiningPlan | null>(null);

  const states: EvolutionState[] = ['Seed', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Obsidian', 'Genesis', 'Eternal'];

  const handlePlanClick = (plan: MiningPlan) => {
    setSelectedPlan(plan);
    // Map Plan 1-8 to Evolution States
    const planIndex = MINING_PLANS.findIndex(p => p.id === plan.id);
    if (planIndex !== -1 && states[planIndex]) {
      setActiveState(states[planIndex]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#050505] flex flex-col overflow-hidden"
    >
      <AnimatePresence>
        {selectedPlan && (
          <MiningPaymentModal
            plan={selectedPlan}
            onClose={() => setSelectedPlan(null)}
            onSuccess={() => {
              setSelectedPlan(null);
              setShowPlans(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Cinematic 3D Background */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: false }}>
          <color attach="background" args={['#050505']} />
          <fog attach="fog" args={['#050505', 5, 20]} />

          <PerspectiveCamera makeDefault position={[0, 2, 10]} fov={45} />

          <Suspense fallback={null}>
            <WorldTree state={activeState} />
            <ContactShadows opacity={0.4} scale={20} blur={24} far={10} resolution={256} color="#000000" />
            <Environment preset="night" />

            <EffectComposer multisampling={4}>
              <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} radius={0.4} />
              <Vignette eskil={false} offset={0.1} darkness={1.1} />
              <ChromaticAberration offset={new THREE.Vector2(0.001, 0.001)} />
            </EffectComposer>
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.5}
          />
        </Canvas>
      </div>

      {/* Header UI */}
      <div className="relative z-10 p-6 md:p-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-[#ff060a]/20 border border-[#ff060a]/40 flex items-center justify-center">
            <Zap className="w-5 h-5 text-[#ff060a]" />
          </div>
          <div>
            <h2 className="text-white font-black uppercase tracking-[0.3em] text-xs">Mining Reactor Core</h2>
            <p className="text-gray-500 text-[10px] font-mono">STATUS: SYNCHRONIZING_WITH_BLOCKCHAIN</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-12 h-12 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl flex items-center justify-center text-white hover:bg-white/10 transition-all group pointer-events-auto"
        >
          <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* Evolution Selector - Left Panel */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-6 md:px-20 pointer-events-none">
        <div className="max-w-md pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-[#ff060a] text-[10px] font-black tracking-[0.4em] uppercase mb-4">Ecosystem Evolution</div>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-8 leading-none uppercase">
              THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff060a] to-[#ff6a00]">WORLD</span> <br /> TREE.
            </h1>

            <div className="grid grid-cols-4 gap-2 mb-12">
              {states.map((s, idx) => (
                <button
                  key={s}
                  onClick={() => {
                    setActiveState(s);
                    // Also select the corresponding plan if possible to show info
                    if (MINING_PLANS[idx]) {
                      // We don't necessarily want to open the modal, just highlight
                    }
                  }}
                  className={cn(
                    "px-3 py-2 text-[8px] font-bold uppercase tracking-widest border rounded transition-all",
                    activeState === s
                      ? "bg-[#ff060a] border-[#ff060a] text-white shadow-[0_0_15px_rgba(255,6,10,0.5)]"
                      : "border-white/10 text-gray-500 hover:border-white/30 hover:text-white"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-[#ff060a] group-hover:border-[#ff060a]/30 transition-all">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-1">Growth Multiplier</h4>
                  <p className="text-gray-500 text-[10px] leading-relaxed">Expand your mining power. Larger trees generate exponential rewards through the Crypto Vault reactor.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-[#ff060a] group-hover:border-[#ff060a]/30 transition-all">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-1">Vault Security</h4>
                  <p className="text-gray-500 text-[10px] leading-relaxed">Your mining assets are protected by cold storage and institutional-grade encryption protocols.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Plans Sidebar - Right Panel */}
      <AnimatePresence>
        {showPlans && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="absolute top-0 right-0 h-full w-full md:w-[450px] bg-black/60 backdrop-blur-3xl border-l border-white/10 z-20 p-10 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xl font-black text-white uppercase tracking-widest">Select Plan</h3>
              <button onClick={() => setShowPlans(false)} className="text-gray-500 hover:text-white transition-colors">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
            </div>

            <div className="space-y-4">
              {MINING_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => handlePlanClick(plan)}
                  className="w-full p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#ff060a]/30 hover:bg-[#ff060a]/5 transition-all text-left group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="text-[#ff060a] text-[8px] font-black tracking-widest uppercase mb-1">{plan.durationDays} Days Lock</div>
                      <div className="text-lg font-black text-white group-hover:text-[#ff060a] transition-colors">{plan.name} Reactor</div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-500 text-sm font-black">+{(plan.monthlyRoi * 100).toFixed(0)}%</div>
                      <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">Monthly</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-gray-500 font-bold uppercase tracking-widest">Range</span>
                    <span className="text-white font-black">
                      {plan.minInvestment} - {plan.maxInvestment || '∞'} USDT
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Call to Action */}
      <div className="relative z-10 p-6 md:p-20 flex flex-wrap items-end justify-between gap-8 pointer-events-none">
        <div className="max-w-xs pointer-events-auto">
          <div className="flex items-center gap-6 mb-4">
            <div>
              <div className="text-gray-500 text-[8px] font-bold uppercase tracking-widest mb-1">Current Hashrate</div>
              <div className="text-xl font-black text-white">839.25 <span className="text-[10px] opacity-30">TH/S</span></div>
            </div>
            <div>
              <div className="text-gray-500 text-[8px] font-bold uppercase tracking-widest mb-1">Network Power</div>
              <div className="text-xl font-black text-white">12.8 <span className="text-[10px] opacity-30">EH/S</span></div>
            </div>
          </div>
          <Link
            href="/mining/dashboard"
            className="flex items-center gap-2 text-[10px] font-black text-[#ff060a] uppercase tracking-[0.2em] hover:translate-x-2 transition-transform"
          >
            <LayoutDashboard className="w-3 h-3" />
            Go to Command Center
          </Link>
        </div>

        <div className="pointer-events-auto">
          {!showPlans && (
            <button
              onClick={() => setShowPlans(true)}
              className="group relative px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-[0.3em] overflow-hidden hover:scale-105 transition-all shadow-[0_0_50px_rgba(255,255,255,0.2)]"
            >
              <div className="absolute inset-0 bg-[#ff060a] translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative group-hover:text-white transition-colors flex items-center gap-3">
                Deploy Mining Plan
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Background Decorative Gradients */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-[#ff060a]/5 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-[#00ffff]/5 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />
    </motion.div>
  );
};

const cn = (...classes: (string | undefined | boolean)[]) => classes.filter(Boolean).join(' ');
