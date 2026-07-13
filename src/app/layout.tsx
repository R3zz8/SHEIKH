// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import ClientHeader from '@/components/ClientHeader';
import Footer from '@/components/footer/footer';
import MobileNavigation from '@/components/MobileNavigation';
import { Toaster } from '@/components/ui';
import ErrorBoundary from '@/components/ErrorBoundary';
import ReactQueryProvider from '@/providers/ReactQuery';
import { AuthProvider } from '@/hooks/useAuth';
import { CurrencyProvider } from '@/providers/CurrencyProvider';
import { OrganizationJsonLd, WebsiteJsonLd } from '@/components/seo/JsonLd';
import { generatePageSEO } from '@/lib/seo/core';
import AccessibilityEnhancements from '@/components/accessibility/AccessibilityEnhancements';
import { EnhancedAISearch, CryptoScene } from '@/components/DynamicClientComponents';
import PWAInstall from '@/components/PWAInstall';
import PWASplash from '@/components/PWASplash';
import AMPHead from '@/components/seo/AMPHead';
import ConditionalLayout from '@/components/layout/ConditionalLayout';
import Script from 'next/script';
import Link from 'next/link';
import { inter, tajawal, poppins, jetbrainsMono } from '@/lib/fonts';

// === generateMetadata ===
export async function generateMetadata(): Promise<Metadata> {
  return generatePageSEO({
    title: 'Crypto Vault | Invest in TRON, USDT, Dogecoin & Shiba Inu',
    description: 'Crypto Vault provides secure mining opportunities in TRON, USDT, Dogecoin, and Shiba Inu. Join the future of digital finance.',
  });
}

// === RootLayout ===
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = 'en';
  const isArabic = false;

  return (
    <html lang={lang} dir={isArabic ? 'rtl' : 'ltr'}>
      <head>
        <meta name="application-name" content="Crypto Vault" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Crypto Vault" />
        <meta name="mobile-web-app-capable" content="yes" />

        {/* Apple PWA Splash Screens (Startup Images) */}
        <link rel="apple-touch-startup-image" href="/icons/icon-1024x1024.png" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/icons/apple-touch-icon.png" media="screen and (device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2)" />

        <link rel="icon" href="/favicon.ico" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
        <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#ff060a" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#050505" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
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
            <AuthProvider>
              <CurrencyProvider>
                <ConditionalLayout>
                  {children}
                </ConditionalLayout>
                <Toaster />
                <PWAInstall />
                <PWASplash />
              </CurrencyProvider>
            </AuthProvider>
          </ReactQueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
