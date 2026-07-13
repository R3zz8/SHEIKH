import type { Metadata } from 'next';
import TermsClient from '@/components/terms/TermsClient';
import { generatePageSEO } from '@/lib/seo/core';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageSEO({
    title: 'Terms & Conditions | Crypto Vault',
    description: 'Read the official terms and conditions governing the use of Crypto Vault websites, security-first digital asset platforms, and mining services.',
    canonical: '/terms',
  });
}

export default function TermsConditionsPage() {
  return <TermsClient />;
}
