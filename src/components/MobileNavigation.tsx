'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home,
  Grid,
  Heart,
  User,
  MessageCircle,
  CircleDollarSign,
  Zap,
} from 'lucide-react';
import { useMemo } from 'react';

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  key: string;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export default function MobileNavigation() {
  const pathname = usePathname();

  const activeKey = useMemo(() => {
    if (!pathname) return '';
    if (pathname === '/') return 'home';
    if (pathname.startsWith('/categories')) return 'categories';
    if (pathname.startsWith('/investments')) return 'investing';
    if (pathname.startsWith('/wishlist')) return 'favorites';
    if (pathname.startsWith('/register') || pathname.startsWith('/user')) return 'profile';
    return '';
  }, [pathname]);

  const isActive = (key: string) => activeKey === key;

  return (
    <div className="md:hidden fixed inset-x-0 bottom-6 z-50 px-6 safe-area-bottom">
      <div className="relative max-w-md mx-auto">
        {/* Luxury Glassmorphism Container */}
        <div
          className={
            'relative w-full rounded-[32px] nav-glass-container overflow-hidden gpu-accelerated'
          }
          aria-label="Primary navigation"
          role="navigation"
        >
          {/* Subtle top glow */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF9D00]/30 to-transparent" />

          {/* Grid for items */}
          <div className="grid grid-cols-5 items-center px-2 py-3">
            {/* Home */}
            <NavLink href="/" label="Home" active={isActive('home')}>
              <Home className={iconClass(isActive('home'))} strokeWidth={1.8} />
            </NavLink>

            {/* Categories */}
            <NavLink href="/categories" label="Market" active={isActive('categories')}>
              <Grid className={iconClass(isActive('categories'))} strokeWidth={1.8} />
            </NavLink>

            {/* Center Action: Investing */}
            <div className="flex flex-col items-center justify-center -mt-10 relative">
              <Link href="/investments" aria-label="Investing" className="group relative z-10">
                <div className="animate-vault-float gpu-accelerated">
                  <div className="animate-vault-heartbeat">
                    <motion.div
                      whileTap={{ scale: 0.95 }}
                      className="relative w-16 h-16 flex items-center justify-center"
                    >
                      {/* Layer 1: Outer Glow */}
                      <div className="absolute inset-0 rounded-full bg-[#FF9D00]/20 blur-xl animate-vault-glow-pulse" />

                      {/* Layer 2: Metallic Coin */}
                      <div className="absolute inset-0 rounded-full vault-metallic-gradient overflow-hidden">
                        {/* Dynamic Specular Highlight */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-[200%] -left-1/2 animate-specular pointer-events-none" />

                        {/* Realistic Lighting Reflections */}
                        <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/30 blur-md rounded-full -translate-y-1/2" />
                        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-black/30 blur-md rounded-full translate-y-1/2" />
                      </div>

                      {/* Layer 3: Premium Glass Surface */}
                      <div className="absolute inset-0 rounded-full vault-glass-surface flex items-center justify-center">
                        {/* Layer 4: Dollar Symbol */}
                        <div className="relative z-10 flex items-center justify-center">
                          <span className="text-2xl font-bold text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.9)] [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]">$</span>
                        </div>
                      </div>

                  {/* Top Status Orb */}
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#34D399] shadow-[0_0_10px_#34D399] animate-orb-breath z-20" />

                      {/* Tap Interaction: Light Ring Ripple */}
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        whileTap={{
                          scale: [1, 2],
                          opacity: [0.5, 0],
                          transition: { duration: 0.6, ease: "easeOut" }
                        }}
                        className="absolute inset-0 rounded-full border-2 border-[#FF9D00]/50 z-0"
                      />
                    </motion.div>
                  </div>
                </div>
              </Link>
            </div>

            {/* Favorites */}
            <NavLink href="/wishlist" label="Watchlist" active={isActive('favorites')}>
              <Heart className={iconClass(isActive('favorites'))} strokeWidth={1.8} />
            </NavLink>

            {/* Profile */}
            <NavLink href="/register" label="Vault" active={isActive('profile')}>
              <User className={iconClass(isActive('profile'))} strokeWidth={1.8} />
            </NavLink>
          </div>
        </div>

        {/* Floating AI Agent button */}
        <div className="absolute -top-16 right-0">
          <Link href="/chatbot" aria-label="AI Assistant">
            <motion.div
              initial={{ scale: 1 }}
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className={cx(
                'w-12 h-12 rounded-2xl flex items-center justify-center',
                'bg-black/40 backdrop-blur-xl border border-[#FF7A00]/30 shadow-lg'
              )}
            >
              <Zap className="w-5 h-5 text-[#FF7A00] fill-[#FF7A00]/20" />
            </motion.div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function NavLink({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(
        'relative flex flex-col items-center justify-center h-14 pt-1',
        'transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)'
      )}
    >
      <div className={cx(
        'transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)',
        active ? 'transform -translate-y-1.5 scale-110' : 'opacity-70'
      )}>
        {children}
      </div>
      {active && (
        <div className="absolute bottom-1 inset-x-0 flex flex-col items-center">
          {/* Animated Beam */}
          <div className="relative w-8 h-[1.5px] overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FF9D00] to-transparent animate-beam-sweep"
            />
          </div>
          {/* Soft Glow */}
          <motion.div
            layoutId="activeNav"
            className="w-1 h-1 rounded-full bg-[#FF7A00] shadow-[0_0_15px_#FF7A00] mt-0.5"
          />
        </div>
      )}
      <span className={cx(
        'text-[9px] font-bold tracking-[0.15em] uppercase mt-1.5 transition-all duration-500',
        active ? 'text-[#FF7A00] brightness-125 translate-y-0.5' : 'text-gray-500/60'
      )}>
        {label}
      </span>
    </Link>
  );
}

function iconClass(active?: boolean) {
  return cx(
    'w-[22px] h-[22px] transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)',
    active ? 'text-[#FF7A00] drop-shadow-[0_0_12px_rgba(255,122,0,0.4)] brightness-125' : 'text-gray-400'
  );
}
