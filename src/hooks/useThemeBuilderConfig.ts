import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  ThemeBuilderConfig, 
  BusinessTheme,
  createDefaultThemeBuilderConfig,
  applyThemeStyles 
} from '@/lib/themeBuilder';

interface UseThemeBuilderConfigOptions {
  storeId?: string;
  applyStyles?: boolean;
  containerId?: string; // Optional container ID for scoped styles
}

export function useThemeBuilderConfig({ 
  storeId, 
  applyStyles = false, // Default to false to prevent admin dashboard pollution
  containerId = 'storefront-root'
}: UseThemeBuilderConfigOptions = {}) {
  const [config, setConfig] = useState<ThemeBuilderConfig | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch config from store settings
  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    async function fetchConfig() {
      try {
        const { data, error } = await supabase
          .from('stores')
          .select('settings')
          .eq('id', storeId)
          .single();

        if (error) throw error;

        const themeBuilderConfig = (data?.settings as any)?.themeBuilderConfig;
        if (themeBuilderConfig) {
          setConfig(themeBuilderConfig);
          if (applyStyles) {
            applyThemeStyles(themeBuilderConfig, containerId);
          }
        } else {
          // Use default config
          const defaultConfig = createDefaultThemeBuilderConfig('clothing-accessories');
          setConfig(defaultConfig);
          if (applyStyles) {
            applyThemeStyles(defaultConfig, containerId);
          }
        }
      } catch (error) {
        console.error('Error fetching theme builder config:', error);
        // Use default on error
        const defaultConfig = createDefaultThemeBuilderConfig('clothing-accessories');
        setConfig(defaultConfig);
      } finally {
        setLoading(false);
      }
    }

    fetchConfig();
  }, [storeId, applyStyles, containerId]);

  // Apply styles when config changes (only if applyStyles is true)
  useEffect(() => {
    if (config && applyStyles) {
      applyThemeStyles(config, containerId);
    }
  }, [config, applyStyles, containerId]);

  return { config, loading, setConfig };
}
// Convert ThemeBuilderConfig to legacy MerchantThemeConfig for compatibility
export function convertToMerchantThemeConfig(config: ThemeBuilderConfig) {
  return {
    themeId: 'blakely' as const,
    colors: {
      primary: `hsl(${config.branding.colors.primary})`,
      secondary: `hsl(${config.branding.colors.secondary})`,
      accent: `hsl(${config.branding.colors.accent})`,
      background: `hsl(${config.branding.colors.background})`,
      foreground: `hsl(${config.branding.colors.foreground})`,
      muted: `hsl(${config.branding.colors.muted})`,
      card: `hsl(${config.branding.colors.card})`,
      border: `hsl(${config.branding.colors.border})`,
    },
    fonts: {
      heading: config.branding.typography.displayFont,
      body: config.branding.typography.bodyFont,
    },
    layout: {
      headerStyle: config.branding.layout.headerStyle,
      productGridColumns: config.branding.layout.gridColumns,
      borderRadius: config.branding.layout.borderRadius,
    },
  };
}
