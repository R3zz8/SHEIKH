'use client';

import React, { Suspense, memo, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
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

  useFrame((state) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    // Ultra-smooth cinematic drift
    const targetX = Math.sin(t * 0.15) * 0.8;
    const targetY = 1 + Math.cos(t * 0.1) * 0.4;

    state.camera.position.lerp(new THREE.Vector3(targetX, targetY, 8), 0.02);
    state.camera.lookAt(0, 0, 0);
  });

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
              <ParticleField count={1500} />
              {/* Atmospheric dust layer */}
              <ParticleField count={400} />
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
    <section className="relative w-full min-h-screen bg-[#050505] overflow-hidden flex items-center justify-center pt-24 lg:pt-0">
      {/* Premium Dark Background with Subtle Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#ff4500] opacity-[0.03] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#ff6a00] opacity-[0.03] blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(10,10,10,0)_0%,rgba(5,5,5,1)_100%)]" />
      </div>

      {/* Main Content Overlay */}
      <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center pointer-events-none py-12 md:py-0">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-left order-2 lg:order-1"
        >
          <div className="inline-block px-3 py-1 rounded-full border border-[#ff4500]/30 bg-[#ff4500]/10 text-[#ff4500] text-xs font-bold tracking-widest uppercase mb-6">
            TRON Ecosystem
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] mb-6">
            FUTURE OF <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff060a] to-[#ff6a00]">
              DECENTRALIZED
            </span> <br />
            FINANCE
          </h1>
          <p className="text-gray-400 text-base md:text-lg lg:text-xl max-w-xl mb-10 leading-relaxed">
            Experience the next generation of Web3 technology with the TRON (TRX)
            holographic platform. Secure, scalable, and built for the future.
          </p>
          <div className="flex flex-wrap gap-4 pointer-events-auto">
            <button className="group relative px-6 md:px-8 py-3 md:py-4 bg-[#ff060a] text-white font-bold rounded-sm overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-[0_0_30px_rgba(255,6,10,0.6)]">
              <div className="absolute inset-0 bg-white/20 translate-y-full transition-transform duration-300 group-hover:translate-y-0" />
              <span className="relative">GET STARTED</span>
            </button>
            <button className="px-6 md:px-8 py-3 md:py-4 border border-white/10 text-white font-bold rounded-sm hover:bg-white/5 hover:border-white/30 transition-all duration-300">
              LEARN MORE
            </button>
          </div>
        </motion.div>

      <div className="relative h-[450px] sm:h-[500px] md:h-[600px] w-full pointer-events-auto order-1 lg:order-2 -mt-12 lg:mt-0">
          <Canvas
            shadows
            dpr={[1, 2]}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              alpha: true,
            }}
          >
          <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />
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
