'use client';
import React from 'react';

export default function ReferralTier({ currentTier, totalReferrals }: { currentTier: string, totalReferrals: number }) {
  return (
    <div className="p-8 rounded-2xl border border-white/5 bg-[#090909]">
      <h3 className="text-xs font-black uppercase text-white/40 mb-4">Tier: {currentTier}</h3>
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
        <div className="h-full bg-[#ff060a]" style={{ width: '45%' }} />
      </div>
    </div>
  );
}
