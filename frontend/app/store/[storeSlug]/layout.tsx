'use client';

import { CartProvider } from '@/hooks/useCart';
import { WishlistProvider } from '@/hooks/useWishlist';

export default function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { storeSlug: string };
}) {
  const { storeSlug } = params;

  return (
    <CartProvider>
      <WishlistProvider storeSlug={storeSlug}>
        {children}
      </WishlistProvider>
    </CartProvider>
  );
}
