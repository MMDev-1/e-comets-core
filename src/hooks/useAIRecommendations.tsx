import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useRecentlyViewed } from './useRecentlyViewed';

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
  storeSlug: string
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
        const { data, error: fnError } = await supabase.functions.invoke('ai-recommendations', {
          body: {
            currentProduct: {
              id: currentProduct.id,
              name: currentProduct.name,
              price: currentProduct.price
            },
            recentlyViewed: recentlyViewed.map(p => ({
              id: p.id,
              name: p.name,
              price: p.price
            })),
            allProducts: allProducts.map(p => ({
              id: p.id,
              name: p.name,
              price: p.price,
              category_id: (p as any).category_id
            }))
          }
        });

        if (fnError) {
          console.error('AI recommendations error:', fnError);
          setError(fnError.message);
          // Fallback to random products
          const fallback = allProducts
            .filter(p => p.id !== currentProduct.id)
            .slice(0, 4);
          setRecommendations(fallback);
          return;
        }

        const recommendedIds = data?.recommendations || [];
        
        // Map IDs to full product objects
        const recommendedProducts = recommendedIds
          .map((id: string) => allProducts.find(p => p.id === id))
          .filter(Boolean) as Product[];

        // If AI didn't return enough, fill with random products
        if (recommendedProducts.length < 4) {
          const remaining = allProducts
            .filter(p => p.id !== currentProduct.id && !recommendedIds.includes(p.id))
            .slice(0, 4 - recommendedProducts.length);
          recommendedProducts.push(...remaining);
        }

        setRecommendations(recommendedProducts);
      } catch (err) {
        console.error('Failed to fetch AI recommendations:', err);
        setError('Failed to load recommendations');
        // Fallback
        const fallback = allProducts
          .filter(p => p.id !== currentProduct.id)
          .slice(0, 4);
        setRecommendations(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [currentProduct?.id, allProducts.length, storeSlug]);

  return { recommendations, loading, error };
}
