'use client';
import React from 'react';

export default function ReferralShare({ referralCode }: { referralCode: string }) {
  return (
    <div className="p-8 rounded-2xl border border-white/5 bg-[#090909]">
      <p className="text-white/60 text-sm truncate mb-4">https://cryptovault.pro/register?ref={referralCode}</p>
      <button className="w-full py-3 bg-[#ff060a] text-white text-[10px] font-black uppercase rounded-lg">Copy Link</button>
    </div>
  );
}
