import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BusinessTheme, businessThemes, ThemeDefinition } from '@/lib/themeBuilder';

interface ThemeSelectorProps {
  selectedTheme: BusinessTheme;
  onSelectTheme: (theme: BusinessTheme) => void;
}

function ThemeCard({ 
  theme, 
  isSelected, 
  onSelect,
}: { 
  theme: ThemeDefinition; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        'group relative rounded-xl border-2 transition-all overflow-hidden text-left w-full',
        'hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]',
        isSelected 
          ? 'border-primary ring-2 ring-primary/20 shadow-lg' 
          : 'border-transparent bg-card hover:border-primary/30'
      )}
    >
      {/* Color Strip */}
      <div 
        className="h-2 w-full"
        style={{ 
          background: `linear-gradient(90deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 50%, hsl(${theme.colors.secondary}) 100%)` 
        }}
      />
      
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{theme.icon}</span>
            <div>
              <h4 className="font-semibold text-sm">{theme.name}</h4>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                {theme.description}
              </p>
            </div>
          </div>
          
          {/* Selected Check */}
          {isSelected && (
            <div className="h-6 w-6 bg-primary rounded-full flex items-center justify-center shrink-0">
              <Check className="h-4 w-4 text-primary-foreground" />
            </div>
          )}
        </div>
        
        {/* Color Palette */}
        <div className="flex gap-1.5 mt-3">
          {[
            { color: theme.colors.primary, label: 'Primary' },
            { color: theme.colors.secondary, label: 'Secondary' },
            { color: theme.colors.accent, label: 'Accent' },
            { color: theme.colors.background, label: 'Background' },
            { color: theme.colors.foreground, label: 'Text' },
          ].map((item, i) => (
            <div 
              key={i}
              className="h-5 w-5 rounded-full border border-black/10 shadow-sm"
              style={{ backgroundColor: `hsl(${item.color})` }}
              title={item.label}
            />
          ))}
          <span className="text-[10px] text-muted-foreground ml-auto self-center">
            {theme.typography.displayFont.split(' ')[0]}
          </span>
        </div>
      </div>
    </button>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const themes = Object.values(businessThemes);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {themes.map((theme) => (
        <ThemeCard
          key={theme.id}
          theme={theme}
          isSelected={selectedTheme === theme.id}
          onSelect={() => onSelectTheme(theme.id)}
        />
      ))}
    </div>
  );
}