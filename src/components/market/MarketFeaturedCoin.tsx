'use client';

import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  Sphere,
  OrbitControls,
  PerspectiveCamera,
  Environment,
  ContactShadows
} from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarket } from '@/lib/market/market-provider';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as THREE from 'three';

const COIN_CYL_GEOM_1 = new THREE.CylinderGeometry(2, 2, 0.3, 64);
const COIN_CYL_GEOM_2 = new THREE.CylinderGeometry(2.05, 2.05, 0.32, 64);
const COIN_SPHERE_GEOM = new THREE.SphereGeometry(0.1, 16, 16);

const COIN_MATERIAL_1 = new THREE.MeshStandardMaterial({
  color: "#ffc107",
  metalness: 0.9,
  roughness: 0.1,
  emissive: "#ffc107",
  emissiveIntensity: 0.2
});

const COIN_MATERIAL_2 = new THREE.MeshStandardMaterial({
  color: "#b8860b",
  metalness: 1,
  roughness: 0.2
});

const DOT_GLOW_MATERIAL = new THREE.MeshBasicMaterial({ color: "#ff060a" });

const CoinModel = ({ imageUrl }: { imageUrl: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1.5}>
      <mesh ref={meshRef} geometry={COIN_CYL_GEOM_1} material={COIN_MATERIAL_1}>
        <mesh position={[0, 0, 0]} geometry={COIN_CYL_GEOM_2} material={COIN_MATERIAL_2} />
      </mesh>

      <mesh position={[2.5, 0, 0]} geometry={COIN_SPHERE_GEOM} material={DOT_GLOW_MATERIAL} />
      <mesh position={[-2.5, 0, 0]} geometry={COIN_SPHERE_GEOM} material={DOT_GLOW_MATERIAL} />
    </Float>
  );
};

const Scene = ({ imageUrl }: { imageUrl: string }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" castShadow />
      <pointLight position={[-10, -10, -10]} intensity={1} color="#ff060a" />

      <CoinModel imageUrl={imageUrl} />

      <Environment preset="city" />
      <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />

      <EffectComposer>
        <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} height={300} intensity={1.5} />
        <ChromaticAberration offset={new THREE.Vector2(0.001, 0.001)} />
      </EffectComposer>
    </>
  );
};

export const MarketFeaturedCoin = () => {
  const { data } = useMarket();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!data) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % data.coins.length);
    }, 20000);
    return () => clearInterval(interval);
  }, [data]);

  const coin = data?.coins[index];
  if (!coin) return null;

  return (
    <div className="relative w-full h-[500px] md:h-[600px] rounded-3xl overflow-hidden bg-gradient-to-br from-[#0a0a0a] to-[#050505] border border-white/5 group">
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#ff060a]/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full animate-pulse delay-1000" />
      </div>

      <div className="absolute inset-0 z-10 flex flex-col md:flex-row items-center">
        <div className="w-full md:w-1/2 h-full relative">
          <Suspense fallback={null}>
            <Canvas shadows dpr={[1, 2]}>
               <Scene imageUrl={coin.image} />
               <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
          </Suspense>

          <div className="absolute bottom-12 left-12 flex items-center gap-4">
             <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl">
               <span className="text-[10px] font-black text-[#ff060a] uppercase tracking-widest animate-pulse">Live Rendering</span>
             </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={coin.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.6, ease: "circOut" }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 relative">
                      <Image src={coin.image} alt={coin.name} fill className="object-contain" />
                   </div>
                   <div>
                     <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-none">
                       {coin.name}
                     </h2>
                     <span className="text-xl font-bold text-gray-500 uppercase tracking-widest">{coin.symbol}</span>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                   <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Market Valuation</p>
                   <p className="text-3xl font-mono font-bold text-white">
                     ${coin.current_price.toLocaleString()}
                   </p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Performance (24H)</p>
                   <p className={cn(
                     "text-3xl font-mono font-bold",
                     coin.price_change_percentage_24h >= 0 ? "text-green-500" : "text-red-500"
                   )}>
                     {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                   </p>
                </div>
              </div>

              <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-md font-medium">
                {coin.name} continues to show {coin.price_change_percentage_24h >= 0 ? 'strong bullish' : 'notable bearish'} pressure in the current market cycle. AI analysis indicates high liquidity levels around the ${coin.current_price.toLocaleString()} mark.
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                 <button className="px-8 py-4 rounded-xl bg-[#ff060a] text-white font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:scale-105 transition-transform shadow-[0_15px_40px_rgba(255,6,10,0.3)]">
                   View Analysis
                   <ArrowUpRight className="w-4 h-4" />
                 </button>
                 <button className="px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest text-xs backdrop-blur-xl hover:bg-white/10 transition-colors">
                   Add to Watchlist
                 </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5">
         <motion.div
           key={index}
           initial={{ width: 0 }}
           animate={{ width: '100%' }}
           transition={{ duration: 20, ease: "linear" }}
           className="h-full bg-[#ff060a]"
         />
      </div>
    </div>
  );
};
