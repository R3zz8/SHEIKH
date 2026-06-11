'use client';

import React, { Suspense, memo, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { motion, useReducedMotion } from 'framer-motion';
import TronLogo from './TronLogo';
import EnergyRings from './EnergyRings';
import ParticleField from './ParticleField';
import HologramScanner from './HologramScanner';
import SceneLights from './SceneLights';

const Scene = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <SceneLights />

      <Suspense fallback={null}>
        <group position={[0, 0, 0]}>
          <TronLogo />
          {!prefersReducedMotion && (
            <>
              <EnergyRings />
              <HologramScanner />
              <ParticleField count={1200} />
            </>
          )}
        </group>

        {/* Environment for reflections */}
        <Environment files="/assets/hdri/potsdamer_platz_1k.hdr" />
      </Suspense>

      {/* Post-processing for that premium holographic look */}
      {/* @ts-expect-error disableNormalPass is a valid prop but might missing in types */}
      <EffectComposer disableNormalPass>
        <Bloom
          luminanceThreshold={0.2}
          mipmapBlur
          intensity={1.5}
          radius={0.4}
        />
      </EffectComposer>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 2.5}
        maxPolarAngle={Math.PI / 1.5}
      />
    </>
  );
};

export const TronHologramHero = memo(() => {
  return (
    <section className="relative w-full h-[80vh] md:h-screen bg-[#050505] overflow-hidden flex items-center justify-center">
      {/* Premium Dark Background with Subtle Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#ff4500] opacity-[0.03] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#ff6a00] opacity-[0.03] blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(10,10,10,0)_0%,rgba(5,5,5,1)_100%)]" />
      </div>

      {/* Main Content Overlay */}
      <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-left"
        >
          <div className="inline-block px-3 py-1 rounded-full border border-[#ff4500]/30 bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold tracking-widest uppercase mb-6">
            TRON Ecosystem
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-none mb-6">
            FUTURE OF <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff060a] to-[#ff6a00]">
              DECENTRALIZED
            </span> <br />
            FINANCE
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-xl mb-10 leading-relaxed">
            Experience the next generation of Web3 technology with the TRON (TRX)
            holographic platform. Secure, scalable, and built for the future.
          </p>
          <div className="flex flex-wrap gap-4 pointer-events-auto">
            <button className="px-8 py-4 bg-[#ff060a] text-white font-bold rounded-sm hover:bg-[#ff4500] transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(255,6,10,0.4)]">
              GET STARTED
            </button>
            <button className="px-8 py-4 border border-white/10 text-white font-bold rounded-sm hover:bg-white/5 transition-all duration-300">
              LEARN MORE
            </button>
          </div>
        </motion.div>

        <div className="relative h-[400px] md:h-[600px] w-full pointer-events-auto">
          <Canvas
            shadows
            dpr={[1, 2]}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              alpha: true,
            }}
          >
            <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={40} />
            <Scene />
          </Canvas>
        </div>
      </div>

      {/* Cyberpunk Decorative Elements */}
      <div className="absolute bottom-10 left-10 text-white/20 text-[10px] font-mono tracking-[0.2em] hidden md:block">
        CORE_VERSION: 1.0.4 <br />
        STATUS: STABLE <br />
        ENCRYPTION: AES-256-GCM
      </div>

      <div className="absolute top-10 right-10 flex gap-4 hidden md:flex">
        <div className="w-1 h-1 bg-[#ff060a]" />
        <div className="w-1 h-1 bg-[#ff060a]" />
        <div className="w-1 h-1 bg-[#ff060a]" />
      </div>
    </section>
  );
});

TronHologramHero.displayName = 'TronHologramHero';

export default TronHologramHero;
