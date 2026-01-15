import { useState, useEffect, useCallback } from 'react';

interface RecentlyViewedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  storeSlug: string;
  viewedAt: number;
}

const STORAGE_KEY = 'recently_viewed_products';
const MAX_ITEMS = 8;

export function useRecentlyViewed(storeSlug?: string) {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedProduct[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as RecentlyViewedProduct[];
        const filtered = storeSlug 
          ? parsed.filter(p => p.storeSlug === storeSlug)
          : parsed;
        setRecentlyViewed(filtered);
      } catch {
        setRecentlyViewed([]);
      }
    }
  }, [storeSlug]);

  const addToRecentlyViewed = useCallback((product: Omit<RecentlyViewedProduct, 'viewedAt'>) => {
    const stored = localStorage.getItem(STORAGE_KEY);
    let items: RecentlyViewedProduct[] = [];
    
    if (stored) {
      try {
        items = JSON.parse(stored);
      } catch {
        items = [];
      }
    }

    // Remove if already exists
    items = items.filter(p => p.id !== product.id);
    
    // Add to front with timestamp
    items.unshift({ ...product, viewedAt: Date.now() });
    
    // Keep only MAX_ITEMS
    items = items.slice(0, MAX_ITEMS);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    
    // Update state for current store
    const filtered = product.storeSlug 
      ? items.filter(p => p.storeSlug === product.storeSlug)
      : items;
    setRecentlyViewed(filtered);
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setRecentlyViewed([]);
  }, []);

  return { recentlyViewed, addToRecentlyViewed, clearRecentlyViewed };
}
