'use client';
import {
  Crown,
  Home,
  ShoppingBag,
  Users,
  FileText,
  LogOut,
  Lock,
  Mail,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CartDropdown from '@/components/cart';
import { useUser } from '@/hooks/useUser';
import { cn } from '@/lib/utils';
import UserBadge from '@/components/UserBadge';
import PremiumMobileMenu from '@/components/PremiumMobileMenu';
import { usePathname } from 'next/navigation';

export default function ClientHeader() {
  const { data: user, refetch } = useUser() as { data: any; refetch: () => void };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const pathname = usePathname();
  const aboutRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Handle scroll effect
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = originalStyle;
    }
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, [isMobileMenuOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) {
        setIsAboutOpen(false);
      }
      if (productsRef.current && !productsRef.current.contains(e.target as Node)) {
        setIsProductsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    refetch();
    window.location.href = '/login';
  };

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    {
      name: 'Investments',
      href: '/invest',
      icon: ShoppingBag,
      subItems: [
        { name: 'TRON', href: '/invest/tron' },
        { name: 'USDT', href: '/invest/usdt' },
        { name: 'Dogecoin', href: '/invest/dogecoin' },
        { name: 'Shiba Inu', href: '/invest/shiba-inu' },
      ],
    },
    {
      name: 'About Us',
      href: '/about-us',
      icon: Users,
      subItems: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Contact Us', href: '/contact' },
      ],
    },
    { name: 'Article', href: '/article', icon: FileText },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          hasMounted && isScrolled
            ? 'bg-black/60 backdrop-blur-xl border-b border-[#ff060a]/20 shadow-[0_4px_30px_rgba(0,0,0,0.1)]'
            : 'bg-transparent border-b border-transparent',
          'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-[#ff060a]/50 after:to-transparent after:opacity-0',
          hasMounted && isScrolled && 'after:opacity-100'
        )}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-20">
            {/* LOGO */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3 group">
                <div className="relative">
                  <Crown className="w-8 h-8 text-[#ff060a] transition-all duration-300 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,6,10,0.8)]" />
                  <div className="absolute inset-0 blur-xl bg-[#ff060a] opacity-30 transition-opacity duration-300 group-hover:opacity-60" />
                </div>
                <span className="font-black text-2xl text-white tracking-tighter transition-all duration-300 group-hover:text-[#ff060a] group-hover:drop-shadow-[0_0_10px_rgba(255,6,10,0.5)]">
                  CRYPTO VAULT
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                const linkClasses = cn(
                  'relative group px-4 py-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all duration-300',
                  active
                    ? 'text-[#ff060a]'
                    : 'text-gray-400 hover:text-white'
                );

                if (!item.subItems) {
                  return (
                    <Link key={item.name} href={item.href} className={linkClasses}>
                      <Icon className={cn("w-4 h-4 transition-transform duration-300 group-hover:scale-110", active && "drop-shadow-[0_0_5px_rgba(255,6,10,0.8)]")} />
                      <span>{item.name}</span>
                      {active && (
                        <motion.div
                          layoutId="nav-underline"
                          className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#ff060a] to-transparent shadow-[0_0_10px_rgba(255,6,10,0.8)]"
                        />
                      )}
                    </Link>
                  );
                }

                const DropdownContent = (
                  <div className="absolute left-0 mt-2 w-52 bg-[#050505]/95 backdrop-blur-2xl border border-[#ff060a]/20 rounded-sm shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 animate-fadeIn p-1">
                    {item.subItems.map((subItem) => (
                      <Link
                        key={subItem.name}
                        href={subItem.href}
                        className="flex items-center gap-3 px-4 py-3 text-[10px] font-bold uppercase tracking-tighter text-gray-400 hover:bg-[#ff060a]/10 hover:text-[#ff060a] transition-all duration-200 border-b border-white/5 last:border-0"
                      >
                        {item.name === 'About Us' && (
                          subItem.name === 'Privacy Policy' ?
                          <Lock className="w-3 h-3" /> :
                          <Mail className="w-3 h-3" />
                        )}
                        <span>{subItem.name}</span>
                      </Link>
                    ))}
                  </div>
                );

                const handleMouseEnter = item.name === 'Products' ? () => setIsProductsOpen(true) : () => setIsAboutOpen(true);
                const handleMouseLeave = item.name === 'Products' ? () => setIsProductsOpen(false) : () => setIsAboutOpen(false);
                const isOpen = item.name === 'Products' ? isProductsOpen : isAboutOpen;
                const ref = item.name === 'Products' ? productsRef : aboutRef;

                return (
                  <div
                    ref={ref}
                    key={item.name}
                    className="relative group"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <Link
                      href={item.href}
                      className={cn(linkClasses, 'cursor-pointer')}
                    >
                      <Icon className={cn("w-4 h-4 transition-transform duration-300 group-hover:scale-110", active && "drop-shadow-[0_0_5px_rgba(255,6,10,0.8)]")} />
                      <span>{item.name}</span>
                      <ChevronDown className={cn('w-3 h-3 transition-transform duration-300 opacity-50', isOpen && 'rotate-180 opacity-100 text-[#ff060a]')} />
                      {active && (
                        <motion.div
                          layoutId="nav-underline"
                          className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#ff060a] to-transparent shadow-[0_0_10px_rgba(255,6,10,0.8)]"
                        />
                      )}
                    </Link>
                    {isOpen && DropdownContent}
                  </div>
                );
              })}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {user && <UserBadge user={user} onLogout={handleLogout} className="hidden md:flex" />}
              <CartDropdown />

              {!user && (
                <div className="hidden md:flex items-center gap-4">
                  <Link
                    href="/login"
                    className="px-6 py-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-all duration-300 border border-transparent hover:border-white/10"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="px-6 py-2 text-xs font-bold uppercase tracking-widest bg-[#ff060a] text-white rounded-sm hover:bg-[#ff4500] transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(255,6,10,0.4)]"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden w-10 h-10 rounded-md flex items-center justify-center bg-secondary text-foreground"
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      <PremiumMobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} user={user} onLogout={handleLogout} />

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
      `}</style>
    </>
  );
}
