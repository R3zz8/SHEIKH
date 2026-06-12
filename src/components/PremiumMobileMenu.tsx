'use client';

import { useState, useEffect, type ComponentType } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, ShoppingBag, Users, FileText, 
  HelpCircle, Handshake, Shield, 
  Crown, X, LogOut, ChevronDown,
  Beef, Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';

interface SubMenuItem {
  name: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

interface NavigationItem {
  name: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  subItems?: SubMenuItem[];
}

interface PremiumMobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  onLogout?: () => void;
}

export default function PremiumMobileMenu({ isOpen, onClose, user, onLogout }: PremiumMobileMenuProps) {
  const pathname = usePathname();
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (pathname.startsWith('/products') || pathname.startsWith('/tech-products')) {
        setExpandedItem('Products');
      }
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen, pathname]);

  const isActive = (href: string, subItems?: SubMenuItem[]) => {
    if (subItems?.some(sub => pathname.startsWith(sub.href))) return true;
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const mobileNavigation: NavigationItem[] = [
    { name: 'Home', href: '/', icon: Home },
    {
      name: 'Products', href: '/products', icon: ShoppingBag,
      subItems: [
        { name: 'Sheikh Food', href: '/products', icon: Beef },
        { name: 'Sheikh Tech', href: '/tech-products', icon: Cpu },
      ]
    },
    { name: 'About Us', href: '/about-us', icon: Users },
    { name: 'Articles', href: '/article', icon: FileText },
    { name: 'FAQ', href: '/faq', icon: HelpCircle },
    { name: 'Affiliate', href: '/affiliate', icon: Handshake },
    { name: 'Privacy', href: '/privacy', icon: Shield },
    { name: 'Support', href: '/support', icon: HelpCircle },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden bg-[#050505]"
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <div className="relative z-10 flex flex-col h-full text-foreground">
            <div className="flex items-center justify-between p-4 border-b border-[#ff060a]/20">
              <Link href="/" className="flex items-center gap-2">
                <Crown className="w-8 h-8 text-[#ff060a] drop-shadow-[0_0_8px_rgba(255,6,10,0.8)]" />
                <h1 className="text-2xl font-black uppercase tracking-tighter text-white">CRYPTO VAULT</h1>
              </Link>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu">
                <X className="w-6 h-6" />
              </Button>
            </div>

            <nav className="flex-1 px-4 py-6 overflow-y-auto">
              <div className="space-y-2">
                {mobileNavigation.map((item) => {
                  const Icon = item.icon;
                  const isExpanded = expandedItem === item.name;
                  const active = isActive(item.href, item.subItems);

                  if (!item.subItems) {
                    return (
                      <Link key={item.name} href={item.href} onClick={onClose}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-sm transition-all duration-300 uppercase tracking-widest text-xs font-bold',
                          active
                            ? 'bg-[#ff060a] text-white shadow-[0_0_15px_rgba(255,6,10,0.4)]'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        )}>
                        <Icon className="w-5 h-5" />
                        <span className="font-bold">{item.name}</span>
                      </Link>
                    );
                  }

                  return (
                    <div key={item.name}>
                      <div
                        onClick={() => setExpandedItem(isExpanded ? null : item.name)}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-sm transition-all duration-300 cursor-pointer uppercase tracking-widest text-xs font-bold',
                          active
                            ? 'bg-[#ff060a]/20 text-[#ff060a] border border-[#ff060a]/30'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        )}>
                        <Icon className="w-5 h-5" />
                        <span className="font-bold flex-1">{item.name}</span>
                        <ChevronDown className={cn('w-5 h-5 transition-transform', isExpanded && 'rotate-180')} />
                      </div>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="pl-8 pt-2 space-y-2 overflow-hidden"
                          >
                            {item.subItems.map(subItem => (
                              <Link key={subItem.name} href={subItem.href} onClick={onClose}
                                className={cn(
                                  'flex items-center gap-3 py-2 px-4 rounded-md transition-colors text-muted-foreground',
                                  isActive(subItem.href) ? 'text-primary font-semibold' : 'hover:bg-secondary hover:text-foreground'
                                )}>
                                <subItem.icon className="w-4 h-4" />
                                <span>{subItem.name}</span>
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </nav>

            <div className="p-4 border-t border-[#ff060a]/20">
              {!user ? (
                <div className="grid grid-cols-2 gap-4">
                  <Button asChild variant="outline" className="border-white/10 text-gray-400 hover:text-white rounded-sm uppercase tracking-widest text-[10px] font-bold">
                    <Link href="/login" onClick={onClose}>Login</Link>
                  </Button>
                  <Button asChild className="bg-[#ff060a] text-white rounded-sm uppercase tracking-widest text-[10px] font-bold shadow-[0_0_15px_rgba(255,6,10,0.4)]">
                    <Link href="/register" onClick={onClose}>Register</Link>
                  </Button>
                </div>
              ) : (
                <Button variant="destructive" className="w-full bg-[#ff060a] hover:bg-[#ff4500] rounded-sm uppercase tracking-widest text-[10px] font-bold shadow-[0_0_15px_rgba(255,6,10,0.4)]" onClick={onLogout}>
                  <LogOut className="w-5 h-5 mr-2" /> Sign Out
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
