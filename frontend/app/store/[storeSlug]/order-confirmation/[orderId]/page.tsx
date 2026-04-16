'use client';

import dynamic from 'next/dynamic';

const OrderConfirmation = dynamic(() => import('@/pages/storefront/OrderConfirmation'), { ssr: false });

export default function OrderConfirmationPage() {
  return <OrderConfirmation />;
}
