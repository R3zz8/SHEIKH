'use client';

import dynamic from 'next/dynamic';

const InvestmentsHero = dynamic(() => import('@/components/investments/InvestmentsHero'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-[#050505] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-4 border-[#ff060a] border-t-transparent rounded-full animate-spin" />
        <div className="text-[#ff060a] font-black tracking-[0.3em] uppercase text-xs">Initializing Reactor...</div>
      </div>
    </div>
  ),
});

export default function InvestmentsHeroWrapper() {
  return <InvestmentsHero />;
}
