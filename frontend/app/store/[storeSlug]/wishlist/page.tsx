'use client';

import dynamic from 'next/dynamic';

const Wishlist = dynamic(() => import('@/pages/storefront/Wishlist'), { ssr: false });

export default function WishlistPage() {
  return <Wishlist />;
}
