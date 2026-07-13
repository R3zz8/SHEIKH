import type { Metadata } from 'next';
import ContactClient from '@/components/contact/ContactClient';
import { generatePageSEO } from '@/lib/seo/core';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageSEO({
    title: 'Contact Us | Crypto Vault',
    description: 'Get in touch with the Crypto Vault customer support and legal teams. We are available for mining consultations and account queries.',
    canonical: '/contact',
  });
}

export default function ContactPage() {
  return <ContactClient />;
}
