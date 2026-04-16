'use client';

import dynamic from 'next/dynamic';

const CustomPage = dynamic(() => import('@/pages/storefront/CustomPage'), { ssr: false });

export default function StorefrontCustomPage() {
  return <CustomPage />;
}
