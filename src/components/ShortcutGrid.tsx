'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  Shield,
  Cpu,
  Globe,
  BarChart3,
  Lock,
  Terminal,
  Wallet
} from 'lucide-react';
import Link from 'next/link';

const SHORTCUTS = [
  { icon: Wallet, label: 'Vault', href: '/user' },
  { icon: Zap, label: 'Mining', href: '/investments' },
  { icon: Shield, label: 'Secure', href: '/privacy' },
  { icon: Terminal, label: 'Terminal', href: '/investments' },
  { icon: Cpu, label: 'Node', href: '/tech-products' },
  { icon: BarChart3, label: 'Stats', href: '/dashboard/analytics' },
  { icon: Lock, label: 'Cold', href: '/user' },
  { icon: Globe, label: 'Global', href: '/about-us' },
];

export default function ShortcutGrid() {
  return (
    <section className="container mx-auto px-6 py-0 md:py-12 relative z-20">
      {/* 4x2 Mobile / 8x1 Desktop */}
      <div className="grid grid-cols-4 lg:grid-cols-8 gap-4">
        {SHORTCUTS.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              href={item.href}
              className="group relative flex flex-col items-center justify-center p-5 rounded-2xl bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/[0.03] hover:border-[#ff060a]/40 hover:bg-white/[0.02] transition-all duration-500 hover:-translate-y-1 overflow-hidden"
            >
              {/* Subtle Internal Glow */}
              <div className="absolute inset-0 bg-[#ff060a]/0 group-hover:bg-[#ff060a]/5 transition-colors duration-700" />

              <div className="relative z-10 mb-3 md:mb-4 p-2.5 md:p-3 rounded-2xl bg-white/[0.03] border border-white/[0.05] group-hover:border-[#ff060a]/20 group-hover:scale-110 transition-all duration-500">
                <item.icon className="w-5 h-5 md:w-6 md:h-6 text-gray-500 group-hover:text-[#ff060a] transition-colors duration-500 drop-shadow-[0_0_10px_rgba(255,6,10,0)] group-hover:drop-shadow-[0_0_12px_rgba(255,6,10,0.4)]" />
              </div>
              <span className="relative z-10 text-[8px] min-[375px]:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-gray-500 group-hover:text-white transition-all duration-500 text-center">
                {item.label}
              </span>

              {/* Bottom scan line highlight */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#ff060a] group-hover:w-1/2 transition-all duration-700" />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
