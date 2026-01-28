// SEO Head Component
// Provides meta tags for all storefront pages
// Includes canonical URL logic for marketing pages vs tenant stores

import React from 'react';
import { Helmet } from 'react-helmet-async';

// Base domain for the main SaaS platform
const MAIN_DOMAIN = 'https://www.e-comets.com';

export interface SEOHeadProps {
  title: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
  noFollow?: boolean;
  structuredData?: object;
  storeName?: string;
  price?: number;
  currency?: string;
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder';
  rating?: number;
  reviewCount?: number;
  // Tenant store context - if provided, canonical points to store's own URL
  storeSlug?: string;
  customDomain?: string; // e.g., "client1.e-comets.com" or "mystore.com"
}

/**
 * Generate canonical URL based on page type:
 * - Marketing pages: canonical to main domain (e-comets.com)
 * - Tenant stores: canonical to store's own subdomain/custom domain
 */
export function generateCanonicalUrl(options: {
  path?: string;
  storeSlug?: string;
  customDomain?: string;
  explicitCanonical?: string;
}): string {
  const { path = '/', storeSlug, customDomain, explicitCanonical } = options;
  
  // If explicit canonical is provided, use it
  if (explicitCanonical) {
    return explicitCanonical;
  }
  
  // Tenant store: use custom domain or subdomain
  if (storeSlug) {
    if (customDomain) {
      // Custom domain: https://mystore.com/path
      return `https://${customDomain}${path}`;
    }
    // Subdomain pattern: https://storeslug.e-comets.com/path
    // Or path-based: https://www.e-comets.com/store/storeslug/path
    return `${MAIN_DOMAIN}/store/${storeSlug}${path === '/' ? '' : path}`;
  }
  
  // Marketing page: canonical to main domain
  return `${MAIN_DOMAIN}${path}`;
}

/**
 * Helper for common marketing page canonicals
 */
export const MARKETING_CANONICALS = {
  home: `${MAIN_DOMAIN}/`,
  features: `${MAIN_DOMAIN}/features`,
  pricing: `${MAIN_DOMAIN}/pricing`,
  contact: `${MAIN_DOMAIN}/contact`,
  auth: `${MAIN_DOMAIN}/auth`,
} as const;

export function SEOHead({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = 'website',
  ogImage,
  ogImageAlt,
  twitterCard = 'summary_large_image',
  noIndex = false,
  noFollow = false,
  structuredData,
  storeName,
  price,
  currency = 'USD',
  availability,
  rating,
  reviewCount,
  storeSlug,
  customDomain,
}: SEOHeadProps) {
  const fullTitle = storeName ? `${title} | ${storeName}` : title;
  const metaDescription = description?.slice(0, 160) || '';
  
  // Generate canonical URL using the helper
  const resolvedCanonical = canonicalUrl || (storeSlug 
    ? generateCanonicalUrl({ storeSlug, customDomain })
    : undefined
  );
  
  // Build robots meta
  const robotsContent = [
    noIndex ? 'noindex' : 'index',
    noFollow ? 'nofollow' : 'follow',
  ].join(', ');

  // Build product structured data if price is provided
  const productStructuredData = price ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: title,
    description: metaDescription,
    image: ogImage,
    offers: {
      '@type': 'Offer',
      price: price.toFixed(2),
      priceCurrency: currency,
      availability: availability ? `https://schema.org/${availability}` : undefined,
    },
    ...(rating && reviewCount ? {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: rating,
        reviewCount: reviewCount,
      },
    } : {}),
  } : null;

  const finalStructuredData = structuredData || productStructuredData;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      {metaDescription && <meta name="description" content={metaDescription} />}
      {keywords && keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(', ')} />
      )}
      <meta name="robots" content={robotsContent} />
      
      {/* Canonical URL */}
      {resolvedCanonical && <link rel="canonical" href={resolvedCanonical} />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      {metaDescription && <meta property="og:description" content={metaDescription} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {ogImageAlt && <meta property="og:image:alt" content={ogImageAlt} />}
      {resolvedCanonical && <meta property="og:url" content={resolvedCanonical} />}
      {storeName && <meta property="og:site_name" content={storeName} />}
      
      {/* Twitter */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={fullTitle} />
      {metaDescription && <meta name="twitter:description" content={metaDescription} />}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      {ogImageAlt && <meta name="twitter:image:alt" content={ogImageAlt} />}
      
      {/* Product-specific meta (for e-commerce) */}
      {price && (
        <>
          <meta property="product:price:amount" content={price.toFixed(2)} />
          <meta property="product:price:currency" content={currency} />
        </>
      )}
      
      {/* Structured Data / JSON-LD */}
      {finalStructuredData && (
        <script type="application/ld+json">
          {JSON.stringify(finalStructuredData)}
        </script>
      )}
    </Helmet>
  );
}

// Preset SEO configs for common pages
// Note: For tenant stores, always pass storeSlug to ensure canonical points to store's own URL

/**
 * Homepage SEO for tenant stores
 * Canonical will point to the store's own URL (not main domain)
 */
export const createHomepageSEO = (
  storeName: string, 
  description?: string,
  storeSlug?: string,
  customDomain?: string
): SEOHeadProps => ({
  title: storeName,
  description: description || `Shop the latest products at ${storeName}`,
  ogType: 'website',
  storeSlug,
  customDomain,
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: storeName,
    description: description,
    url: storeSlug ? generateCanonicalUrl({ storeSlug, customDomain }) : undefined,
  },
});

/**
 * Collection/Category page SEO for tenant stores
 */
export const createCollectionSEO = (
  collectionName: string,
  storeName: string,
  description?: string,
  productCount?: number,
  storeSlug?: string,
  categorySlug?: string,
  customDomain?: string
): SEOHeadProps => ({
  title: collectionName,
  description: description || `Browse ${productCount || ''} products in ${collectionName} at ${storeName}`,
  storeName,
  ogType: 'website',
  storeSlug,
  customDomain,
  canonicalUrl: storeSlug && categorySlug 
    ? generateCanonicalUrl({ storeSlug, customDomain, path: `/category/${categorySlug}` })
    : undefined,
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collectionName,
    description: description,
  },
});

/**
 * Product page SEO for tenant stores
 * Each product's canonical points to its own store URL
 */
export const createProductSEO = (
  product: {
    name: string;
    slug?: string;
    description?: string;
    price: number;
    compareAtPrice?: number;
    images?: string[];
    rating?: number;
    reviewCount?: number;
    sku?: string;
    inStock?: boolean;
  },
  storeName: string,
  storeSlug?: string,
  customDomain?: string
): SEOHeadProps => {
  const canonicalUrl = storeSlug && product.slug
    ? generateCanonicalUrl({ storeSlug, customDomain, path: `/product/${product.slug}` })
    : undefined;

  return {
    title: product.name,
    description: product.description?.slice(0, 160),
    storeName,
    ogType: 'product',
    ogImage: product.images?.[0],
    ogImageAlt: product.name,
    canonicalUrl,
    storeSlug,
    customDomain,
    price: product.price,
    availability: product.inStock === false ? 'OutOfStock' : 'InStock',
    rating: product.rating,
    reviewCount: product.reviewCount,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: product.images,
      sku: product.sku,
      url: canonicalUrl,
      offers: {
        '@type': 'Offer',
        price: product.price.toFixed(2),
        priceCurrency: 'USD',
        availability: product.inStock === false 
          ? 'https://schema.org/OutOfStock' 
          : 'https://schema.org/InStock',
        url: canonicalUrl,
        ...(product.compareAtPrice && product.compareAtPrice > product.price ? {
          priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        } : {}),
      },
      ...(product.rating && product.reviewCount ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
      } : {}),
    },
  };
};

/**
 * Cart page SEO - noindex to prevent duplicate content
 */
export const createCartSEO = (storeName: string, storeSlug?: string): SEOHeadProps => ({
  title: 'Shopping Cart',
  description: `View your shopping cart at ${storeName}`,
  storeName,
  storeSlug,
  noIndex: true,
});

/**
 * Checkout page SEO - noindex, nofollow for privacy
 */
export const createCheckoutSEO = (storeName: string, storeSlug?: string): SEOHeadProps => ({
  title: 'Checkout',
  description: `Complete your purchase at ${storeName}`,
  storeName,
  storeSlug,
  noIndex: true,
  noFollow: true,
});

/**
 * Account page SEO - noindex for user privacy
 */
export const createAccountSEO = (storeName: string, storeSlug?: string): SEOHeadProps => ({
  title: 'My Account',
  description: `Manage your account at ${storeName}`,
  storeName,
  storeSlug,
  noIndex: true,
});

export default SEOHead;
