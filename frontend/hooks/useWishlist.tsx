'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface WishlistItem {
  id: string;
  product_id: string;
  store_id: string;
  created_at: string;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string, storeId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string, storeId: string) => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({
  children,
  storeSlug,
}: {
  children: ReactNode;
  storeSlug?: string;
}) {
  const { toast } = useToast();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Wishlist is stored in localStorage for guests — persisted per store slug
  useEffect(() => {
    if (!storeSlug) return;
    try {
      const stored = localStorage.getItem(`wishlist_${storeSlug}`);
      if (stored) setWishlistItems(JSON.parse(stored));
    } catch { /* ignore */ }
  }, [storeSlug]);

  const persist = (items: WishlistItem[]) => {
    if (storeSlug) {
      try { localStorage.setItem(`wishlist_${storeSlug}`, JSON.stringify(items)); } catch { /* ignore */ }
    }
  };

  const isInWishlist = (productId: string) =>
    wishlistItems.some(item => item.product_id === productId);

  const addToWishlist = async (productId: string, storeId: string) => {
    setLoading(true);
    const newItem: WishlistItem = {
      id: `local-${Date.now()}`,
      product_id: productId,
      store_id: storeId,
      created_at: new Date().toISOString(),
    };
    const updated = [...wishlistItems, newItem];
    setWishlistItems(updated);
    persist(updated);
    toast({ title: 'Added to wishlist', description: 'Product saved to your wishlist.' });
    setLoading(false);
  };

  const removeFromWishlist = async (productId: string) => {
    setLoading(true);
    const updated = wishlistItems.filter(item => item.product_id !== productId);
    setWishlistItems(updated);
    persist(updated);
    toast({ title: 'Removed from wishlist', description: 'Product removed from your wishlist.' });
    setLoading(false);
  };

  const toggleWishlist = async (productId: string, storeId: string) => {
    if (isInWishlist(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId, storeId);
    }
  };

  return (
    <WishlistContext.Provider
      value={{ wishlistItems, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}
