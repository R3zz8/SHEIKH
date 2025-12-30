'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  UserRound, 
  FileText, 
  ShoppingBag, 
  Home, 
  ArrowUp 
} from 'lucide-react';

function cx(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function MobileFooter() {
  const pathname = usePathname();

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navItems = [
    { icon: UserRound, href: '/login', label: 'Profile' },
    { icon: FileText, href: '/article', label: 'Articles' },
    // وسط خالی — اینجا فقط placeholder هست
    null,
    { icon: Home, href: '/', label: 'Home' },
    { icon: ArrowUp, label: 'Top', onClick: scrollToTop },
  ];

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-50 p-2">
      <div className="relative w-full h-16">
        {/* Main Bar */}
        <div className="absolute inset-0 bg-card/80 backdrop-blur-lg border border-border rounded-2xl shadow-lg">
          <div className="grid grid-cols-5 h-full">
            {navItems.map((item, index) => {
              if (!item) return <div key={`placeholder-${index}`} />;

              const Icon = item.icon;
              const isActive = item.href && (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)));

              return (
                <Link
                  href={item.href || '#'}
                  key={item.label}
                  onClick={item.onClick}
                  className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-colors duration-300"
                >
                  <Icon className={cx('w-6 h-6', isActive && 'text-primary')} />
                  <span className={cx('text-xs font-medium', isActive && 'text-primary')}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}