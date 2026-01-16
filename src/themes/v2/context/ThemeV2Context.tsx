// V2 Theme Context - Global theme state for all components
import React, { createContext, useContext, ReactNode } from 'react';
import { ThemeId, DesignTokens, ThemeFeatures } from '../types';
import { useThemeV2 } from '../hooks/useThemeV2';
import { getTheme, defaultThemeId } from '../registry';

interface ThemeV2ContextValue {
  themeId: ThemeId;
  tokens: DesignTokens | undefined;
  features: ThemeFeatures | undefined;
  isLoading: boolean;
  error: Error | null;
  setTheme: (themeId: ThemeId, customTokens?: Partial<DesignTokens>) => void;
}

const ThemeV2Context = createContext<ThemeV2ContextValue | null>(null);

interface ThemeV2ProviderProps {
  children: ReactNode;
  storeId?: string;
  initialTheme?: ThemeId;
  autoApply?: boolean;
}

export function ThemeV2Provider({ 
  children, 
  storeId, 
  initialTheme,
  autoApply = true 
}: ThemeV2ProviderProps) {
  const themeState = useThemeV2({ storeId, autoApply });

  return (
    <ThemeV2Context.Provider value={themeState}>
      {children}
    </ThemeV2Context.Provider>
  );
}

export function useThemeV2Context(): ThemeV2ContextValue {
  const context = useContext(ThemeV2Context);
  if (!context) {
    // Return default values if used outside provider
    const defaultTheme = getTheme(defaultThemeId);
    return {
      themeId: defaultThemeId,
      tokens: defaultTheme?.tokens,
      features: defaultTheme?.features,
      isLoading: false,
      error: null,
      setTheme: () => {},
    };
  }
  return context;
}

// Utility hook to get specific feature flags
export function useThemeFeature<K extends keyof ThemeFeatures>(feature: K): ThemeFeatures[K] | undefined {
  const { features } = useThemeV2Context();
  return features?.[feature];
}

// Utility hook to get color tokens
export function useThemeColors() {
  const { tokens } = useThemeV2Context();
  return tokens?.colors;
}

// Utility hook to get typography tokens
export function useThemeTypography() {
  const { tokens } = useThemeV2Context();
  return tokens?.typography;
}
