import Link from 'next/link';
import { ShieldCheck, Zap, Gem } from 'lucide-react';
import Categories from '@/components/Categories';
import FAQSchema from '@/components/seo/FAQSchema';
import type { Metadata } from 'next';
import { buildLanguageAlternates } from '@/lib/seo/hreflang';
import {
  OptimizedCryptoCore,
  AmazingDeals,
  CarouselMobile,
} from '@/components/DynamicClientComponents';
import BMWCarousel from '@/components/BMWCarousel';
import PremiumMiningBanner from '@/components/home/PremiumMiningBanner';
import TronHeroClient from '@/components/hero/TronHeroClient';
import GlobalSearch from '@/components/search/GlobalSearch';
import ShortcutGrid from '@/components/ShortcutGrid';
import PortfolioSummary from '@/components/home/PortfolioSummary';
import ReferralMobileCard from '@/components/referral/ReferralMobileCard';
import { MarketIntelligenceSystem } from '@/components/market/MarketIntelligenceSystem';
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://cryptovault.pro'
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  const canonicalPath = '/';
  const canonicalUrl = `${baseUrl}${canonicalPath}`;
  
  return {
    title: 'Crypto Vault | Luxury Cinematic Crypto Ecosystem',
    description: 'Crypto Vault provides secure mining opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
    keywords: ['crypto', 'cryptocurrency', 'mining', 'TRON', 'USDT', 'Dogecoin', 'Shiba Inu', 'blockchain'],
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(canonicalPath),
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: canonicalUrl,
      title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
      description: 'Crypto Vault provides secure mining opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
      siteName: 'Crypto Vault',
      images: [
        {
          url: `${baseUrl}/og-image-crypto.jpg`,
          width: 1200,
          height: 630,
          alt: 'Crypto Vault - Cryptocurrency Mining Platform',
        },
      ],
    },
  };
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050505] text-foreground">
      <h1 className="sr-only">Crypto Vault | Premium Crypto Mining and Digital Asset Ecosystem</h1>
      <div className="relative z-10">
        {/* 1. Header (Already in Layout) */}

        {/* ================================================== */}
        {/* MOBILE VERTICAL RHYTHM SYSTEM (320px - 480px)      */}
        {/* ================================================== */}
        {/* CONNECTED: pb-4 (Dashboard items that share context) */}
        {/* STANDARD:  pb-12 (Major distinct sections)          */}
        {/* PREMIUM:   pb-20 (Flagship visual breaks)          */}
        {/* ================================================== */}

        {/* 1. Global Search (Connected to Shortcuts) */}
        <div className="pt-20 lg:pt-32 pb-4">
            <GlobalSearch />
        </div>

        {/* 2. Mobile Shortcuts (Connected to 3D Mining) */}
        <div className="lg:hidden px-4 pb-4 space-y-4">
            <ReferralMobileCard />
            <ShortcutGrid />
        </div>

        {/* 3. 3D Mining Hero (Connected to Portfolio) */}
        <div className="pb-4 lg:pb-0">
            <TronHeroClient />
        </div>

        {/* 4. Portfolio Summary (Connected gap to Mining) */}
        <div className="pb-4">
            <PortfolioSummary />
        </div>

        {/* 5. Mining Plans (Standard gap to Terminal) */}
        <div className="pb-12">
            <PremiumMiningBanner />
        </div>

        {/* 5.1 Market Intelligence System (Flagship Feature) */}
        <MarketIntelligenceSystem />

        {/* 6. Desktop Shortcut Grid (Visible only on desktop, below Hero) */}
        <div className="hidden lg:block -mt-32">
            <ShortcutGrid />
        </div>

        {/* 7. Reactor Terminal (Standard gap to Market Assets) */}
        <section className="container mx-auto px-6 pt-0 pb-12 md:py-20 relative z-20 md:-mt-24">
          <div className="p-6 md:p-10 rounded-2xl bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/5 hover:border-[#ff060a]/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] transition-all duration-700 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#ff060a]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff060a]/50 to-transparent animate-scan" />

            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ff060a] shadow-[0_0_8px_#ff060a] animate-pulse" />
                <h2 className="text-xs font-black text-white uppercase tracking-[0.3em]">Reactor Terminal Logs</h2>
              </div>
              <div className="text-[10px] text-[#ff060a] font-black uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full border border-[#ff060a] animate-ping" />
                OS STATUS: OPTIMAL
              </div>
            </div>

            <div className="space-y-2 relative z-10 font-mono">
              {[
                { id: "TX_A1", amount: "125.50 TRX", time: "0.02s", status: "STABLE", hash: "0x7f3...a8B2" },
                { id: "TX_B2", amount: "320.25 TRX", time: "0.45s", status: "STABLE", hash: "0x3c2...d9E1" },
                { id: "TX_C3", amount: "85.75 TRX", time: "1.12s", status: "SYNCING", hash: "0x9a1...F7B8" }
              ].map((activity, i) => (
                <div key={i} className="flex flex-wrap items-center justify-between py-3 px-4 border border-white/5 bg-white/[0.01] rounded-xl hover:bg-[#ff060a]/5 hover:border-[#ff060a]/20 transition-all group/row">
                  <div className="flex items-center gap-6">
                    <span className="text-[10px] text-[#ff060a] font-bold">{activity.id}</span>
                    <span className="hidden md:inline text-[10px] text-gray-600">[{activity.hash}]</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-[10px] font-bold text-white group-hover/row:text-[#ff060a] transition-colors">
                      + {activity.amount}
                    </div>
                    <div className={cn(
                      "text-[9px] px-2 py-0.5 rounded border font-black tracking-widest",
                      activity.status === 'STABLE' ? "text-green-500 border-green-500/20 bg-green-500/5" : "text-[#ff060a] border-[#ff060a]/20 bg-[#ff060a]/5 animate-pulse"
                    )}>
                      {activity.status}
                    </div>
                    <div className="text-[9px] text-gray-600 w-12 text-right">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Market Assets (Standard gap to Features) */}
        <div className="pb-12">
            <Categories />
        </div>

        {/* 9. Features Section (Standard gap to Deals) */}
        <section className="container mx-auto px-6 pt-0 pb-12 md:py-32 relative">
          <div className="absolute inset-0 bg-[#ff060a]/5 blur-[120px] rounded-full pointer-events-none translate-y-1/4" />

          <div className="max-w-4xl mx-auto text-center mb-8 md:mb-20 relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-4 md:mb-6 uppercase">
              The <span className="text-[#ff060a]">Standard</span> of Security
            </h2>
            <p className="text-gray-400 text-base md:text-xl font-medium">
              Institutional-grade infrastructure meets cinematic design for the modern investor.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 md:gap-8 relative z-10">
            <div className="group bg-[#0a0a0a]/60 backdrop-blur-xl p-2 md:p-10 rounded-2xl border border-white/5 hover:border-[#ff060a]/30 transition-all duration-500 flex flex-col items-center text-center md:items-start md:text-left h-full">
              <div className="mb-3 md:mb-8 flex items-center justify-center rounded-2xl bg-[#ff060a]/10 w-9 h-9 md:w-16 md:h-16 group-hover:scale-110 transition-transform duration-500">
                <ShieldCheck className="w-4 h-4 md:w-8 h-8 text-[#ff060a]" />
              </div>
              <h3 className="text-[clamp(10px,2.5vw,18px)] md:text-xl font-black text-white tracking-tighter md:tracking-widest uppercase mb-1.5 md:mb-4 leading-[1.1] md:leading-tight">Unmatched Security</h3>
              <p className="text-gray-500 text-[clamp(9px,2.2vw,13px)] md:text-sm leading-[1.2] md:leading-relaxed">
                State-of-the-art encryption and cold storage solutions to protect your assets.
              </p>
            </div>

            <div className="group bg-[#0a0a0a]/60 backdrop-blur-xl p-2 md:p-10 rounded-2xl border border-white/5 hover:border-[#ff060a]/30 transition-all duration-500 flex flex-col items-center text-center md:items-start md:text-left h-full">
              <div className="mb-3 md:mb-8 flex items-center justify-center rounded-2xl bg-[#ff060a]/10 w-9 h-9 md:w-16 md:h-16 group-hover:scale-110 transition-transform duration-500">
                <Zap className="w-4 h-4 md:w-8 h-8 text-[#ff060a]" />
              </div>
              <h3 className="text-[clamp(10px,2.5vw,18px)] md:text-xl font-black text-white tracking-tighter md:tracking-widest uppercase mb-1.5 md:mb-4 leading-[1.1] md:leading-tight">Hyper Speed</h3>
              <p className="text-gray-500 text-[clamp(9px,2.2vw,13px)] md:text-sm leading-[1.2] md:leading-relaxed">
                Instant deposits and withdrawals with our streamlined and intuitive platform.
              </p>
            </div>

            <div className="group bg-[#0a0a0a]/60 backdrop-blur-xl p-2 md:p-10 rounded-2xl border border-white/5 hover:border-[#ff060a]/30 transition-all duration-500 flex flex-col items-center text-center md:items-start md:text-left h-full">
              <div className="mb-3 md:mb-8 flex items-center justify-center rounded-2xl bg-[#ff060a]/10 w-9 h-9 md:w-16 md:h-16 group-hover:scale-110 transition-transform duration-500">
                <Gem className="w-4 h-4 md:w-8 h-8 text-[#ff060a]" />
              </div>
              <h3 className="text-[clamp(10px,2.5vw,18px)] md:text-xl font-black text-white tracking-tighter md:tracking-widest uppercase mb-1.5 md:mb-4 leading-[1.1] md:leading-tight">Exclusive Vault</h3>
              <p className="text-gray-500 text-[clamp(9px,2.2vw,13px)] md:text-sm leading-[1.2] md:leading-relaxed">
                Gain access to premium mining opportunities.
              </p>
            </div>
          </div>
        </section>

        {/* 10. Amazing Deals (Standard gap to Carousel) */}
        <div className="pb-12">
            <AmazingDeals />
        </div>

        {/* 11. Mobile Carousel (Standard gap to Scenes) */}
        <div className="pb-12">
            <CarouselMobile />
        </div>

        {/* 12. Desktop BMW Carousel */}
        <BMWCarousel />

        {/* 13. Additional Scenes (Standard gap) */}
        <div className="pb-12">
            <OptimizedCryptoCore
              height="400px"
              enableControls={false}
              autoRotate={true}
              intensity={1.5}
              className="rounded-lg mt-0 mb-0 md:my-8 lg:my-16"
              posterImage="/tree3d.jpeg"
            />
        </div>

      </div>

      <FAQSchema
        faqs={[
          { question: 'What cryptocurrencies can I invest in?', answer: 'We currently support TRON, USDT, Dogecoin, and Shiba Inu, with more assets coming soon.' },
          { question: 'What are the mining fees?', answer: 'Crypto Vault offers competitive and transparent fees. Please visit our pricing page for detailed information.' },
          { question: 'How do I start investing?', answer: 'Getting started is simple. Click the "Get Started" button, create an account, and you can begin investing in minutes.' },
        ]}
      />
    </main>
  );
}
