'use client';

import Storefront, { type StorefrontInitialData } from '@/pages/storefront/Storefront';

export default function StorefrontClientWrapper({
  initialData,
}: {
  initialData?: StorefrontInitialData;
}) {
  return <Storefront initialData={initialData} />;
}
