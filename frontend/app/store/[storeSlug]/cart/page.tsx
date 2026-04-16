'use client';

import dynamic from 'next/dynamic';

const Cart = dynamic(() => import('@/pages/storefront/Cart'), { ssr: false });

export default function CartPage() {
  return <Cart />;
}
