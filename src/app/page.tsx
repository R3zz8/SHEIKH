import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
import { ShieldCheck, Zap, Gem } from 'lucide-react';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://cryptovault.com'
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  const canonicalPath = '/';
  const canonicalUrl = `${baseUrl}${canonicalPath}`;
  
  return {
    title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
    description: 'Crypto Vault provides secure investment opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
    keywords: ['crypto', 'cryptocurrency', 'investment', 'TRON', 'USDT', 'Dogecoin', 'Shiba Inu', 'blockchain'],
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(canonicalPath),
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: canonicalUrl,
      title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
      description: 'Crypto Vault provides secure investment opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
      siteName: 'Crypto Vault',
      images: [
        {
          url: `${baseUrl}/og-image-crypto.jpg`,
          width: 1200,
          height: 630,
          alt: 'Crypto Vault - Cryptocurrency Investment Platform',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
      description: 'Crypto Vault provides secure investment opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
      images: [`${baseUrl}/og-image-crypto.jpg`],
    },
  };
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 items-center gap-12">
            <div className="text-left">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Welcome to Crypto Vault
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8">
                Securely invest in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance with Crypto Vault.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/invest">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Explore Investments
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="border-border hover:bg-secondary">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative h-64 md:h-96">
              <OptimizedCryptoCore
                height="100%"
                enableControls={true}
                autoRotate={true}
                intensity={1.2}
                className="rounded-lg"
                posterImage="/tree3d.jpeg"
              />
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <Categories />

        {/* Features Section */}
        <section className="container mx-auto px-4 py-16 md:py-24 bg-secondary/50 rounded-lg my-16">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Why Crypto Vault?</h2>
            <p className="text-muted-foreground mt-4">
              We provide institutional-grade security and a seamless user experience for managing your digital assets.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-lg text-center border border-border">
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Unmatched Security</h3>
              <p className="text-muted-foreground text-sm">
                State-of-the-art encryption and cold storage solutions to protect your assets.
              </p>
            </div>
            <div className="bg-card p-8 rounded-lg text-center border border-border">
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Effortless Transactions</h3>
              <p className="text-muted-foreground text-sm">
                Instant deposits and withdrawals with our streamlined and intuitive platform.
              </p>
            </div>
            <div className="bg-card p-8 rounded-lg text-center border border-border">
              <div className="mx-auto mb-4 flex items-center justify-center rounded-full bg-primary/10 w-16 h-16">
                <Gem className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Exclusive Access</h3>
              <p className="text-muted-foreground text-sm">
                Gain access to premium investment opportunities and market insights.
              </p>
            </div>
          </div>
        </section>

        {/* Amazing Deals & Carousels */}
        <AmazingDeals />
        <CarouselMobile />
        <BMWCarousel />

        {/* Additional Scenes */}
        <OptimizedCryptoCore
          height="400px"
          enableControls={false}
          autoRotate={true}
          intensity={1.5}
          className="rounded-lg my-16"
          posterImage="/tree3d.jpeg"
        />

      </div>

      <FAQSchema
        faqs={[
          { question: 'What cryptocurrencies can I invest in?', answer: 'We currently support TRON, USDT, Dogecoin, and Shiba Inu, with more assets coming soon.' },
          { question: 'What are the investment fees?', answer: 'Crypto Vault offers competitive and transparent fees. Please visit our pricing page for detailed information.' },
          { question: 'How do I start investing?', answer: 'Getting started is simple. Click the "Get Started" button, create an account, and you can begin investing in minutes.' },
        ]}
      />
    </div>
  );
}
