'use client';

import dynamic from 'next/dynamic';

const Checkout = dynamic(() => import('@/pages/storefront/Checkout'), { ssr: false });

export default function CheckoutPage() {
  return <Checkout />;
}
