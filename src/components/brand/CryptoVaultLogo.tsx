'use client';

import React, { useState, useEffect, useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CryptoVaultLogoProps {
  className?: string;
  size?: number;
  label?: string;
}

/**
 * CryptoVaultLogo - A premium, institutional-quality brand identity component.
 * Features a custom "CV Monogram Coin" with a rotating reactor ring.
 */
export default function CryptoVaultLogo({ className, size = 44, label }: CryptoVaultLogoProps) {
  const id = useId().replace(/:/g, '');
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Animation constants
  const STARTUP_DURATION = 1.2;
  const ROTATION_DURATION = 20; // Seconds per rotation

  return (
    <div
      className={cn(
        "relative flex items-center justify-center select-none",
        className
      )}
      style={{ width: size, height: size }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="img"
      aria-label="Crypto Vault Logo"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          {/* Brushed Titanium / Graphite Ring Gradient */}
          <linearGradient id={`ring-metal-${id}`} x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="#555555" />
            <stop offset="25%" stopColor="#222222" />
            <stop offset="50%" stopColor="#333333" />
            <stop offset="75%" stopColor="#111111" />
            <stop offset="100%" stopColor="#444444" />
          </linearGradient>

          {/* Deep Reactor Core Gradient */}
          <radialGradient id={`core-reactor-${id}`} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="#1A1A1A" />
            <stop offset="80%" stopColor="#050505" />
            <stop offset="100%" stopColor="#ff060a" stopOpacity="0.15" />
          </radialGradient>

          {/* Monogram Premium Finish */}
          <linearGradient id={`monogram-metal-${id}`} x1="0" y1="0" x2="0" y2="100">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#D1D1D1" />
          </linearGradient>

          {/* Subtle Glow Filter */}
          <filter id={`logo-glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 0. Startup Glow Pulse */}
        <motion.circle
          cx="50"
          cy="50"
          r="40"
          fill="#ff060a"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: isHovered ? 0.2 : [0, 0.3, 0.1],
            scale: isHovered ? 1.1 : 1,
          }}
          transition={{
            opacity: { duration: 1.5, times: [0, 0.5, 1] },
            scale: { duration: 0.4 }
          }}
          style={{ filter: 'blur(12px)' }}
        />

        {/* 1. Inner Core (Static) */}
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill={`url(#core-reactor-${id})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        />

        {/* 2. Outer Reactor Ring (Rotating) */}
        <motion.g
          initial={{ opacity: 0, scale: 0.9, rotate: -15 }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: hasMounted ? 360 : -15
          }}
          transition={{
            opacity: { duration: 0.6, delay: 0.4 },
            scale: { duration: 0.6, delay: 0.4 },
            rotate: {
              duration: isHovered ? ROTATION_DURATION * 0.7 : ROTATION_DURATION,
              repeat: Infinity,
              ease: "linear",
              delay: hasMounted ? 0 : 0.4 // Start rotation after fade in
            }
          }}
          style={{ originX: "50px", originY: "50px" }}
        >
          {/* Main Ring Structure */}
          <circle
            cx="50"
            cy="50"
            r="46"
            stroke={`url(#ring-metal-${id})`}
            strokeWidth="3"
          />
          {/* Inner Bevel */}
          <circle
            cx="50"
            cy="50"
            r="44.5"
            stroke="white"
            strokeOpacity="0.05"
            strokeWidth="0.5"
          />

          {/* 8 Precision Nodes */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <circle
              key={angle}
              cx={50 + 46 * Math.cos((angle * Math.PI) / 180)}
              cy={50 + 46 * Math.sin((angle * Math.PI) / 180)}
              r="1"
              fill="#ff060a"
              fillOpacity="0.8"
              style={{ filter: 'drop-shadow(0 0 2px rgba(255, 6, 10, 0.5))' }}
            />
          ))}
        </motion.g>

        {/* 3. CV Monogram (Static) or Label */}
        <motion.g
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: isHovered ? 'drop-shadow(0 0 4px rgba(255,255,255,0.2))' : 'none'
          }}
          transition={{
            opacity: { duration: 0.5, delay: 0.8 },
            scale: { duration: 0.5, delay: 0.8 },
            filter: { duration: 0.3 }
          }}
        >
          {label ? (
            <text
              x="50"
              y="50"
              dominantBaseline="central"
              textAnchor="middle"
              fill={`url(#monogram-metal-${id})`}
              style={{
                fontSize: label.length > 5 ? '14px' : '18px',
                fontWeight: '900',
                letterSpacing: '-0.05em',
                fontFamily: 'var(--font-inter), sans-serif',
                textTransform: 'uppercase'
              }}
            >
              {label}
            </text>
          ) : (
            <>
              {/* Custom C - Geometric & Bold */}
              <path
                d="M30 40V60C30 67 33 70 40 70H48V63H40C38.5 63 37.5 62 37.5 60V40C37.5 38 38.5 37 40 37H48V30H40C33 30 30 33 30 40Z"
                fill={`url(#monogram-metal-${id})`}
              />

              {/* Custom V - Geometric & Bold */}
              <path
                d="M52 30H59L61 62L63 30H70L64 70H58L52 30Z"
                fill={`url(#monogram-metal-${id})`}
              />

              {/* Luxury Red Highlight / Reflection */}
              <path
                d="M40 30H43V34H40C36 34 33 37 33 40V43H30V40C30 34 34 30 40 30Z"
                fill="#ff060a"
                fillOpacity="0.3"
              />
            </>
          )}
        </motion.g>
      </svg>
    </div>
  );
}
