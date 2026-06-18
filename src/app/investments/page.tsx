import InvestmentsHeroWrapper from '@/components/investments/InvestmentsHeroWrapper';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Investments | Crypto Vault Mining Reactor',
  description: 'Experience the next generation of decentralized mining with Crypto Vault. Secure, transparent, and built for the future of digital wealth.',
};

export default function InvestmentsPage() {
  return (
    <main className="min-h-screen bg-[#050505]">
      <InvestmentsHeroWrapper />
    </main>
  );
}
