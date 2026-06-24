'use client';

import React, { useState } from 'react';
import { Sidebar } from '@/components/admin/Sidebar';
import { SystemHealth } from '@/components/admin/SystemHealth';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden w-full relative font-sans">
      {/* Desktop Navigation Sidebar */}
      <Sidebar className="hidden lg:flex" />

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 w-72 bg-[#090909] border-r border-white/10 z-[70] lg:hidden transition-transform duration-300 transform",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
            <div className="p-6 flex items-center justify-between border-b border-white/5">
                <span className="font-black text-[10px] tracking-widest uppercase italic text-primary">Mobile Command</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-white/5 rounded-lg">
                    <X className="w-5 h-5" />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto">
                <Sidebar />
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Bar / Health Monitor */}
        <div className="flex items-center bg-[#090909]/50">
            <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-4 text-white/60 hover:text-white transition-colors"
            >
                <Menu className="w-6 h-6" />
            </button>
            <div className="flex-1">
                <SystemHealth />
            </div>
        </div>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scroll-smooth custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
