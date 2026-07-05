'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Home,
  Grid,
  Heart,
  User,
  Zap,
  Handshake,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import CryptoVaultLogo from './brand/CryptoVaultLogo';

/**
 * Premium Mobile Navigation System
 * Architecture:
 * - DockBackground: Multi-layer glassmorphism
 * - NavigationItem: Spring-based interactions
 * - EnergyCore: Active state indicator
 * - CVLogoWrapper: Floating brand identity
 */

// --- Constants & Types ---

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home, key: 'home' },
  { href: '/categories', label: 'Market', icon: Grid, key: 'market' },
  { href: '/mining', label: 'Mining', icon: null, key: 'mining' }, // Center logo
  { href: '/wishlist', label: 'Watchlist', icon: Heart, key: 'watchlist' },
  { href: '/register', label: 'Vault', icon: User, key: 'vault' },
];

const SPRING_CONFIG = {
  type: "spring",
  stiffness: 400,
  damping: 12, // Lower damping for the requested 108% overshoot "pop"
  mass: 1
} as const;

// --- Sub-components ---

/**
 * Multi-layer Glassmorphism Background
 */
const DockBackground = ({ isScrolling }: { isScrolling: boolean }) => {
  return (
    <div className="absolute inset-0 rounded-[32px] overflow-hidden pointer-events-none">
      {/* Layer 1: Dark Graphite Base */}
      <div className="absolute inset-0 bg-[#0A0A0A]/85 backdrop-blur-2xl" />

      {/* Layer 2: Subtle Luxury Noise */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Layer 3: Soft Red Ambient Reflection */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#ff060a]/10 via-transparent to-white/5 opacity-50" />

      {/* Layer 4: Premium Border highlight */}
      <div className="absolute inset-0 rounded-[32px] border border-white/10" />

      {/* Dynamic Blur Increase during scroll */}
      <motion.div
        animate={{ opacity: isScrolling ? 0.4 : 0 }}
        className="absolute inset-0 bg-white/5 backdrop-blur-3xl transition-opacity duration-300"
      />
    </div>
  );
};

/**
 * Energy Core Active State Indicator
 */
const EnergyCore = ({ active }: { active: boolean }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          layoutId="energy-core"
          className="absolute -bottom-1 flex flex-col items-center justify-center pointer-events-none"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={SPRING_CONFIG}
        >
          {/* Main Core Glow */}
          <div className="w-8 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#ff060a] to-transparent shadow-[0_0_8px_rgba(255,6,10,0.8)]" />

          {/* Animated Highlight */}
          <motion.div
            animate={{
              x: [-10, 10, -10],
              opacity: [0, 1, 0]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 w-4 h-[1px] bg-white/40 blur-[1px]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Navigation Item Component
 */
const NavigationItem = ({
  item,
  isActive,
  isCenter = false
}: {
  item: typeof NAV_ITEMS[0],
  isActive: boolean,
  isCenter?: boolean
}) => {
  const Icon = item.icon;

  if (isCenter) {
    return (
      <div className="flex flex-col items-center justify-center -mt-8 relative h-16">
        <Link
          href={item.href}
          aria-label={item.label}
          className="group relative z-10 outline-none focus-visible:ring-2 focus-visible:ring-[#ff060a]/40 rounded-full transition-shadow"
        >
          <motion.div
            whileTap={{ scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="relative"
          >
            {/* Center Logo Glow */}
            <div className="absolute inset-0 rounded-full bg-[#ff060a]/20 blur-xl animate-pulse" />

            <div className="relative z-10 bg-[#0A0A0A] rounded-full p-1 border border-white/10 shadow-2xl">
              <CryptoVaultLogo size={56} label="Mining" />
            </div>

            {/* Tap Ripple */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              whileTap={{
                scale: [1, 1.8],
                opacity: [0.3, 0],
                transition: { duration: 0.4 }
              }}
              className="absolute inset-0 rounded-full border border-[#ff060a]/50"
            />
          </motion.div>
        </Link>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      aria-label={item.label}
      className="relative flex flex-col items-center justify-center h-14 min-w-[44px] touch-manipulation group outline-none focus-visible:ring-1 focus-visible:ring-[#ff060a]/40 rounded-xl transition-shadow"
    >
      <motion.div
        whileTap={{ scale: 0.95 }}
        transition={SPRING_CONFIG}
        className={cn(
          "relative flex flex-col items-center transition-colors duration-300",
          isActive ? "text-[#ff060a]" : "text-gray-400 group-hover:text-white"
        )}
      >
        {Icon && <Icon size={22} strokeWidth={1.8} className="relative z-10" />}

        {/* Label */}
        <span className={cn(
          "text-[10px] font-medium tracking-wide mt-1 transition-all duration-300",
          isActive ? "opacity-100 transform translate-y-0" : "opacity-60"
        )}>
          {item.label}
        </span>

        {/* Energy Core Active Indicator */}
        <EnergyCore active={isActive} />
      </motion.div>
    </Link>
  );
};

// --- Main Component ---

export default function MobileNavigation() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  // Scroll Reactivity logic
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => setIsScrolling(false), 200);
    };

    const unsubscribe = scrollY.on("change", (v) => {
      if (Math.abs(scrollY.getVelocity()) > 10) {
        handleScroll();
      }
    });

    return () => {
      unsubscribe();
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, [scrollY]);

  // Derived scale based on scroll state
  const scale = useSpring(isScrolling ? 0.95 : 1, {
    stiffness: 200,
    damping: 25
  });

  const activeKey = useMemo(() => {
    if (!pathname) return 'home';
    if (pathname === '/') return 'home';
    if (pathname.startsWith('/categories')) return 'market';
    if (pathname.startsWith('/mining')) return 'mining';
    if (pathname.startsWith('/wishlist')) return 'watchlist';
    if (pathname.startsWith('/register') || pathname.startsWith('/user') || pathname.startsWith('/login')) return 'vault';
    return '';
  }, [pathname]);

  return (
    <nav
      className="md:hidden fixed inset-x-0 bottom-0 z-50 px-4 pb-4 safe-area-bottom pointer-events-none"
      aria-label="Mobile Navigation"
    >
      <div className="relative max-w-lg mx-auto h-[72px] flex items-center justify-center">
        <motion.div
          style={{ scale }}
          className="relative w-full h-full flex items-center justify-between px-2 pointer-events-auto"
        >
          {/* Premium Dock Background */}
          <DockBackground isScrolling={isScrolling} />

          {/* Grid Layout for Items */}
          <div className="relative z-10 w-full grid grid-cols-5 items-center justify-items-center">
            {NAV_ITEMS.map((item, index) => (
              <NavigationItem
                key={item.key}
                item={item}
                isActive={activeKey === item.key}
                isCenter={index === 2}
              />
            ))}
          </div>
        </motion.div>

        {/* Floating AI Assistant (Optional/Legacy Integration) */}
        <div className="absolute -top-14 right-2 pointer-events-auto">
          <Link href="/chatbot" aria-label="AI Assistant">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#0A0A0A]/40 backdrop-blur-xl border border-white/10 shadow-lg"
            >
              <Zap size={18} className="text-[#ff060a] fill-[#ff060a]/20" />
            </motion.div>
          </Link>
        </div>
      </div>
    </nav>
  );
}
