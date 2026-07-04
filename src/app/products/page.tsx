import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import ProductListView from '@/modules/products/views/ProductListView';
import { toNumber } from '@/lib/currency';
import React from 'react';
import { getProductsByCategory } from '@/lib/data/products';
import { ProductCategoryType } from '@prisma/client';
import { buildLanguageAlternates, getBaseUrl } from '@/lib/seo/hreflang';
import { AlertTriangle } from 'lucide-react';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = getBaseUrl();
  const canonicalPath = '/products';
  const canonicalUrl = `${baseUrl}${canonicalPath}`;
  
  return {
    title: 'Digital Assets | Crypto Vault',
    description: 'Explore a curated selection of leading digital assets. Securely manage your investments in USDT, TRON, and more with Crypto Vault.',
    keywords: ['digital assets', 'cryptocurrency', 'USDT', 'TRON', 'invest', 'crypto portfolio'],
    openGraph: {
      title: 'Digital Assets | Crypto Vault',
      description: 'Explore a curated selection of leading digital assets.',
      type: 'website',
      url: canonicalUrl,
      siteName: 'Crypto Vault',
      images: [{ url: `${baseUrl}/og-products.jpg`, width: 1200, height: 630, alt: 'Digital Assets - Crypto Vault' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Digital Assets | Crypto Vault',
      description: 'Explore a curated selection of leading digital assets.',
      images: [`${baseUrl}/og-products.jpg`],
    },
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(canonicalPath),
    },
  };
}

export const revalidate = 3600; // Revalidate every hour

function serializeProducts(products: any[]) {
  return products.map(product => ({
    ...product,
    basePrice: toNumber(product.basePrice),
    oldPrice: product.oldPrice ? toNumber(product.oldPrice) : null,
    units: product.units.map((u: any) => ({
      ...u,
      price: toNumber(u.price),
      oldPrice: u.oldPrice ? toNumber(u.oldPrice) : null,
    })),
  }));
}

export default async function Products() {
  try {
    const [data, units] = await Promise.all([
      getProductsByCategory(ProductCategoryType.CryptoFood),
      prisma.unit.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    ]);

    if (!Array.isArray(data)) {
      throw new Error('Invalid data format received');
    }

    return (
      <div className="min-h-screen bg-background text-foreground">
        <ProductListView
          products={serializeProducts(data)}
          units={units}
          title="Digital Assets"
          subtitle="Explore our supported digital assets and start building your portfolio."
        />
      </div>
    );
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center p-8 max-w-lg mx-auto bg-card border border-destructive/20 rounded-lg">
          <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Error Loading Assets</h1>
          <p className="text-muted-foreground mb-6">
            We encountered an issue while loading the available digital assets. Please try again later.
          </p>
          <div className="text-xs text-muted-foreground/80">
            <p>If the problem persists, please contact support.</p>
          </div>
        </div>
      </div>
    );
  }
}
