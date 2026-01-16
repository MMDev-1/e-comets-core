import { useState } from 'react';
import { Check, Eye, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BusinessTheme, businessThemes, ThemeDefinition } from '@/lib/themeBuilder';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemePreviewDialog } from './ThemePreviewDialog';

interface ThemeSelectorProps {
  selectedTheme: BusinessTheme;
  onSelectTheme: (theme: BusinessTheme) => void;
}

function ThemeCard({ 
  theme, 
  isSelected, 
  onSelect 
}: { 
  theme: ThemeDefinition; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        'relative rounded-lg border-2 transition-all text-left w-full group overflow-hidden',
        isSelected 
          ? 'border-primary ring-2 ring-primary/20 shadow-md' 
          : 'border-border hover:border-primary/50 hover:shadow-sm bg-card'
      )}
    >
      {/* Compact Theme Preview */}
      <div className="flex items-stretch">
        {/* Color Preview */}
        <div 
          className="w-16 shrink-0 flex flex-col"
          style={{ 
            background: `linear-gradient(180deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 100%)` 
          }}
        >
          <div className="flex-1 flex items-center justify-center">
            <span className="text-2xl">{theme.icon}</span>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 p-3" style={{ backgroundColor: `hsl(${theme.colors.background})` }}>
          <div className="flex items-center justify-between mb-1">
            <h4 
              className="font-semibold text-sm"
              style={{ color: `hsl(${theme.colors.foreground})` }}
            >
              {theme.name}
            </h4>
            {isSelected && (
              <div className="h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
          </div>
          
          <p 
            className="text-[11px] mb-2 line-clamp-1"
            style={{ color: `hsl(${theme.colors.mutedForeground})` }}
          >
            {theme.description}
          </p>
          
          {/* Color Swatches & Font */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {[theme.colors.primary, theme.colors.accent, theme.colors.secondary, theme.colors.card].map((color, i) => (
                <div 
                  key={i}
                  className="h-3 w-3 rounded-full border border-white/20 shadow-sm"
                  style={{ backgroundColor: `hsl(${color})` }}
                />
              ))}
            </div>
            <Badge variant="secondary" className="text-[9px] h-4 px-1.5">
              {theme.typography.displayFont.split(' ')[0]}
            </Badge>
          </div>
        </div>
      </div>
    </button>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const themes = Object.values(businessThemes);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm flex items-center gap-2">
            Select Theme
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Choose a design for your industry
          </p>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-1.5 text-xs h-7"
          onClick={() => setPreviewOpen(true)}
        >
          <Eye className="h-3 w-3" />
          Preview
        </Button>
      </div>

      <ScrollArea className="h-[320px]">
        <div className="grid gap-2 pr-2">
          {themes.map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              isSelected={selectedTheme === theme.id}
              onSelect={() => onSelectTheme(theme.id)}
            />
          ))}
        </div>
      </ScrollArea>
      
      {/* Theme Preview Dialog */}
      <ThemePreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        currentTheme={selectedTheme}
        onSelectTheme={onSelectTheme}
      />
    </div>
  );
}
