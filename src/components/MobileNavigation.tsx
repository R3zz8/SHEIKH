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
            'relative w-full rounded-2xl bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden'
          }
          aria-label="Primary navigation"
          role="navigation"
        >
          {/* Subtle top glow */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff060a]/50 to-transparent" />

          {/* Grid for items */}
          <div className="grid grid-cols-5 items-center px-2 py-3">
            {/* Home */}
            <NavLink href="/" label="Home" active={isActive('home')}>
              <Home className={iconClass(isActive('home'))} />
            </NavLink>

            {/* Categories */}
            <NavLink href="/categories" label="Market" active={isActive('categories')}>
              <Grid className={iconClass(isActive('categories'))} />
            </NavLink>

            {/* Center Action: Investing */}
            <div className="flex flex-col items-center justify-center -mt-8">
              <Link href="/investments" aria-label="Investing" className="group">
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={cx(
                    'w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300',
                    'bg-[#ff060a] shadow-[0_0_30px_rgba(255,6,10,0.4)] border border-white/20'
                  )}
                >
                  <CircleDollarSign className="w-8 h-8 text-white" />
                </motion.div>
              </Link>
            </div>

            {/* Favorites */}
            <NavLink href="/wishlist" label="Watchlist" active={isActive('favorites')}>
              <Heart className={iconClass(isActive('favorites'))} />
            </NavLink>

            {/* Profile */}
            <NavLink href="/register" label="Vault" active={isActive('profile')}>
              <User className={iconClass(isActive('profile'))} />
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
                'bg-black/60 backdrop-blur-xl border border-[#ff060a]/30 shadow-lg'
              )}
            >
              <Zap className="w-5 h-5 text-[#ff060a] fill-[#ff060a]/20" />
            </motion.div>
          </Link>
        </div>
      </div>

      <style jsx global>{`
        .safe-area-bottom {
          padding-bottom: env(safe-area-inset-bottom, 24px);
        }
      `}</style>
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
        'relative flex flex-col items-center justify-center h-12',
        'transition-all duration-300'
      )}
    >
      <div className={cx(
        'transition-all duration-300',
        active ? 'transform -translate-y-1' : ''
      )}>
        {children}
      </div>
      {active && (
        <motion.div
          layoutId="activeNav"
          className="absolute -bottom-1 w-1 h-1 rounded-full bg-[#ff060a] shadow-[0_0_10px_#ff060a]"
        />
      )}
      <span className={cx(
        'text-[10px] font-bold tracking-widest uppercase mt-1 transition-colors duration-300',
        active ? 'text-[#ff060a]' : 'text-gray-500'
      )}>
        {label}
      </span>
    </Link>
  );
}

function iconClass(active?: boolean) {
  return cx(
    'w-5 h-5 transition-all duration-300',
    active ? 'text-[#ff060a] drop-shadow-[0_0_8px_rgba(255,6,10,0.5)]' : 'text-gray-400'
  );
}
