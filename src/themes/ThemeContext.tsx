// Theme Context Provider
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeConfig, ThemeId } from './types';
import { getThemeOrDefault } from './presets';
import { applyTheme, removeTheme } from './applyTheme';

interface ThemeContextValue {
  theme: ThemeConfig;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialThemeId?: ThemeId;
}

export function ThemeProvider({ children, initialThemeId }: ThemeProviderProps) {
  const [themeId, setThemeId] = useState<ThemeId>(initialThemeId || 'fashion');
  const [theme, setTheme] = useState<ThemeConfig>(() => getThemeOrDefault(initialThemeId));
  
  useEffect(() => {
    const newTheme = getThemeOrDefault(themeId);
    setTheme(newTheme);
    applyTheme(newTheme);
    
    return () => {
      removeTheme();
    };
  }, [themeId]);
  
  return (
    <ThemeContext.Provider value={{ theme, themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return default theme if not in provider
    const defaultTheme = getThemeOrDefault('fashion');
    return {
      theme: defaultTheme,
      themeId: 'fashion',
      setThemeId: () => {},
    };
  }
  return context;
}
