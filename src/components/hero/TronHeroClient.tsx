'use client';

import dynamic from 'next/dynamic';

const TronHeroClient = dynamic(() => import('./TronHologramHero'), {
  ssr: false,
  loading: () => <div className="w-full h-screen bg-[#050505] animate-pulse" />,
});

export default TronHeroClient;
