'use client';

import { usePathname } from 'next/navigation';
import ClientHeader from '@/components/ClientHeader';
import Footer from '@/components/footer/footer';
import MobileNavigation from '@/components/MobileNavigation';
import { ShoppingChatbot, ReferralBeacon } from '@/components/DynamicClientComponents';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();

  // Define routes that should have a focused, distraction-free experience
  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (isAuthPage) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        {/* Desktop ONLY Header */}
        <div className="hidden lg:block">
          <ClientHeader />
        </div>

        <main id="main-content" className="flex-1 flex flex-col">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <ClientHeader />
      {/* <ReferralBeacon /> */}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileNavigation />
      <ShoppingChatbot />
    </div>
  );
}
