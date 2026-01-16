// V2 Page Builder Configuration Hook
// Manages the V2 section-based page builder config for storefronts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { V2SectionConfig, createV2Section, V2SectionType } from '@/components/storefront/v2/registry';

export type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';

export interface V2PageBuilderConfig {
  homepage: V2SectionConfig[];
  collection: V2SectionConfig[];
  product: V2SectionConfig[];
  cart: V2SectionConfig[];
  checkout: V2SectionConfig[];
}

// Default page configurations
const defaultPageSections: Record<PageType, V2SectionType[]> = {
  homepage: ['v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-trust-badges', 'v2-featured-collection', 'v2-category-grid', 'v2-newsletter', 'v2-footer'],
  collection: ['v2-header', 'v2-breadcrumbs', 'v2-product-grid', 'v2-footer'],
  product: ['v2-header', 'v2-breadcrumbs', 'v2-product-carousel', 'v2-footer'],
  cart: ['v2-header', 'v2-trust-badges', 'v2-footer'],
  checkout: ['v2-header'],
};

export function createDefaultV2PageBuilderConfig(): V2PageBuilderConfig {
  const config: V2PageBuilderConfig = {} as V2PageBuilderConfig;
  (Object.keys(defaultPageSections) as PageType[]).forEach((pageType) => {
    config[pageType] = defaultPageSections[pageType].map((sectionType) => 
      createV2Section(sectionType)
    );
  });
  return config;
}

interface UseV2PageBuilderConfigOptions {
  storeId?: string;
}

export function useV2PageBuilderConfig({ storeId }: UseV2PageBuilderConfigOptions = {}) {
  const [config, setConfig] = useState<V2PageBuilderConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch config from store settings
  useEffect(() => {
    if (!storeId) {
      setConfig(createDefaultV2PageBuilderConfig());
      setLoading(false);
      return;
    }

    async function fetchConfig() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('stores')
          .select('settings')
          .eq('id', storeId)
          .single();

        if (error) throw error;

        const v2Config = (data?.settings as Record<string, unknown>)?.v2PageBuilderConfig as V2PageBuilderConfig | undefined;
        
        if (v2Config) {
          setConfig(v2Config);
        } else {
          // Use default config if none saved
          setConfig(createDefaultV2PageBuilderConfig());
        }
      } catch (err) {
        console.error('Error fetching V2 page builder config:', err);
        setError(err as Error);
        setConfig(createDefaultV2PageBuilderConfig());
      } finally {
        setLoading(false);
      }
    }

    fetchConfig();
  }, [storeId]);

  // Save config to store settings
  const saveConfig = useCallback(async (newConfig: V2PageBuilderConfig) => {
    if (!storeId) return;

    try {
      // First get current settings
      const { data: currentData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', storeId)
        .single();

      const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
      const newSettings = { ...existingSettings, v2PageBuilderConfig: newConfig };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', storeId);

      if (error) throw error;
      setConfig(newConfig);
    } catch (err) {
      console.error('Error saving V2 page builder config:', err);
      throw err;
    }
  }, [storeId]);

  // Get sections for a specific page
  const getPageSections = useCallback((pageType: PageType): V2SectionConfig[] => {
    if (!config) return [];
    return config[pageType] || [];
  }, [config]);

  // Get enabled sections only
  const getEnabledSections = useCallback((pageType: PageType): V2SectionConfig[] => {
    return getPageSections(pageType).filter(s => s.enabled);
  }, [getPageSections]);

  return {
    config,
    loading,
    error,
    setConfig,
    saveConfig,
    getPageSections,
    getEnabledSections,
  };
}

export default useV2PageBuilderConfig;
