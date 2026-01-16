// V2 Categories Hook - Wire categories to Supabase
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Category } from '@/components/storefront/v2/V2CategoryGrid';

interface UseV2CategoriesOptions {
  storeId: string;
  parentId?: string | null;
  includeChildren?: boolean;
}

interface UseV2CategoriesReturn {
  categories: Category[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useV2Categories({
  storeId,
  parentId,
  includeChildren = false,
}: UseV2CategoriesOptions): UseV2CategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCategories = useCallback(async () => {
    if (!storeId) return;

    try {
      setIsLoading(true);
      setError(null);

      let query = supabase
        .from('categories')
        .select('*')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (parentId !== undefined) {
        if (parentId === null) {
          query = query.is('parent_id', null);
        } else {
          query = query.eq('parent_id', parentId);
        }
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      // Transform to V2 Category format
      const transformedCategories: Category[] = (data || []).map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        image: cat.image_url || '/placeholder.svg',
        description: cat.description || undefined,
        productCount: undefined, // Would need a count query
      }));

      setCategories(transformedCategories);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch categories'));
    } finally {
      setIsLoading(false);
    }
  }, [storeId, parentId]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    isLoading,
    error,
    refetch: fetchCategories,
  };
}

// Fetch category hierarchy
export function useV2CategoryTree(storeId: string) {
  const [tree, setTree] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!storeId) return;

    async function fetchTree() {
      try {
        setIsLoading(true);
        const { data, error: fetchError } = await supabase
          .from('categories')
          .select('*')
          .eq('store_id', storeId)
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (fetchError) throw fetchError;

        // Build tree structure
        const categoryMap = new Map<string, Category & { children: Category[] }>();
        const rootCategories: (Category & { children: Category[] })[] = [];

        // First pass - create all nodes
        (data || []).forEach((cat) => {
          categoryMap.set(cat.id, {
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            image: cat.image_url || '/placeholder.svg',
            description: cat.description || undefined,
            children: [],
          });
        });

        // Second pass - build hierarchy
        (data || []).forEach((cat) => {
          const node = categoryMap.get(cat.id)!;
          if (cat.parent_id && categoryMap.has(cat.parent_id)) {
            categoryMap.get(cat.parent_id)!.children.push(node);
          } else {
            rootCategories.push(node);
          }
        });

        setTree(rootCategories);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch categories'));
      } finally {
        setIsLoading(false);
      }
    }

    fetchTree();
  }, [storeId]);

  return { tree, isLoading, error };
}
