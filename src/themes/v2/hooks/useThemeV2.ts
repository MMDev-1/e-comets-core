// React hook for V2 Theme System
import { useEffect, useState, useCallback } from 'react';
import { ThemeId, DesignTokens, ThemeFeatures, StoreThemeState } from '../types';
import { applyTheme, getCurrentTheme, removeTheme } from '../engine';
import { getTheme, getThemeTokens, getThemeFeatures, defaultThemeId, isValidTheme } from '../registry';
import { supabase } from '@/integrations/supabase/client';

interface UseThemeV2Options {
  storeId?: string;
  autoApply?: boolean;
}

interface UseThemeV2Return {
  themeId: ThemeId;
  tokens: DesignTokens | undefined;
  features: ThemeFeatures | undefined;
  isLoading: boolean;
  error: Error | null;
  setTheme: (themeId: ThemeId, customTokens?: Partial<DesignTokens>) => void;
  saveTheme: (themeState: StoreThemeState) => Promise<void>;
}

export function useThemeV2({ storeId, autoApply = true }: UseThemeV2Options = {}): UseThemeV2Return {
  const [themeId, setThemeId] = useState<ThemeId>(defaultThemeId);
  const [customTokens, setCustomTokens] = useState<Partial<DesignTokens> | undefined>();
  const [isLoading, setIsLoading] = useState(!!storeId);
  const [error, setError] = useState<Error | null>(null);

  // Fetch theme from store settings if storeId provided
  useEffect(() => {
    if (!storeId) {
      setIsLoading(false);
      return;
    }

    async function fetchStoreTheme() {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('stores')
          .select('settings')
          .eq('id', storeId)
          .single();

        if (fetchError) throw fetchError;

        const settings = data?.settings as Record<string, unknown> | null;
        const themeState = settings?.themeV2 as StoreThemeState | undefined;

        if (themeState && isValidTheme(themeState.themeId)) {
          setThemeId(themeState.themeId);
          setCustomTokens(themeState.customTokens);
        }
      } catch (err) {
        console.error('Error fetching store theme:', err);
        setError(err instanceof Error ? err : new Error('Failed to fetch theme'));
      } finally {
        setIsLoading(false);
      }
    }

    fetchStoreTheme();
  }, [storeId]);

  // Apply theme when it changes
  useEffect(() => {
    if (autoApply && !isLoading) {
      applyTheme(themeId, customTokens);
    }

    return () => {
      if (autoApply) {
        removeTheme();
      }
    };
  }, [themeId, customTokens, autoApply, isLoading]);

  // Set theme programmatically
  const setTheme = useCallback((newThemeId: ThemeId, newCustomTokens?: Partial<DesignTokens>) => {
    if (isValidTheme(newThemeId)) {
      setThemeId(newThemeId);
      setCustomTokens(newCustomTokens);
    }
  }, []);

  // Save theme to database
  const saveTheme = useCallback(async (themeState: StoreThemeState) => {
    if (!storeId) {
      throw new Error('Store ID is required to save theme');
    }

    try {
      // Fetch current settings
      const { data: currentData, error: fetchError } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', storeId)
        .single();

      if (fetchError) throw fetchError;

      const currentSettings = (currentData?.settings as Record<string, unknown>) || {};
      
      // Merge with new theme state - serialize to JSON-compatible format
      const newSettings = {
        ...currentSettings,
        themeV2: JSON.parse(JSON.stringify(themeState)),
      };

      // Update store
      const { error: updateError } = await supabase
        .from('stores')
        .update({ settings: newSettings })
        .eq('id', storeId);

      if (updateError) throw updateError;

      // Update local state
      setThemeId(themeState.themeId);
      setCustomTokens(themeState.customTokens);
    } catch (err) {
      console.error('Error saving theme:', err);
      throw err;
    }
  }, [storeId]);

  return {
    themeId,
    tokens: getThemeTokens(themeId),
    features: getThemeFeatures(themeId),
    isLoading,
    error,
    setTheme,
    saveTheme,
  };
}
