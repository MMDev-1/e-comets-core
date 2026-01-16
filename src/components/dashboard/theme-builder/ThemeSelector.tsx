import { useState } from 'react';
import { Check, Eye, Sparkles, ExternalLink } from 'lucide-react';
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
        'relative rounded-xl border-2 transition-all text-left w-full group overflow-hidden',
        isSelected 
          ? 'border-primary ring-2 ring-primary/20 shadow-lg' 
          : 'border-border hover:border-primary/50 hover:shadow-md bg-card'
      )}
    >
      {/* Theme Preview Header */}
      <div 
        className="h-24 relative"
        style={{ 
          background: `linear-gradient(135deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 100%)` 
        }}
      >
        {/* Mini mockup elements */}
        <div className="absolute inset-0 p-3">
          {/* Header mockup */}
          <div 
            className="h-3 rounded-full w-16 mb-2"
            style={{ backgroundColor: `hsl(${theme.colors.primaryForeground} / 0.9)` }}
          />
          {/* Hero text mockup */}
          <div className="space-y-1">
            <div 
              className="h-2 rounded-full w-24"
              style={{ backgroundColor: `hsl(${theme.colors.primaryForeground} / 0.7)` }}
            />
            <div 
              className="h-2 rounded-full w-16"
              style={{ backgroundColor: `hsl(${theme.colors.primaryForeground} / 0.5)` }}
            />
          </div>
        </div>
        
        {/* Product cards mockup */}
        <div className="absolute bottom-2 right-2 flex gap-1">
          {[0, 1, 2].map((i) => (
            <div 
              key={i}
              className="w-8 h-10 rounded shadow-sm"
              style={{ 
                backgroundColor: `hsl(${theme.colors.card})`,
                borderRadius: theme.layout.borderRadius === 'none' ? '0' : 
                              theme.layout.borderRadius === 'large' ? '8px' : '4px'
              }}
            >
              <div 
                className="h-5 w-full rounded-t"
                style={{ 
                  backgroundColor: `hsl(${theme.colors.muted})`,
                  borderRadius: theme.layout.borderRadius === 'none' ? '0' : '3px 3px 0 0'
                }}
              />
            </div>
          ))}
        </div>
        
        {isSelected && (
          <div className="absolute top-2 right-2 h-6 w-6 bg-white rounded-full flex items-center justify-center shadow-md">
            <Check className="h-4 w-4 text-primary" />
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-4" style={{ backgroundColor: `hsl(${theme.colors.background})` }}>
        {/* Icon & Name */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">{theme.icon}</span>
          <h4 
            className="font-semibold text-sm"
            style={{ 
              fontFamily: `"${theme.typography.displayFont}", serif`,
              color: `hsl(${theme.colors.foreground})`
            }}
          >
            {theme.name}
          </h4>
        </div>
        
        {/* Description */}
        <p 
          className="text-xs mb-3 line-clamp-2"
          style={{ 
            fontFamily: `"${theme.typography.bodyFont}", sans-serif`,
            color: `hsl(${theme.colors.mutedForeground})`
          }}
        >
          {theme.description}
        </p>
        
        {/* Color & Font Info */}
        <div className="flex items-center justify-between">
          {/* Color Palette */}
          <div className="flex gap-1">
            <div 
              className="h-4 w-4 rounded-full border shadow-sm transition-transform group-hover:scale-110" 
              style={{ backgroundColor: `hsl(${theme.colors.primary})` }} 
              title="Primary" 
            />
            <div 
              className="h-4 w-4 rounded-full border shadow-sm transition-transform group-hover:scale-110" 
              style={{ backgroundColor: `hsl(${theme.colors.accent})` }} 
              title="Accent" 
            />
            <div 
              className="h-4 w-4 rounded-full border shadow-sm transition-transform group-hover:scale-110" 
              style={{ backgroundColor: `hsl(${theme.colors.secondary})` }} 
              title="Secondary" 
            />
            <div 
              className="h-4 w-4 rounded-full border shadow-sm transition-transform group-hover:scale-110" 
              style={{ backgroundColor: `hsl(${theme.colors.card})` }} 
              title="Card" 
            />
          </div>
          
          {/* Typography Badge */}
          <Badge variant="secondary" className="text-[9px] h-5 px-1.5">
            {theme.typography.displayFont.split(' ')[0]}
          </Badge>
        </div>
        
        {theme.inspiration && (
          <p className="text-[10px] text-muted-foreground/70 mt-2 italic">
            Inspired by {theme.inspiration}
          </p>
        )}
      </div>
    </button>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const themes = Object.values(businessThemes);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-sm mb-1 flex items-center gap-2">
            Select Your Theme
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </h3>
          <p className="text-xs text-muted-foreground">
            7 professionally designed themes for your industry
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-1.5 text-xs"
          onClick={() => setPreviewOpen(true)}
        >
          <Eye className="h-3.5 w-3.5" />
          Preview All
        </Button>
      </div>

      <ScrollArea className="h-[calc(100vh-300px)]">
        <div className="grid gap-4 pr-4">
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
      
      {/* Selected Theme Info */}
      {selectedTheme && (
        <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <div className="flex items-center gap-2 text-xs text-primary font-medium">
            <Check className="h-3.5 w-3.5" />
            <span>
              {businessThemes[selectedTheme].name} theme applied
            </span>
          </div>
        </div>
      )}
      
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
