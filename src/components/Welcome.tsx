import { Sparkles, Shield, Zap } from 'lucide-react';
import React from 'react';
import { Button } from './ui';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import CryptoVaultLogo from '@/components/brand/CryptoVaultLogo';

function Welcome() {
  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      {/* Welcome Header */}
      <div className="text-center space-y-6">
        <div className="flex flex-col items-center justify-center gap-6 mb-8">
          <CryptoVaultLogo size={80} />
          <h1 className="text-3xl md:text-4xl lg:text-6xl font-black text-white uppercase tracking-tighter">
            Welcome to Crypto Vault
          </h1>
        </div>
        <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          Experience luxury redefined with our curated collection of premium products.
          Discover exceptional quality and craftsmanship that sets new standards.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mx-auto mt-12">
        {[
          {
            icon: Zap,
            title: 'Institutional Grade',
            description: 'High-performance infrastructure for professional crypto investments.',
          },
          {
            icon: Sparkles,
            title: 'Luxury Identity',
            description: 'A premium ecosystem designed for the modern digital elite.',
          },
          {
            icon: Shield,
            title: 'Maximum Security',
            description: 'Military-grade encryption protecting your digital legacy.',
          },
        ].map((feature, index) => (
          <div
            key={index}
            className={cn(
              'relative group p-6 rounded-2xl',
              'bg-white/8 backdrop-blur-xl border border-white/15',
              'shadow-xl hover:shadow-2xl hover:shadow-amber-900/20 transition-all duration-500',
              'hover:scale-105 hover:bg-white/12 overflow-hidden',
            )}
          >
            {/* Subtle border glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-200/20 via-yellow-200/20 to-orange-200/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />

            <div className="relative z-10 text-center space-y-4">
              <div className="flex justify-center">
                <div className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center',
                  'bg-gradient-to-r from-amber-600/20 via-yellow-600/20 to-orange-600/20',
                  'border border-amber-500/30',
                )}>
                  <feature.icon className="w-8 h-8 text-amber-300" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
        <Button
          asChild
          className={cn(
            'bg-[#ff060a] hover:bg-[#ff4500]',
            'text-white font-bold uppercase tracking-widest px-10 py-4 rounded-sm',
            'shadow-[0_0_20px_rgba(255,6,10,0.4)] hover:shadow-[0_0_30px_rgba(255,6,10,0.6)] transition-all duration-300',
            'transform hover:-translate-y-0.5',
          )}
        >
          <Link href="/investments">Launch Vault</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className={cn(
            'bg-white/8 backdrop-blur-sm border border-white/20',
            'text-white hover:bg-white/12 hover:text-white hover:border-white/30 font-semibold',
            'px-8 py-3 rounded-xl transition-all duration-300',
          )}
        >
          <Link href="/user">My Account</Link>
        </Button>
      </div>
    </div>
  );
}

export default Welcome;
