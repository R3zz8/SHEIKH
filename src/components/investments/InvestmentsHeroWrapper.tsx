'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Use dynamic with ssr: false but in a more controlled way
const InvestmentsHero = dynamic(() => import('@/components/investments/InvestmentsHero'), {
  ssr: false,
});

export default function InvestmentsHeroWrapper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-[#ff060a] border-t-transparent rounded-full animate-spin" />
          <div className="text-[#ff060a] font-black tracking-[0.3em] uppercase text-xs">Initializing Reactor...</div>
        </div>
      </div>
    );
  }

  return <InvestmentsHero />;
}
