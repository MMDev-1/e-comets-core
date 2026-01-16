// V2 Product Data Hook - Wire products to Supabase
import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { V2ProductCardProps } from '@/components/storefront/v2/V2ProductCard';

interface ProductFilters {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  search?: string;
  tags?: string[];
  sortBy?: 'name' | 'price_asc' | 'price_desc' | 'created_at' | 'rating';
}

interface UseV2ProductsOptions {
  storeId: string;
  filters?: ProductFilters;
  limit?: number;
  page?: number;
}

interface UseV2ProductsReturn {
  products: V2ProductCardProps[];
  isLoading: boolean;
  error: Error | null;
  totalCount: number;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

export function useV2Products({
  storeId,
  filters = {},
  limit = 12,
  page = 1,
}: UseV2ProductsOptions): UseV2ProductsReturn {
  const [products, setProducts] = useState<V2ProductCardProps[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(page);

  const fetchProducts = useCallback(async (pageNum: number, append = false) => {
    if (!storeId) return;

    try {
      setIsLoading(true);
      setError(null);

      let query = supabase
        .from('products')
        .select('*, product_variants(*)', { count: 'exact' })
        .eq('store_id', storeId)
        .eq('is_active', true);

      // Apply filters
      if (filters.categoryId) {
        query = query.eq('category_id', filters.categoryId);
      }
      if (filters.minPrice !== undefined) {
        query = query.gte('price', filters.minPrice);
      }
      if (filters.maxPrice !== undefined) {
        query = query.lte('price', filters.maxPrice);
      }
      if (filters.inStock) {
        query = query.gt('quantity', 0);
      }
      if (filters.featured) {
        query = query.eq('is_featured', true);
      }
      if (filters.search) {
        query = query.ilike('name', `%${filters.search}%`);
      }
      if (filters.tags?.length) {
        query = query.overlaps('tags', filters.tags);
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'name':
          query = query.order('name', { ascending: true });
          break;
        case 'price_asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price_desc':
          query = query.order('price', { ascending: false });
          break;
        case 'created_at':
          query = query.order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (pageNum - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);

      const { data, error: fetchError, count } = await query;

      if (fetchError) throw fetchError;

      // Transform to V2ProductCardProps format
      const transformedProducts: V2ProductCardProps[] = (data || []).map((product) => {
        const images = Array.isArray(product.images) 
          ? (product.images as string[])
          : typeof product.images === 'string' 
            ? [product.images]
            : ['/placeholder.svg'];

        const variants = (product.product_variants || []).map((v: any) => ({
          id: v.id,
          name: v.name,
          color: v.options?.color,
        }));

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compare_at_price || undefined,
          images,
          rating: undefined, // Could be calculated from reviews
          reviewCount: undefined,
          badges: product.is_featured ? [{ text: 'Featured', variant: 'new' as const }] : [],
          variants,
          inStock: (product.quantity ?? 0) > 0 || product.allow_backorder,
        };
      });

      if (append) {
        setProducts((prev) => [...prev, ...transformedProducts]);
      } else {
        setProducts(transformedProducts);
      }

      setTotalCount(count || 0);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch products'));
    } finally {
      setIsLoading(false);
    }
  }, [storeId, filters, limit]);

  useEffect(() => {
    setCurrentPage(1);
    fetchProducts(1);
  }, [storeId, JSON.stringify(filters), limit]);

  const loadMore = useCallback(() => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchProducts(nextPage, true);
  }, [currentPage, fetchProducts]);

  const refetch = useCallback(() => {
    setCurrentPage(1);
    fetchProducts(1);
  }, [fetchProducts]);

  const hasMore = products.length < totalCount;

  return {
    products,
    isLoading,
    error,
    totalCount,
    hasMore,
    loadMore,
    refetch,
  };
}

// Fetch single product details
export function useV2ProductDetail(productSlug: string, storeId: string) {
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!productSlug || !storeId) return;

    async function fetchProduct() {
      try {
        setIsLoading(true);
        const { data, error: fetchError } = await supabase
          .from('products')
          .select(`
            *,
            product_variants(*),
            categories(id, name, slug),
            related_products(
              related_product:products(id, name, slug, price, compare_at_price, images)
            )
          `)
          .eq('slug', productSlug)
          .eq('store_id', storeId)
          .single();

        if (fetchError) throw fetchError;
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch product'));
      } finally {
        setIsLoading(false);
      }
    }

    fetchProduct();
  }, [productSlug, storeId]);

  return { product, isLoading, error };
}

// Fetch featured products
export function useV2FeaturedProducts(storeId: string, limit = 8) {
  return useV2Products({
    storeId,
    filters: { featured: true },
    limit,
  });
}

// Fetch new arrivals
export function useV2NewArrivals(storeId: string, limit = 8) {
  return useV2Products({
    storeId,
    filters: { sortBy: 'created_at' },
    limit,
  });
}
