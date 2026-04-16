'use client';

import dynamic from 'next/dynamic';

const CustomerAccount = dynamic(() => import('@/pages/storefront/CustomerAccount'), { ssr: false });

export default function AccountPage() {
  return <CustomerAccount />;
}
