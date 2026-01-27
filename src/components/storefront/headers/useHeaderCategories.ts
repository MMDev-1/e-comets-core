// Hook to load hierarchical categories for headers
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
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
      const { data } = await supabase
        .from('categories')
        .select('id, name, slug, image_url, parent_id, show_in_mega_menu')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('sort_order');

      if (data && data.length > 0) {
        setHasRealCategories(true);
        
        // Build 2-level hierarchy
        const parentCategories = data.filter(c => !c.parent_id && c.show_in_mega_menu !== false);
        const childrenMap = new Map<string, CategoryWithChildren[]>();
        
        // First pass: collect children
        data.forEach(c => {
          if (c.parent_id) {
            const children = childrenMap.get(c.parent_id) || [];
            children.push({
              id: c.id,
              name: c.name,
              slug: c.slug,
              image: c.image_url || undefined,
              children: [],
            });
            childrenMap.set(c.parent_id, children);
          }
        });

        // Second pass: check if children have their own children (3rd level)
        data.forEach(c => {
          if (c.parent_id) {
            const parentChildren = childrenMap.get(c.parent_id);
            if (parentChildren) {
              const child = parentChildren.find(ch => ch.id === c.id);
              if (child) {
                const grandchildren = childrenMap.get(c.id);
                if (grandchildren) {
                  child.children = grandchildren;
                }
              }
            }
          }
        });

        const hierarchical: CategoryWithChildren[] = parentCategories.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          image: p.image_url || undefined,
          children: childrenMap.get(p.id) || [],
        }));

        setCategories(hierarchical);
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
