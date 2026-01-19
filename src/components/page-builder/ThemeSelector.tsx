// Theme Selector Component
// Standalone theme selection screen (outside PageBuilder dialog)

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BusinessType, ThemePresetId, getBusinessType } from '@/lib/business-types';
import { ThemeGrid } from './ThemeGrid';

interface ThemeSelectorProps {
  businessType: BusinessType;
  currentTheme: ThemePresetId;
  onSelect: (themeId: ThemePresetId) => void;
  onBack: () => void;
}

export function ThemeSelector({
  businessType,
  currentTheme,
  onSelect,
  onBack,
}: ThemeSelectorProps) {
  const businessConfig = getBusinessType(businessType);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b p-4 shrink-0">
        <div className="flex items-center gap-3 mb-2">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-semibold">Choose Your Theme</h2>
            <p className="text-sm text-muted-foreground">
              Select a theme designed for {businessConfig?.name}
            </p>
          </div>
        </div>
      </div>

      {/* Theme Grid */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          <ThemeGrid
            businessType={businessType}
            currentTheme={currentTheme}
            onSelect={onSelect}
          />
        </div>
      </ScrollArea>
    </div>
  );
}

export default ThemeSelector;
