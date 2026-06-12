import React from 'react';
import type { Metadata } from 'next';
import { buildLanguageAlternates } from '@/lib/seo/hreflang';
import InvestmentsHeroWrapper from '@/components/investments/InvestmentsHeroWrapper';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NODE_ENV === 'production'
    ? 'https://cryptovault.com'
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const canonicalPath = '/investments';
  const canonicalUrl = `${baseUrl}${canonicalPath}`;

  return {
    title: 'Investments | Premium Crypto Mining Experience | Crypto Vault',
    description: 'Enter the Digital Mining Reactor. Experience the future of TRON, Bitcoin, and Ethereum investments in a cinematic 3D environment.',
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(canonicalPath),
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title: 'Investments | Premium Crypto Mining Experience | Crypto Vault',
      description: 'High-end 3D cinematic crypto-mining experience.',
      images: [
        {
          url: `${baseUrl}/assets/investments-og.jpg`,
          width: 1200,
          height: 630,
          alt: 'Crypto Vault Investments',
        },
      ],
    },
  };
}

export default function InvestmentsPage() {
  return (
    <main className="min-h-screen bg-[#050505]">
      <InvestmentsHeroWrapper />

      {/* Bottom Features Grid - Matching the visual concept image */}
      <section className="relative z-20 bg-[#050505] border-t border-white/5 py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Decentralized",
                desc: "Built on blockchain for true ownership and transparency.",
                icon: "🛡️"
              },
              {
                title: "Secure",
                desc: "Military-grade security protects your assets.",
                icon: "🔒"
              },
              {
                title: "High Performance",
                desc: "Powerful mining infrastructure for maximum returns.",
                icon: "⚡"
              },
              {
                title: "Smart Rewards",
                desc: "AI-optimized rewards for consistent growth.",
                icon: "📈"
              }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-xl bg-white/[0.02] border border-white/5 transition-all duration-500 hover:bg-white/[0.05] hover:border-[#ff060a]/30">
                <div className="text-3xl mb-4 grayscale group-hover:grayscale-0 transition-all duration-500">{feature.icon}</div>
                <h3 className="text-lg font-black text-white mb-2 uppercase tracking-tight">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Live Activity Mock - Matching the visual concept image */}
          <div className="mt-12 p-8 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Live Mining Activity</h3>
              <div className="text-[10px] text-[#ff060a] font-bold uppercase cursor-pointer hover:underline">View All &gt;</div>
            </div>
            <div className="space-y-4">
              {[
                { id: "0x7f3...a8B2", amount: "125.50 TRX", time: "2m ago" },
                { id: "0x3c2...d9E1", amount: "320.25 TRX", time: "5m ago" },
                { id: "0x9a1...F7B8", amount: "85.75 TRX", time: "8m ago" }
              ].map((activity, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#ff060a]/10 flex items-center justify-center text-[#ff060a] text-xs">👤</div>
                    <span className="text-xs font-mono text-gray-400">{activity.id}</span>
                  </div>
                  <div className="text-xs font-bold text-white">Mined <span className="text-[#ff060a]">{activity.amount}</span></div>
                  <div className="text-[10px] text-gray-600 font-medium">{activity.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
