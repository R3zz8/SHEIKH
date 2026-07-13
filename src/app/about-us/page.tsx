import type { Metadata } from 'next';
import AboutUsClient from '@/components/about-us/AboutUsClient';
import { generatePageSEO } from '@/lib/seo/core';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageSEO({
    title: 'About Us | Crypto Vault',
    description: 'Learn more about Crypto Vault, our core values, security-first practices, and dedicated team helping you navigate secure digital asset mining.',
    canonical: '/about-us',
  });
}

export default function AboutUsPage() {
  return <AboutUsClient />;
}
