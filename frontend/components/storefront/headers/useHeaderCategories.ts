// Hook to load hierarchical categories for headers
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { CategoryWithChildren } from './types';
import { getDemoContent } from '@/lib/demoContent';
import { ThemeId } from '@/themes/types';

export function useHeaderCategories(storeId: string | undefined, themeId: ThemeId) {
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);
  const [hasRealCategories, setHasRealCategories] = useState(false);
  const [loading, setLoading] = useState(true);
  const demoContent = getDemoContent(themeId);

  useEffect(() => {
    if (storeId) {
      loadCategories();
    } else {
      setLoading(false);
    }
  }, [storeId]);

  async function loadCategories() {
    try {
      const data = await api.get<CategoryWithChildren[]>(`/storefront/${storeId}/categories/hierarchy`);
      if (data && data.length > 0) {
        setHasRealCategories(true);
        setCategories(data);
      } else {
        setHasRealCategories(false);
        setCategories([]);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      setHasRealCategories(false);
    } finally {
      setLoading(false);
    }
  }

  // ONLY return demo categories if store has ZERO real categories
  // If store has even 1 category, never show demo data
  const displayCategories = hasRealCategories 
    ? categories 
    : demoContent.categories.slice(0, 6).map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image,
        children: [],
      }));

  return { 
    categories: displayCategories, 
    rawCategories: categories, 
    hasRealCategories,
    loading 
  };
}
