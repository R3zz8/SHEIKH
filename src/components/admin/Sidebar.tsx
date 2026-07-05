'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Wallet,
  ArrowUpRight,
  History,
  ShieldCheck,
  Settings,
  Activity,
  LogOut,
  Bell,
  Flag,
  BarChart3,
  ShieldAlert,
  Zap,
  Database,
  Handshake
} from 'lucide-react';
import CryptoVaultLogo from '@/components/brand/CryptoVaultLogo';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Overview', icon: LayoutDashboard, href: '/admin/overview' },
  { label: 'Users', icon: Users, href: '/admin/users' },
  { label: 'Referrals', icon: Handshake, href: '/admin/referrals' },
  { label: 'KYC Registry', icon: ShieldCheck, href: '/admin/kyc' },
  { label: 'Financials', icon: Wallet, href: '/admin/financials' },
  { label: 'Withdrawals', icon: ArrowUpRight, href: '/admin/withdrawals' },
  { label: 'Audit Logs', icon: History, href: '/admin/audit' },
  { label: 'Notification Center', icon: Bell, href: '/admin/notifications' },
  { label: 'Feature Flags', icon: Flag, href: '/admin/flags' },
  { label: 'Reports', icon: BarChart3, href: '/admin/reports' },
  { label: 'Fraud Center', icon: ShieldAlert, href: '/admin/ops/fraud' },
  { label: 'Diagnostics', icon: Zap, href: '/admin/ops/diagnostics' },
  { label: 'Backups', icon: Database, href: '/admin/ops/backups' },
  { label: 'System Health', icon: Activity, href: '/admin/health' },
  { label: 'Settings', icon: Settings, href: '/admin/settings' },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside className={cn("w-64 flex-shrink-0 flex flex-col border-r border-white/5 bg-[#090909] transition-all duration-300 z-50", className)}>
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8">
          <CryptoVaultLogo />
        </div>
        <div className="flex flex-col">
          <span className="font-black text-xs tracking-[0.2em] uppercase text-white">Crypto Vault</span>
          <span className="text-[10px] font-bold text-primary tracking-widest uppercase">Admin Console</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-white/40 hover:text-white hover:bg-white/[0.03]"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                isActive ? "text-primary" : "text-inherit"
              )} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(255,6,10,0.8)]" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-white/5">
        <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white/40 hover:text-red-500 hover:bg-red-500/5 transition-all duration-200 group">
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-[10px] font-black uppercase tracking-widest">Logout</span>
        </button>
      </div>
    </aside>
  );
}
