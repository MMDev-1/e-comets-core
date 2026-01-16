import { useState } from 'react';
import { Check, Eye, Sparkles, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BusinessTheme, businessThemes, ThemeDefinition } from '@/lib/themeBuilder';
import { Button } from '@/components/ui/button';
import { ThemePreviewDialog } from './ThemePreviewDialog';

interface ThemeSelectorProps {
  selectedTheme: BusinessTheme;
  onSelectTheme: (theme: BusinessTheme) => void;
}

function ThemeCard({ 
  theme, 
  isSelected, 
  onSelect,
  onPreview
}: { 
  theme: ThemeDefinition; 
  isSelected: boolean; 
  onSelect: () => void;
  onPreview: () => void;
}) {
  return (
    <div
      className={cn(
        'group relative rounded-xl border-2 transition-all overflow-hidden cursor-pointer',
        isSelected 
          ? 'border-primary ring-2 ring-primary/20 shadow-lg' 
          : 'border-border hover:border-primary/50 hover:shadow-md bg-card'
      )}
      onClick={onSelect}
    >
      {/* Theme Preview Mockup */}
      <div 
        className="h-32 relative overflow-hidden"
        style={{ backgroundColor: `hsl(${theme.colors.background})` }}
      >
        {/* Mini Header */}
        <div 
          className="h-6 flex items-center justify-between px-3"
          style={{ backgroundColor: `hsl(${theme.colors.card})`, borderBottom: `1px solid hsl(${theme.colors.border})` }}
        >
          <div className="flex items-center gap-1">
            <div 
              className="w-4 h-4 rounded-full flex items-center justify-center text-[8px]"
              style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
            >
              <span style={{ color: `hsl(${theme.colors.primaryForeground})` }}>●</span>
            </div>
            <div 
              className="text-[7px] font-semibold"
              style={{ color: `hsl(${theme.colors.foreground})`, fontFamily: theme.typography.displayFont }}
            >
              Store
            </div>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <div 
                key={i} 
                className="w-4 h-1.5 rounded-full"
                style={{ backgroundColor: `hsl(${theme.colors.muted})` }}
              />
            ))}
          </div>
        </div>

        {/* Mini Hero Section */}
        <div 
          className="h-14 flex items-center justify-center relative"
          style={{ 
            background: `linear-gradient(135deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 100%)` 
          }}
        >
          <div className="text-center">
            <div 
              className="text-[9px] font-bold tracking-wide"
              style={{ color: `hsl(${theme.colors.primaryForeground})`, fontFamily: theme.typography.displayFont }}
            >
              NEW COLLECTION
            </div>
            <div 
              className="text-[6px] mt-0.5 opacity-80"
              style={{ color: `hsl(${theme.colors.primaryForeground})` }}
            >
              Shop Now →
            </div>
          </div>
        </div>

        {/* Mini Product Grid */}
        <div className="px-2 py-2">
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="rounded overflow-hidden"
                style={{ backgroundColor: `hsl(${theme.colors.card})`, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
              >
                <div 
                  className="h-5"
                  style={{ backgroundColor: `hsl(${theme.colors.muted})` }}
                />
                <div className="p-0.5">
                  <div 
                    className="h-0.5 w-3/4 rounded-full mb-0.5"
                    style={{ backgroundColor: `hsl(${theme.colors.foreground})`, opacity: 0.2 }}
                  />
                  <div 
                    className="h-0.5 w-1/2 rounded-full"
                    style={{ backgroundColor: `hsl(${theme.colors.primary})`, opacity: 0.6 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Checkmark */}
        {isSelected && (
          <div className="absolute top-2 right-2 h-5 w-5 bg-primary rounded-full flex items-center justify-center shadow-md">
            <Check className="h-3 w-3 text-primary-foreground" />
          </div>
        )}

        {/* Preview Button on Hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPreview();
          }}
          className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 hover:bg-black/90 text-white text-[10px] px-2 py-1 rounded-md flex items-center gap-1"
        >
          <Eye className="h-3 w-3" />
          Preview
        </button>
      </div>

      {/* Theme Info */}
      <div 
        className="p-3"
        style={{ backgroundColor: `hsl(${theme.colors.card})` }}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">{theme.icon}</span>
          <h4 
            className="font-semibold text-sm"
            style={{ color: `hsl(${theme.colors.foreground})` }}
          >
            {theme.name}
          </h4>
        </div>
        
        <p 
          className="text-[11px] mb-2 line-clamp-2"
          style={{ color: `hsl(${theme.colors.mutedForeground})` }}
        >
          {theme.description}
        </p>
        
        {/* Color Palette & Font */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {[
              theme.colors.primary, 
              theme.colors.secondary, 
              theme.colors.accent, 
              theme.colors.background,
              theme.colors.foreground
            ].map((color, i) => (
              <div 
                key={i}
                className="h-4 w-4 rounded-full border border-black/10 shadow-sm"
                style={{ backgroundColor: `hsl(${color})` }}
                title={['Primary', 'Secondary', 'Accent', 'Background', 'Text'][i]}
              />
            ))}
          </div>
          <div 
            className="text-[10px] px-2 py-0.5 rounded-full"
            style={{ 
              backgroundColor: `hsl(${theme.colors.muted})`,
              color: `hsl(${theme.colors.mutedForeground})`,
              fontFamily: theme.typography.displayFont
            }}
          >
            {theme.typography.displayFont.split(' ')[0]}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<BusinessTheme>(selectedTheme);
  const themes = Object.values(businessThemes);

  const handlePreview = (themeId: BusinessTheme) => {
    setPreviewTheme(themeId);
    setPreviewOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Choose Your Theme
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Select a theme that matches your industry — each theme includes unique colors, fonts, and styling
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span>Current: <strong>{businessThemes[selectedTheme]?.name || selectedTheme}</strong></span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-1.5"
            onClick={() => handlePreview(selectedTheme)}
          >
            <Eye className="h-4 w-4" />
            Full Preview
          </Button>
        </div>
      </div>

      {/* Theme Grid - Responsive full width */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {themes.map((theme) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            isSelected={selectedTheme === theme.id}
            onSelect={() => onSelectTheme(theme.id)}
            onPreview={() => handlePreview(theme.id)}
          />
        ))}
      </div>
      
      {/* Theme Preview Dialog */}
      <ThemePreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        currentTheme={previewTheme}
        onSelectTheme={(theme) => {
          onSelectTheme(theme);
          setPreviewOpen(false);
        }}
      />
    </div>
  );
}
