'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
}

export function useAIRecommendations(
  currentProduct: Product | null,
  allProducts: Product[],
  storeSlug: string,
) {
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { recentlyViewed } = useRecentlyViewed(storeSlug);

  useEffect(() => {
    if (!currentProduct || allProducts.length === 0) return;

    const fetchRecommendations = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await api.post<{ recommendations: Product[] }>(
          `/storefront/${storeSlug}/ai/recommend`,
          {
            currentProduct: { id: currentProduct.id, name: currentProduct.name, price: currentProduct.price },
            recentlyViewed: recentlyViewed.map(p => ({ id: p.id, name: p.name, price: p.price })),
            allProducts: allProducts.map(p => ({ id: p.id, name: p.name, price: p.price })),
          },
        );

        if (data?.recommendations?.length) {
          const ids = new Set(data.recommendations.map((r: Product) => r.id));
          const full = allProducts.filter(p => ids.has(p.id));
          setRecommendations(full.length ? full : allProducts.filter(p => p.id !== currentProduct.id).slice(0, 4));
        } else {
          setRecommendations(allProducts.filter(p => p.id !== currentProduct.id).slice(0, 4));
        }
      } catch (e) {
        setError((e as Error).message);
        setRecommendations(allProducts.filter(p => p.id !== currentProduct.id).slice(0, 4));
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [currentProduct?.id, allProducts.length, storeSlug]);

  return { recommendations, loading, error };
}
