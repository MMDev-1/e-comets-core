'use client';

import dynamic from 'next/dynamic';

const ProductListing = dynamic(() => import('@/pages/storefront/ProductListing'), { ssr: false });

export default function CategoryPage() {
  return <ProductListing />;
}
