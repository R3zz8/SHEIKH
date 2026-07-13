import type { Metadata } from 'next';
import type { Product, Article, User } from '@prisma/client';

// Environment-based URL configuration
export const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  
  return 'https://cryptovault.pro';
};

// Dynamic canonical URL generator
export const getCanonicalUrl = (path: string = '') => {
  const baseUrl = getBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

// JSON-LD Schema generators
export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${getBaseUrl()}/#organization`,
  name: 'Crypto Vault',
  alternateName: 'CV',
  url: getBaseUrl(),
  logo: {
    '@type': 'ImageObject',
    url: `${getBaseUrl()}/logo.png`,
    width: 200,
    height: 60,
  },
  description: 'Crypto Vault (CV) is a premium, institutional-grade cryptocurrency mining platform and digital asset ecosystem providing secure mining opportunities in TRON, USDT, Dogecoin, and Shiba Inu.',
  foundingDate: '2024',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: 'support@cryptovault.pro',
  },
  sameAs: [
    'https://www.facebook.com/cryptovault',
    'https://www.instagram.com/cryptovault',
    'https://www.twitter.com/cryptovault',
  ],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'AE',
    addressLocality: 'Dubai',
  },
});

export const generateWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${getBaseUrl()}/#website`,
  name: 'Crypto Vault',
  alternateName: 'CV',
  url: getBaseUrl(),
  description: 'Premium cinematic cryptocurrency mining platform and digital asset ecosystem.',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${getBaseUrl()}/search?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
  publisher: {
    '@type': 'Organization',
    name: 'Crypto Vault',
    logo: {
      '@type': 'ImageObject',
      url: `${getBaseUrl()}/logo.png`,
    },
  },
});

export const generateBreadcrumbSchema = (items: Array<{ name: string; url: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url.startsWith('http') ? item.url : `${getBaseUrl()}${item.url}`,
  })),
});

const getDefaultCurrency = () => {
  return process.env.SHOP_DEFAULT_CURRENCY || 'EUR';
};

export const generateProductSchema = (
  product: Product & { images?: any[]; slug?: string | null },
  opts?: { currency?: string; availabilityOverride?: 'InStock' | 'OutOfStock' }
) => {
  // Use slug for SEO-friendly URL, fallback to ID for backward compatibility
  const productUrl = `${getBaseUrl()}/products/${product.slug || product.id}`;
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
  
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `Premium ${product.category.toLowerCase()} from Crypto Vault`,
    image: product.images?.map(img => img.image ? (img.image.startsWith('http') ? img.image : `${getBaseUrl()}${img.image}`) : `${getBaseUrl()}/noImage.jpg`) || [`${getBaseUrl()}/noImage.jpg`],
    brand: {
      '@type': 'Brand',
      name: 'Crypto Vault',
    },
    category: product.category,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      price: product.basePrice,
      priceCurrency: opts?.currency || getDefaultCurrency(),
      priceValidUntil: priceValidUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability: (opts?.availabilityOverride || (product.status === 'ACTIVE' ? 'InStock' : 'OutOfStock'))
        === 'InStock'
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Crypto Vault',
        url: 'https://cryptovault.pro'
      },
      url: productUrl,
      hasMerchantReturnPolicy: merchantReturnPolicy,
      shippingDetails: shippingDetails
    },
    url: productUrl,
  };
  
  return schema;
};

export const generateArticleSchema = (article: Article & { author?: User }) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.title,
  description: article.summary,
  image: article.imageUrl ? [article.imageUrl] : [`${getBaseUrl()}/og-image.jpg`],
  author: {
    '@type': 'Person',
    name: article.author?.username || article.author?.email || 'Crypto Vault Team',
  },
  publisher: {
    '@type': 'Organization',
    name: 'Crypto Vault',
    logo: {
      '@type': 'ImageObject',
      url: `${getBaseUrl()}/logo.png`,
    },
  },
  datePublished: article.createdAt.toISOString(),
  dateModified: article.updatedAt.toISOString(),
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': `${getBaseUrl()}/article/${article.slug}`,
  },
});

export const generateFAQSchema = (faqs: Array<{ question: string; answer: string }>) => ({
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
});

// Enhanced metadata generator
export const generateMetadata = ({
  title,
  description,
  keywords = [],
  images = [],
  canonicalPath = '',
  noIndex = false,
  type = 'website',
}: {
  title: string;
  description: string;
  keywords?: string[];
  images?: string[];
  canonicalPath?: string;
  noIndex?: boolean;
  type?: 'website' | 'article' | 'product';
}): Metadata => {
  const baseUrl = getBaseUrl();
  const canonicalUrl = getCanonicalUrl(canonicalPath);
  
  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    robots: noIndex ? 'noindex,nofollow' : 'index,follow',
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: type === 'product' ? 'website' : type,
      title,
      description,
      url: canonicalUrl,
      siteName: 'Crypto Vault',
      images: images.length > 0 ? images.map(img => ({
        url: img.startsWith('http') ? img : `${baseUrl}${img}`,
        width: 1200,
        height: 630,
        alt: title,
      })) : [{
        url: `${baseUrl}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: title,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.length > 0 ? images.map(img => 
        img.startsWith('http') ? img : `${baseUrl}${img}`
      ) : [`${baseUrl}/og-image.jpg`],
    },
  };
};

// Product-specific metadata
export const generateProductMetadata = (
  product: Product & { 
    images?: any[];
    slug?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    metaKeywords?: string[];
    canonicalUrl?: string | null;
    ogImage?: string | null;
  }
) => {
  const title = product.seoTitle || 
    `${product.name} - Premium ${product.category} | Crypto Vault`;
  
  const description = product.seoDescription || 
    product.description || 
    `Discover premium ${product.name} at Crypto Vault. Exceptional quality ${product.category.toLowerCase()} with authentic Arabian heritage.`;

  const keywords = product.metaKeywords && product.metaKeywords.length > 0
    ? product.metaKeywords
    : [
        product.name,
        product.category.toLowerCase(),
        'premium',
        'luxury',
        'crypto vault',
        'arabian',
        'heritage',
        'quality',
      ];

  const canonical = product.canonicalUrl || 
    `/products/${product.slug || product.id}`;
  
  const images = product.ogImage 
    ? [product.ogImage]
    : product.images?.map(img => img.image) || [];

  return generateMetadata({
    title,
    description,
    keywords,
    images,
    canonicalPath: canonical,
    type: 'product',
  });
};

// Category-specific metadata
export const generateCategoryMetadata = (category: string) => {
  const categoryNames = {
    HONEY: 'Premium Honey',
    SAFFRON: 'Authentic Saffron',
    DATES: 'Premium Dates',
    OTHERS: 'Luxury Products',
  };

  const categoryDescriptions = {
    HONEY: 'Discover our collection of premium honey varieties, sourced from the finest regions and crafted with traditional methods.',
    SAFFRON: 'Experience the world\'s finest saffron, carefully selected for its exceptional quality and authentic flavor.',
    DATES: 'Indulge in our premium selection of dates, featuring the finest varieties from renowned growing regions.',
    OTHERS: 'Explore our curated collection of luxury products, each selected for exceptional quality and craftsmanship.',
  };

  return generateMetadata({
    title: `${categoryNames[category as keyof typeof categoryNames]} Collection | Crypto Vault`,
    description: categoryDescriptions[category as keyof typeof categoryDescriptions],
    keywords: [
      category.toLowerCase(),
      'premium',
      'luxury',
      'crypto vault',
      'arabian',
      'heritage',
      'quality',
      'authentic',
    ],
    canonicalPath: `/categories/${category.toLowerCase()}`,
  });
};

// Article-specific metadata
export const generateArticleMetadata = (article: Article & { author?: User }) => {
  return generateMetadata({
    title: `${article.title} | Crypto Vault Blog`,
    description: article.summary,
    keywords: [
      'crypto vault',
      'blog',
      'arabian heritage',
      'luxury products',
      'premium quality',
      ...(article.tags || []),
    ],
    images: article.imageUrl ? [article.imageUrl] : [],
    canonicalPath: `/article/${article.slug}`,
    type: 'article',
  });
};
