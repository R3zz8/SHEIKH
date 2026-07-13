'use client';

import React, { Suspense, Component, type ErrorInfo, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { MarketProvider } from '@/lib/market/market-provider';
import { MarketPulse } from './MarketPulse';
import { MarketSentiment } from './MarketSentiment';
import { CVTokenCard } from './CVTokenCard';
import { FearAndGreedWidget } from './FearAndGreedWidget';
import { MarketStatusRibbon } from './MarketStatusRibbon';
import { MarketTable } from './MarketTable';
import { MarketTicker, MarketCarousel } from './MarketCarousel';
import { MarketHeatMap } from './MarketHeatMap';
import { WhaleAlerts } from './WhaleAlerts';
import { MarketLoading, MarketSkeleton } from './MarketSkeleton';
import { useMarket } from '@/lib/market/market-provider';

// Lazy load 3D components
const MarketFeaturedCoin = dynamic(() => import('./MarketFeaturedCoin').then(m => m.MarketFeaturedCoin), {
  ssr: false,
  loading: () => <div className="h-[500px] md:h-[600px] bg-white/[0.02] rounded-3xl animate-pulse" />
});

const CryptoGuardian = dynamic(() => import('./CryptoGuardian').then(m => m.CryptoGuardian), {
  ssr: false,
  loading: () => <div className="h-[350px] bg-white/[0.02] rounded-2xl animate-pulse" />
});

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class MarketErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Market Intelligence System Error:", error, errorInfo);
  }

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="p-12 text-center rounded-3xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-red-500/20">
          <p className="text-red-500 font-black uppercase tracking-[0.3em] text-xs mb-4">Neural Link Severed</p>
          <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
            The market intelligence engine encountered a critical visualization error. Our system is attempting to restore the link.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-8 px-6 py-2 rounded-full border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-colors"
          >
            Re-initialize Link
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const MarketIntelligenceContent = () => {
  const { loading, error } = useMarket();

  if (loading) return <MarketSkeleton />;
  if (error) return (
    <div className="p-12 text-center rounded-2xl bg-red-500/5 border border-red-500/20">
      <p className="text-red-500 font-bold uppercase tracking-widest text-xs">Intelligence Link Severed</p>
      <p className="text-gray-500 text-sm mt-2">{error}</p>
    </div>
  );

  return (
    <div className="space-y-16 md:space-y-24">
      <MarketStatusRibbon />

      {/* 1. Hero Intelligence Section */}
      <div className="space-y-8">
        <MarketPulse />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-8">
             <MarketFeaturedCoin />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FearAndGreedWidget />
                <div className="rounded-2xl bg-gradient-to-br from-[#ff060a]/10 to-transparent border border-[#ff060a]/20 p-8 flex flex-col justify-center relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-2 h-2 rounded-full bg-[#ff060a] animate-ping" />
                  </div>
                  <h4 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-4">Neural Signal</h4>
                  <p className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Algorithm Optimized</p>
                  <p className="text-sm text-gray-400 font-medium leading-relaxed">
                    Our proprietary AI has finished re-indexing top tier assets. Volatility indices are within nominal parameters.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-[#ff060a] text-[10px] font-black uppercase tracking-widest cursor-pointer group-hover:gap-4 transition-all">
                    Access Engine <span>→</span>
                  </div>
                </div>
             </div>
          </div>
          <div className="flex flex-col gap-8">
             <MarketSentiment />
             <CVTokenCard />
          </div>
        </div>
      </div>

      {/* 2. Ticker & Carousel */}
      <div className="space-y-8">
        <MarketTicker />
        <MarketCarousel />
      </div>

      {/* 3. Asset Matrix & Whale Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
        <div className="xl:col-span-2 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase mb-4">
              Asset <span className="text-[#ff060a]">Matrix</span>
            </h2>
            <p className="text-gray-500 text-sm md:text-base font-medium">
              A comprehensive overview of leading digital assets, providing institutional-grade transparency and real-time performance metrics.
            </p>
          </div>
          <MarketTable />
        </div>
        <div className="space-y-8">
           <h2 className="text-3xl font-black text-white tracking-tighter uppercase mb-4">
              Whale <span className="text-[#ff060a]">Activity</span>
            </h2>
            <WhaleAlerts />
            <div className="hidden lg:block pt-4">
              <CryptoGuardian />
            </div>
        </div>
      </div>

      {/* 4. Sector Heatmap */}
      <MarketHeatMap />
    </div>
  );
};

export const MarketIntelligenceSystem = () => {
  return (
    <section className="container mx-auto px-6 py-12 md:py-32 relative z-30 overflow-hidden">
      <MarketErrorBoundary>
        <MarketProvider>
          <Suspense fallback={<MarketLoading />}>
            <MarketIntelligenceContent />
          </Suspense>
        </MarketProvider>
      </MarketErrorBoundary>
    </section>
  );
};
