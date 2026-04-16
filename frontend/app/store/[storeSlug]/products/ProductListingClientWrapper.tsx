'use client';

import ProductListing, { type ProductListingInitialData } from '@/pages/storefront/ProductListing';

export default function ProductListingClientWrapper({
  initialData,
}: {
  initialData?: ProductListingInitialData;
}) {
  return <ProductListing initialData={initialData} />;
}
