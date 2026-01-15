import { useState } from 'react';
import { Check, Eye, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BusinessTheme, businessThemes, ThemeDefinition } from '@/lib/themeBuilder';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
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
        'relative p-4 rounded-xl border-2 transition-all text-left w-full group hover:shadow-lg',
        isSelected 
          ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-lg' 
          : 'border-border hover:border-primary/50 bg-card'
      )}
    >
      {isSelected && (
        <div className="absolute top-3 right-3 h-6 w-6 bg-primary rounded-full flex items-center justify-center">
          <Check className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
      
      {/* Icon & Industry */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{theme.icon}</span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {theme.industry}
        </span>
      </div>
      
      {/* Theme Name */}
      <h4 className="font-semibold text-base mb-1">{theme.name}</h4>
      
      {/* Description */}
      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{theme.description}</p>
      
      {/* Color Palette */}
      <div className="flex gap-1.5 mb-2">
        <div 
          className="h-5 w-5 rounded-full border shadow-sm" 
          style={{ backgroundColor: `hsl(${theme.colors.primary})` }} 
          title="Primary" 
        />
        <div 
          className="h-5 w-5 rounded-full border shadow-sm" 
          style={{ backgroundColor: `hsl(${theme.colors.accent})` }} 
          title="Accent" 
        />
        <div 
          className="h-5 w-5 rounded-full border shadow-sm" 
          style={{ backgroundColor: `hsl(${theme.colors.secondary})` }} 
          title="Secondary" 
        />
        <div 
          className="h-5 w-5 rounded-full border shadow-sm" 
          style={{ backgroundColor: `hsl(${theme.colors.background})` }} 
          title="Background" 
        />
      </div>
      
      {/* Typography */}
      <p className="text-xs text-muted-foreground">
        <span className="font-medium">{theme.typography.displayFont}</span>
        {' / '}
        {theme.typography.bodyFont}
      </p>
      
      {theme.inspiration && (
        <p className="text-[10px] text-muted-foreground/70 mt-2 italic">
          Inspired by {theme.inspiration}
        </p>
      )}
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
          <h3 className="font-semibold text-sm mb-1">Select Your Theme</h3>
          <p className="text-xs text-muted-foreground">
            Choose a professionally designed theme for your business type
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
        <div className="grid gap-3 pr-4">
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
