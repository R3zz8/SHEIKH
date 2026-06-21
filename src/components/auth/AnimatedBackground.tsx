"use client";

import { motion } from "framer-motion";
import React, { useMemo } from "react";

interface AnimatedBackgroundProps {
  children: React.ReactNode;
}

export default function AnimatedBackground({ children }: AnimatedBackgroundProps) {
  // Memoize random positions for nodes to prevent re-renders
  const nodes = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 20 + 20,
    }));
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050505]">
      {/* Layer 1: Ultra-dark luxury gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0f0f0f_0%,#050505_100%)]" />

      {/* Layer 2: Very soft red mesh lighting */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            opacity: [0.1, 0.15, 0.1],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[20%] -left-[10%] h-[70%] w-[70%] rounded-full bg-[#ff060a]/10 blur-[120px]"
        />
        <motion.div
          animate={{
            opacity: [0.05, 0.1, 0.05],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute -bottom-[10%] -right-[5%] h-[60%] w-[60%] rounded-full bg-[#ff060a]/5 blur-[100px]"
        />
      </div>

      {/* Layer 3: Subtle blockchain-inspired node network */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.15] pointer-events-none" aria-hidden="true">
        {nodes.map((node) => (
          <motion.circle
            key={node.id}
            cx={`${node.x}%`}
            cy={`${node.y}%`}
            r={node.size}
            fill="#ff060a"
            animate={{
              opacity: [0.2, 0.5, 0.2],
              y: [0, -20, 0],
            }}
            transition={{
              duration: node.duration,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
        {nodes.slice(0, 10).map((node, i) => {
          const nextNode = nodes[(i + 1) % nodes.length];
          return (
            <motion.line
              key={`line-${node.id}`}
              x1={`${node.x}%`}
              y1={`${node.y}%`}
              x2={`${nextNode.x}%`}
              y2={`${nextNode.y}%`}
              stroke="#ff060a"
              strokeWidth="0.5"
              animate={{
                opacity: [0.05, 0.15, 0.05],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5,
              }}
            />
          );
        })}
      </svg>

      {/* Layer 4: Blurred TRON-inspired reactor halo */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.05, 1],
            rotate: [0, 360],
          }}
          transition={{
            opacity: { duration: 5, repeat: Infinity, ease: "easeInOut" },
            scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 60, repeat: Infinity, ease: "linear" },
          }}
          className="h-[500px] w-[500px] rounded-full bg-[conic-gradient(from_0deg,#ff060a_0%,transparent_25%,transparent_50%,#ff060a_75%,transparent_100%)] opacity-30 blur-[80px]"
        />
      </div>

      {/* Layer 5: Subtle moving light sweep */}
      <motion.div
        animate={{
          x: ["-100%", "200%"],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear",
          repeatDelay: 2,
        }}
        className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-[#ff060a]/5 to-transparent skew-x-12 opacity-30 pointer-events-none"
      />

      {/* Layer 6: Very light premium noise texture */}
      <div
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Content container */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        {children}
      </div>
    </div>
  );
}
