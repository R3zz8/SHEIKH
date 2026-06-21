"use client";

import { motion, useReducedMotion } from "framer-motion";
import React, { useMemo } from "react";

interface AnimatedBackgroundProps {
  children: React.ReactNode;
}

export default function AnimatedBackground({ children }: AnimatedBackgroundProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Create atoms/particles with depth levels
  const atoms = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 30 + 30,
      delay: Math.random() * -60,
      opacity: Math.random() * 0.5 + 0.2,
      depth: Math.floor(Math.random() * 3), // 0: back, 1: mid, 2: front
    }));
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050505]">
      {/* Base Layer: Premium Graphite Background with Radial Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0f0f0f_0%,#050505_100%)]" />

      {/* Layer 1: Subtle Mesh Lighting (Red/Orange) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <motion.div
          animate={shouldReduceMotion ? {} : {
            opacity: [0.1, 0.2, 0.1],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[10%] -left-[10%] h-[80%] w-[80%] rounded-full bg-[#ff060a]/10 blur-[120px]"
        />
        <motion.div
          animate={shouldReduceMotion ? {} : {
            opacity: [0.05, 0.15, 0.05],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 5,
          }}
          className="absolute -bottom-[20%] -right-[10%] h-[70%] w-[70%] rounded-full bg-[#ff7a00]/5 blur-[100px]"
        />
      </div>

      {/* Layer 2: TRON Energy Field (Grid Lines) */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, #ff060a 1px, transparent 1px), linear-gradient(to bottom, #ff060a 1px, transparent 1px)`,
          backgroundSize: '80px 80px'
        }} />
      </div>

      {/* Layer 3: Floating Energy Atoms / Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {mounted && atoms.map((atom) => (
          <motion.div
            key={atom.id}
            initial={{ x: `${atom.x}%`, y: `${atom.y}%`, opacity: 0 }}
            animate={shouldReduceMotion ? { opacity: atom.opacity } : {
              opacity: [0, atom.opacity, 0],
              y: [`${atom.y}%`, `${atom.y - 15}%`],
            }}
            transition={{
              duration: atom.duration,
              repeat: Infinity,
              ease: "linear",
              delay: atom.delay,
            }}
            style={{
              position: 'absolute',
              width: atom.size,
              height: atom.size,
              borderRadius: '50%',
              backgroundColor: atom.depth === 2 ? '#ff7a00' : '#ff060a',
              boxShadow: `0 0 ${atom.size * 4}px ${atom.depth === 2 ? '#ff7a00' : '#ff060a'}`,
              filter: `blur(${atom.depth * 0.5}px)`,
              zIndex: atom.depth,
            }}
          />
        ))}
      </div>

      {/* Layer 4: Particle Connections (Blockchain Nodes) */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.1] pointer-events-none" aria-hidden="true">
        {mounted && atoms.slice(0, 15).map((atom, i) => {
          const nextAtom = atoms[(i + 1) % atoms.length];
          if (!nextAtom) return null;
          return (
            <motion.line
              key={`line-${atom.id}`}
              x1={`${atom.x}%`}
              y1={`${atom.y}%`}
              x2={`${nextAtom.x}%`}
              y2={`${nextAtom.y}%`}
              stroke="#ff060a"
              strokeWidth="0.5"
              animate={shouldReduceMotion ? { opacity: 0.2 } : {
                opacity: [0.05, 0.2, 0.05],
                pathLength: [0, 1, 0],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.8,
              }}
            />
          );
        })}
      </svg>

      {/* Layer 5: Volumetric Glow / Soft Bloom */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505] opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505] opacity-60" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="w-full flex justify-center pt-24 pb-12 lg:py-0"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
