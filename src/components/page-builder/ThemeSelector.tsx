// Theme Selector Modal
// Step 2 of the guided flow - select theme preset

import React from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { BusinessType, ThemePresetId, getBusinessType } from '@/lib/business-types';
import { getThemesForBusinessType, getThemePreset } from '@/lib/business-types/themes/presets';
import { DynamicIcon } from './DynamicIcon';

interface ThemeSelectorProps {
  businessType: BusinessType;
  currentTheme: ThemePresetId;
  onSelect: (themeId: ThemePresetId) => void;
  onClose: () => void;
}

export function ThemeSelector({
  businessType,
  currentTheme,
  onSelect,
  onClose,
}: ThemeSelectorProps) {
  const themes = getThemesForBusinessType(businessType);
  const businessConfig = getBusinessType(businessType);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Choose Your Theme</DialogTitle>
          <DialogDescription>
            Select a theme designed specifically for {businessConfig?.name}. Each theme is inspired by successful brands in your industry.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          {themes.map((theme) => {
            const isSelected = currentTheme === theme.id;
            
            return (
              <button
                key={theme.id}
                onClick={() => onSelect(theme.id)}
                className={cn(
                  'relative rounded-xl border-2 overflow-hidden transition-all text-left',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/50'
                )}
              >
                {/* Theme Preview */}
                <div 
                  className="aspect-video relative"
                  style={{
                    backgroundColor: `hsl(${theme.tokens.colors.background})`,
                  }}
                >
                  {/* Mini preview of theme */}
                  <div className="absolute inset-0 p-4 flex flex-col">
                    {/* Header preview */}
                    <div 
                      className="h-6 rounded flex items-center px-2 gap-2"
                      style={{ backgroundColor: `hsl(${theme.tokens.colors.card})` }}
                    >
                      <div 
                        className="w-8 h-3 rounded"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                      />
                      <div className="flex-1" />
                      <div className="flex gap-1">
                        {[1, 2, 3].map((i) => (
                          <div 
                            key={i}
                            className="w-6 h-2 rounded"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Hero preview */}
                    <div 
                      className="flex-1 mt-2 rounded flex items-center justify-center"
                      style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                    >
                      <div className="text-center">
                        <div 
                          className="w-24 h-4 rounded mx-auto mb-2"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                        />
                        <div 
                          className="w-16 h-2 rounded mx-auto mb-3"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.mutedForeground})` }}
                        />
                        <div 
                          className="w-12 h-4 rounded mx-auto"
                          style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                        />
                      </div>
                    </div>

                    {/* Products preview */}
                    <div className="mt-2 grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i}>
                          <div 
                            className="aspect-square rounded"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
                          />
                          <div 
                            className="h-1 mt-1 rounded w-3/4"
                            style={{ backgroundColor: `hsl(${theme.tokens.colors.foreground})` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selected indicator */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </div>

                {/* Theme Info */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{theme.name}</h3>
                    <div className="flex gap-1">
                      {/* Color swatches */}
                      <div 
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.secondary})` }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: `hsl(${theme.tokens.colors.accent})` }}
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

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onClose}>
            Apply Theme
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ThemeSelector;
