import MiningHeroWrapper from '@/components/mining/MiningHeroWrapper';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mining | Crypto Vault Mining Reactor',
  description: 'Experience the next generation of decentralized mining with Crypto Vault. Secure, transparent, and built for the future of digital wealth.',
};

export default function MiningPage() {
  return (
    <main className="min-h-screen bg-[#050505]">
      <MiningHeroWrapper />
    </main>
  );
}
