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
import CartDropdown from '@/components/cart';
import { useUser } from '@/hooks/useUser';
import { cn } from '@/lib/utils';
import UserBadge from '@/components/UserBadge';
import PremiumMobileMenu from '@/components/PremiumMobileMenu';
import CurrencySwitcher from '@/components/CurrencySwitcher';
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
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          hasMounted && isScrolled
            ? 'bg-background/80 backdrop-blur-lg'
            : 'bg-transparent',
          'border-b border-transparent',
          hasMounted && isScrolled && 'border-border'
        )}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-20">
            {/* LOGO */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3 group">
                <div className="relative">
                  <Crown className="w-8 h-8 text-primary transition-colors duration-300 group-hover:text-primary/80" />
                  <div className="absolute inset-0 blur-lg bg-primary opacity-50 transition-opacity duration-300 group-hover:opacity-70" />
                </div>
                <span className="font-bold text-2xl text-foreground transition-colors duration-300 group-hover:text-foreground/80">
                  Crypto Vault
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                const linkClasses = cn(
                  'relative group px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors duration-300',
                  active
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                );

                if (!item.subItems) {
                  return (
                    <Link key={item.name} href={item.href} className={linkClasses}>
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                      {active && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />}
                    </Link>
                  );
                }

                const DropdownContent = (
                  <div className="absolute left-0 mt-2 w-48 bg-card border border-border rounded-md shadow-lg z-50 animate-fadeIn p-2">
                    {item.subItems.map((subItem) => (
                      <Link
                        key={subItem.name}
                        href={subItem.href}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground rounded-md transition-colors duration-200"
                      >
                        {item.name === 'About Us' && (
                          subItem.name === 'Privacy Policy' ?
                          <Lock className="w-4 h-4 text-primary" /> :
                          <Mail className="w-4 h-4 text-primary" />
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
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                      <ChevronDown className={cn('w-4 h-4 transition-transform duration-300', isOpen && 'rotate-180')} />
                      {(active || isOpen) && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />}
                    </Link>
                    {isOpen && DropdownContent}
                  </div>
                );
              })}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              <CurrencySwitcher variant="dropdown" className="hidden md:flex" />
              {user && <UserBadge user={user} onLogout={handleLogout} className="hidden md:flex" />}
              <CartDropdown />

              {!user && (
                <div className="hidden md:flex items-center gap-3">
                  <Link href="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Sign In
                  </Link>
                  <Link href="/register" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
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
