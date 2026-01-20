// SEO Head Component
// Provides meta tags for all storefront pages

import React from 'react';
import { Helmet } from 'react-helmet-async';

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
}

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
}: SEOHeadProps) {
  const fullTitle = storeName ? `${title} | ${storeName}` : title;
  const metaDescription = description?.slice(0, 160) || '';
  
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
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      {metaDescription && <meta property="og:description" content={metaDescription} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {ogImageAlt && <meta property="og:image:alt" content={ogImageAlt} />}
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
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
export const createHomepageSEO = (storeName: string, description?: string): SEOHeadProps => ({
  title: storeName,
  description: description || `Shop the latest products at ${storeName}`,
  ogType: 'website',
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: storeName,
    description: description,
  },
});

export const createCollectionSEO = (
  collectionName: string,
  storeName: string,
  description?: string,
  productCount?: number
): SEOHeadProps => ({
  title: collectionName,
  description: description || `Browse ${productCount || ''} products in ${collectionName} at ${storeName}`,
  storeName,
  ogType: 'website',
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collectionName,
    description: description,
  },
});

export const createProductSEO = (
  product: {
    name: string;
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
  canonicalUrl?: string
): SEOHeadProps => ({
  title: product.name,
  description: product.description?.slice(0, 160),
  storeName,
  ogType: 'product',
  ogImage: product.images?.[0],
  ogImageAlt: product.name,
  canonicalUrl,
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
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: 'USD',
      availability: product.inStock === false 
        ? 'https://schema.org/OutOfStock' 
        : 'https://schema.org/InStock',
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
});

export const createCartSEO = (storeName: string): SEOHeadProps => ({
  title: 'Shopping Cart',
  description: `View your shopping cart at ${storeName}`,
  storeName,
  noIndex: true,
});

export const createCheckoutSEO = (storeName: string): SEOHeadProps => ({
  title: 'Checkout',
  description: `Complete your purchase at ${storeName}`,
  storeName,
  noIndex: true,
  noFollow: true,
});

export const createAccountSEO = (storeName: string): SEOHeadProps => ({
  title: 'My Account',
  description: `Manage your account at ${storeName}`,
  storeName,
  noIndex: true,
});

export default SEOHead;
