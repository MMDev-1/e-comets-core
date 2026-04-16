'use client';

import ProductDetail, { type ProductDetailInitialData } from '@/pages/storefront/ProductDetail';

export default function ProductDetailClientWrapper({
  initialData,
}: {
  initialData?: ProductDetailInitialData;
}) {
  return <ProductDetail initialData={initialData} />;
}
