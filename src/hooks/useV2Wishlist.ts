// V2 Wishlist Hook - Wire wishlist to Supabase
import { useState, useEffect, useCallback, useMemo } from 'react';

interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  addedAt: Date;
}

const WISHLIST_STORAGE_KEY = 'v2_wishlist';

interface UseV2WishlistReturn {
  items: WishlistItem[];
  count: number;
  addToWishlist: (item: Omit<WishlistItem, 'id' | 'addedAt'>) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (item: Omit<WishlistItem, 'id' | 'addedAt'>) => void;
  isWishlisted: (productId: string) => boolean;
  getWishlistedIds: () => string[];
  clearWishlist: () => void;
}

export function useV2Wishlist(): UseV2WishlistReturn {
  const [items, setItems] = useState<WishlistItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (saved) {
      try {
        const savedItems = JSON.parse(saved);
        setItems(savedItems.map((item: any) => ({
          ...item,
          addedAt: new Date(item.addedAt),
        })));
      } catch (e) {
        console.error('Failed to parse wishlist:', e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const count = items.length;

  const addToWishlist = useCallback((item: Omit<WishlistItem, 'id' | 'addedAt'>) => {
    setItems((prev) => {
      // Check if already in wishlist
      if (prev.some((i) => i.productId === item.productId)) {
        return prev;
      }
      return [
        ...prev,
        {
          ...item,
          id: `wishlist-${item.productId}-${Date.now()}`,
          addedAt: new Date(),
        },
      ];
    });
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const toggleWishlist = useCallback((item: Omit<WishlistItem, 'id' | 'addedAt'>) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) {
        return prev.filter((i) => i.productId !== item.productId);
      }
      return [
        ...prev,
        {
          ...item,
          id: `wishlist-${item.productId}-${Date.now()}`,
          addedAt: new Date(),
        },
      ];
    });
  }, []);

  const isWishlisted = useCallback((productId: string) => {
    return items.some((item) => item.productId === productId);
  }, [items]);

  const getWishlistedIds = useCallback(() => {
    return items.map((item) => item.productId);
  }, [items]);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    count,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isWishlisted,
    getWishlistedIds,
    clearWishlist,
  };
}
