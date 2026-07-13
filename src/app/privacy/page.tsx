import type { Metadata } from 'next';
import PrivacyClient from '@/components/privacy/PrivacyClient';
import { generatePageSEO } from '@/lib/seo/core';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageSEO({
    title: 'Privacy Policy | Crypto Vault',
    description: 'Understand how Crypto Vault collects, secures, retains, and processes your personal data and protects the privacy of all cryptocurrency mining users.',
    canonical: '/privacy',
  });
}

export default function PrivacyPage() {
  return <PrivacyClient />;
}
