// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import ClientHeader from '@/components/ClientHeader';
import Footer from '@/components/footer/footer';
import MobileFooter from '@/components/MobileFooter';
import { Toaster } from '@/components/ui';
import ErrorBoundary from '@/components/ErrorBoundary';
import ReactQueryProvider from '@/providers/ReactQuery';
import { CurrencyProvider } from '@/providers/CurrencyProvider';
import { OrganizationJsonLd, WebsiteJsonLd } from '@/components/seo/JsonLd';
import { generatePageSEO } from '@/lib/seo/core';
import AccessibilityEnhancements from '@/components/accessibility/AccessibilityEnhancements';
import { ShoppingChatbot, EnhancedAISearch, SheikhScene } from '@/components/DynamicClientComponents';
import AMPHead from '@/components/seo/AMPHead';
import Script from 'next/script';
import Link from 'next/link';
import localFont from 'next/font/local';

const inter = localFont({
  src: [
    { path: '../../public/fonts/inter/inter-v20-latin-300.woff2', weight: '300' },
    { path: '../../public/fonts/inter/inter-v20-latin-regular.woff2', weight: '400' },
    { path: '../../public/fonts/inter/inter-v20-latin-500.woff2', weight: '500' },
    { path: '../../public/fonts/inter/inter-v20-latin-600.woff2', weight: '600' },
    { path: '../../public/fonts/inter/inter-v20-latin-700.woff2', weight: '700' },
    { path: '../../public/fonts/inter/inter-v20-latin-800.woff2', weight: '800' },
    { path: '../../public/fonts/inter/inter-v20-latin-900.woff2', weight: '900' },
  ],
  display: 'swap',
  variable: '--font-inter',
});

const tajawal = localFont({
  src: [
    { path: '../../public/fonts/tajawal/tajawal-v12-arabic-regular.woff2', weight: '400' },
    { path: '../../public/fonts/tajawal/tajawal-v12-arabic-700.woff2', weight: '700' },
  ],
  display: 'swap',
  variable: '--font-tajawal',
});

const poppins = localFont({
  src: [
    { path: '../../public/fonts/poppins/poppins-v24-latin-300.woff2', weight: '300' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-regular.woff2', weight: '400' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-500.woff2', weight: '500' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-600.woff2', weight: '600' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-700.woff2', weight: '700' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-800.woff2', weight: '800' },
    { path: '../../public/fonts/poppins/poppins-v24-latin-900.woff2', weight: '900' },
  ],
  display: 'swap',
  variable: '--font-poppins',
});

const jetbrainsMono = localFont({
  src: [
    { path: '../../public/fonts/jetbrains-mono/jetbrains-mono-v24-latin-regular.woff2', weight: '400' },
    { path: '../../public/fonts/jetbrains-mono/jetbrains-mono-v24-latin-500.woff2', weight: '500' },
    { path: '../../public/fonts/jetbrains-mono/jetbrains-mono-v24-latin-600.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

// === generateMetadata ===
export async function generateMetadata(): Promise<Metadata> {
  // The root layout now provides a default, brand-focused metadata object.
  // Page-specific metadata will override this, ensuring titles and descriptions
  // are not duplicated or incorrectly applied globally.
  return generatePageSEO({
    title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
    description: 'Crypto Vault provides secure investment opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
  });
}

// === RootLayout ===
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Root layout doesn't receive params in Next.js 15
  const lang = 'en';
  const isArabic = false;

  return (
    <html lang={lang} dir={isArabic ? 'rtl' : 'ltr'}>
      <head>
        <meta name="application-name" content="CryptoVault" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="CryptoVault" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#0A0A0A" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="p:domain_verify" content="211124b09592c994a2df8c1c9dfce648" />
        <script
          data-cfasync="false"
          src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"
          defer>
        </script>
        <Script
          id="ga4-loader"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-BMHE9T3G35"
        />
        <Script
          id="ga4-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-BMHE9T3G35', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
        <OrganizationJsonLd />
        <WebsiteJsonLd />
      </head>
      <body
        className={`${inter.variable} ${tajawal.variable} ${poppins.variable} ${jetbrainsMono.variable} antialiased font-sans`}
      >
        <AMPHead />
        <AccessibilityEnhancements />
        <ErrorBoundary fallback={<></>}>
          <ReactQueryProvider>
            <CurrencyProvider>
              <div className="flex flex-col min-h-screen bg-background text-foreground">
                <ClientHeader />
                <div className="sticky top-20 z-30 w-full bg-background/80 backdrop-blur-lg border-b border-border">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <EnhancedAISearch showAdvancedOptions={false} showVRStoreButton={true} />
                  </div>
                </div>
                <main id="main-content" className="flex-1">
                  {children}
                </main>
                <div className="sheikh-scan-container">
                  <SheikhScene />
                </div>
                <Footer />
                <MobileFooter />
              </div>
              <Toaster />
              <ShoppingChatbot />
            </CurrencyProvider>
          </ReactQueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
