'use client';

import React from 'react';
import { motion } from 'framer-motion';

const Shimmer = () => (
  <motion.div
    initial={{ x: '-100%' }}
    animate={{ x: '100%' }}
    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent"
  />
);

const SkeletonCard = ({ className }: { className?: string }) => (
  <div className={`relative overflow-hidden bg-white/[0.02] border border-white/5 rounded-2xl ${className}`}>
    <Shimmer />
  </div>
);

export const MarketSkeleton = () => {
  return (
    <div className="w-full space-y-12 animate-in fade-in duration-700">
      {/* Ribbon Skeleton */}
      <SkeletonCard className="h-12 w-full rounded-full" />

      {/* Hero Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <SkeletonCard className="h-[500px] md:h-[600px] rounded-3xl border-[#ff060a]/10" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <SkeletonCard className="h-64" />
             <SkeletonCard className="h-64" />
          </div>
        </div>
        <div className="space-y-8">
          <SkeletonCard className="h-80" />
          <SkeletonCard className="h-96" />
        </div>
      </div>

      {/* Ticker & Carousel Skeletons */}
      <div className="space-y-8">
        <SkeletonCard className="h-16" />
        <div className="flex gap-6 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} className="h-48 w-64 flex-shrink-0" />
          ))}
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="bg-[#0a0a0a]/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden">
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
          <div className="h-8 w-48 bg-white/5 rounded-lg" />
          <div className="h-4 w-32 bg-white/5 rounded-full" />
        </div>
        <div className="p-8 space-y-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-8 py-4 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/5" />
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-white/5 rounded" />
                  <div className="h-3 w-16 bg-white/5 rounded" />
                </div>
              </div>
              <div className="hidden lg:block h-4 w-24 bg-white/5 rounded" />
              <div className="h-4 w-20 bg-white/5 rounded" />
              <div className="h-10 w-24 bg-white/5 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MarketLoading = () => {
  return (
    <div className="min-h-[600px] flex flex-col items-center justify-center space-y-8 relative">
      {/* Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#ff060a]/10 blur-[120px] rounded-full animate-pulse" />

      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 rounded-full border-2 border-white/5 border-t-[#ff060a] border-r-[#ff060a]/30"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-4 bg-[#ff060a]/20 rounded-full blur-xl"
        />
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-2 h-2 rounded-full bg-[#ff060a] shadow-[0_0_15px_#ff060a]" />
        </div>
      </div>

      <div className="text-center relative z-10">
        <motion.h3
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white font-black uppercase tracking-[0.4em] mb-3 text-sm"
        >
          Synchronizing Intelligence
        </motion.h3>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 text-[10px] font-bold uppercase tracking-widest animate-pulse"
        >
          Establishing secure neural link to global markets...
        </motion.p>
      </div>

      {/* Loading Progress Bar */}
      <div className="w-48 h-[1px] bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-full h-full bg-gradient-to-r from-transparent via-[#ff060a] to-transparent"
        />
      </div>
    </div>
  );
};
