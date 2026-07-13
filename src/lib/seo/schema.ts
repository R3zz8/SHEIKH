import type { Product, Article, User } from '@prisma/client';
import { getMultiCurrencyPrices } from '../currency';
import type { CurrencyCode } from '../currencyConfig';

// Base URL configuration
const getBaseUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    return 'https://cryptovault.pro';
  }
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
};

// Organization Schema
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${getBaseUrl()}/#organization`,
  name: 'Crypto Vault',
  alternateName: 'CV',
  url: getBaseUrl(),
  logo: `${getBaseUrl()}/logo.png`,
  description: 'Crypto Vault (CV) is a premium, institutional-grade cryptocurrency mining platform and digital asset ecosystem providing secure mining opportunities in TRON, USDT, Dogecoin, and Shiba Inu.',
  foundingDate: '2024',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'AE',
    addressRegion: 'Dubai',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+971-XX-XXX-XXXX',
    contactType: 'customer service',
    email: 'support@cryptovault.pro',
  },
  sameAs: [
    'https://www.instagram.com/cryptovaults',
    'https://www.facebook.com/cryptovaults',
    'https://twitter.com/cryptovaults',
  ],
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${getBaseUrl()}/search?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

// Website Schema with SearchAction
export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${getBaseUrl()}/#website`,
  name: 'Crypto Vault',
  alternateName: 'CV',
  url: getBaseUrl(),
  description: 'Premium cinematic cryptocurrency mining platform and digital asset ecosystem.',
  publisher: {
    '@type': 'Organization',
    name: 'Crypto Vault',
    logo: `${getBaseUrl()}/logo.png`,
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${getBaseUrl()}/search?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

// Product Schema
export function generateProductSchema(product: Product & { images?: any[]; slug?: string | null }) {
  const baseUrl = getBaseUrl();
  // Use slug for SEO-friendly URL, fallback to ID for backward compatibility
  const productUrl = `${baseUrl}/products/${product.slug || product.id}`;
  
  // Get multi-currency prices (assuming basePrice is in EUR)
  const multiCurrencyPrices = getMultiCurrencyPrices(product.basePrice);
  const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const merchantReturnPolicy = {
    "@type": "MerchantReturnPolicy",
    "applicableCountry": "US",
    "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnPeriod",
    "merchantReturnDays": 30,
    "returnMethod": "https://schema.org/ReturnByMail",
    "returnFees": "https://schema.org/FreeReturn"
  };

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    "shippingRate": {
      "@type": "MonetaryAmount",
      "value": 0,
      "currency": "EUR"
    },
    "shippingDestination": {
      "@type": "DefinedRegion",
      "addressCountry": "US"
    }
  };
  
  // Create multiple offers for different currencies
  const offers = (Object.entries(multiCurrencyPrices) as [CurrencyCode, number][]).map(([currencyCode, price]) => ({
    '@type': 'Offer',
    url: productUrl,
    price: price.toFixed(2),
    priceCurrency: currencyCode,
    priceValidUntil: priceValidUntil,
    itemCondition: "https://schema.org/NewCondition",
    availability: product.status === 'ACTIVE' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    seller: {
      '@type': 'Organization',
      name: 'Crypto Vault',
      url: 'https://cryptovault.pro'
    },
    hasMerchantReturnPolicy: merchantReturnPolicy,
    shippingDetails: shippingDetails
  }));
  
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `Premium ${product.category.toLowerCase()} from Crypto Vault`,
    image: product.images?.map(img => img.image ? (img.image.startsWith('http') ? img.image : `${baseUrl}${img.image}`) : `${baseUrl}/noImage.jpg`) || [`${baseUrl}/noImage.jpg`],
    url: productUrl,
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'Crypto Vault',
    },
    category: product.category,
    offers: offers,
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Category',
        value: product.category,
      },
      {
        '@type': 'PropertyValue',
        name: 'Premium Quality',
        value: 'Yes',
      },
    ],
  };
  
  return schema;
}

// Article Schema
export function generateArticleSchema(article: Article & { author?: User }) {
  const baseUrl = getBaseUrl();
  const articleUrl = `${baseUrl}/article/${article.slug}`;
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    image: article.imageUrl ? `${baseUrl}${article.imageUrl}` : `${baseUrl}/og-image.jpg`,
    url: articleUrl,
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: {
      '@type': 'Person',
      name: article.author?.firstName && article.author?.lastName 
        ? `${article.author.firstName} ${article.author.lastName}`
        : 'Crypto Vault Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Crypto Vault',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    articleSection: article.category || 'General',
    keywords: article.tags.join(', '),
  };
}

// Breadcrumb Schema
export function generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${getBaseUrl()}${crumb.url}`,
    })),
  };
}

// FAQ Schema
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Local Business Schema (for contact page)
export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Crypto Vault',
  description: 'Premium institutional-grade cryptocurrency mining platform and digital asset ecosystem.',
  url: getBaseUrl(),
  telephone: '+971-XX-XXX-XXXX',
  email: 'support@cryptovault.pro',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Business Bay',
    addressLocality: 'Dubai',
    addressRegion: 'Dubai',
    postalCode: '00000',
    addressCountry: 'AE',
  },
  openingHours: 'Mo-Su 09:00-18:00',
  priceRange: '$$$',
  paymentAccepted: 'Cash, Credit Card, PayPal',
  currenciesAccepted: 'EUR, USD, AED',
};
