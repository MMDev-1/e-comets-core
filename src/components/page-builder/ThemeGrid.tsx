// Theme Grid Component
// Displays themes in a single-column grid layout outside the PageBuilder

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BusinessType, ThemePresetId } from '@/lib/business-types';
import { getThemesForBusinessType } from '@/lib/business-types/themes/presets';

interface ThemeGridProps {
  businessType: BusinessType;
  currentTheme: ThemePresetId;
  onSelect: (themeId: ThemePresetId) => void;
}

export function ThemeGrid({
  businessType,
  currentTheme,
  onSelect,
}: ThemeGridProps) {
  const themes = getThemesForBusinessType(businessType);

  return (
    <div className="grid grid-cols-1 gap-4">
      {themes.map((theme) => {
        const isSelected = currentTheme === theme.id;
        
        return (
          <button
            key={theme.id}
            onClick={() => onSelect(theme.id)}
            className={cn(
              'relative rounded-xl border-2 overflow-hidden transition-all text-left w-full',
              isSelected
                ? 'border-primary ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50'
            )}
          >
            {/* Theme Preview */}
            <div 
              className="aspect-[16/9] relative"
              style={{
                backgroundColor: `hsl(${theme.tokens.colors.background})`,
              }}
            >
              {/* Mini preview of theme */}
              <div className="absolute inset-0 p-4 flex flex-col">
                {/* Header preview */}
                <div 
                  className="h-8 rounded flex items-center px-3 gap-2"
                  style={{ backgroundColor: `hsl(${theme.tokens.colors.card})` }}
                >
                  <div 
                    className="w-10 h-4 rounded"
                    style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                  />
                  <div className="flex-1" />
                  <div className="flex gap-2">
                    {[1, 2, 3].map((i) => (
                      <div 
                        key={i}
                        className="w-8 h-2 rounded"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Hero preview */}
                <div 
                  className="flex-1 mt-3 rounded flex items-center justify-center"
                  style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                >
                  <div className="text-center">
                    <div 
                      className="w-32 h-5 rounded mx-auto mb-2"
                      style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                    />
                    <div 
                      className="w-20 h-3 rounded mx-auto mb-4"
                      style={{ backgroundColor: `hsl(${theme.tokens.colors.mutedForeground})` }}
                    />
                    <div 
                      className="w-16 h-6 rounded mx-auto"
                      style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                    />
                  </div>
                </div>

                {/* Products preview */}
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i}>
                      <div 
                        className="aspect-square rounded"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                      />
                      <div 
                        className="h-1.5 mt-1 rounded w-3/4"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>

            {/* Theme Info */}
            <div className="p-4 border-t" style={{ borderColor: `hsl(${theme.tokens.colors.border})` }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-lg">{theme.name}</h3>
                <div className="flex gap-1.5">
                  {/* Color swatches */}
                  <div 
                    className="w-5 h-5 rounded-full border shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                    title="Primary"
                  />
                  <div 
                    className="w-5 h-5 rounded-full border shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.tokens.colors.secondary})` }}
                    title="Secondary"
                  />
                  <div 
                    className="w-5 h-5 rounded-full border shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.tokens.colors.accent})` }}
                    title="Accent"
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {theme.description}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Typography:</span>
                <span style={{ fontFamily: theme.tokens.typography.displayFont }}>
                  {theme.tokens.typography.displayFont.split(',')[0].replace(/"/g, '')}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default ThemeGrid;
