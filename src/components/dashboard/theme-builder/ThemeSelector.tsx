import { Check, ShoppingBag, Star, Heart } from 'lucide-react';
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
        'w-full text-left rounded-xl border-2 transition-all overflow-hidden',
        'hover:shadow-lg hover:border-primary/40',
        isSelected ? 'border-primary shadow-md ring-2 ring-primary/20' : 'border-border bg-card'
      )}
    >
      {/* Full storefront preview */}
      <div
        className="relative w-full"
        style={{
          backgroundColor: `hsl(${theme.colors.background})`,
        }}
      >
        {/* Header bar */}
        <div
          className="h-10 flex items-center justify-between px-4"
          style={{
            backgroundColor: `hsl(${theme.colors.card})`,
            borderBottom: `1px solid hsl(${theme.colors.border})`,
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="h-5 w-5 rounded-md flex items-center justify-center"
              style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
            >
              <ShoppingBag className="h-3 w-3" style={{ color: `hsl(${theme.colors.primaryForeground})` }} />
            </div>
            <span
              className="text-xs font-semibold"
              style={{
                color: `hsl(${theme.colors.foreground})`,
                fontFamily: theme.typography.displayFont,
              }}
            >
              Your Store
            </span>
          </div>
          <div className="flex gap-3">
            {['Shop', 'New', 'Sale'].map((item) => (
              <span
                key={item}
                className="text-[10px]"
                style={{ color: `hsl(${theme.colors.mutedForeground})` }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Hero section */}
        <div
          className="h-28 flex items-center justify-center relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 50%, hsl(${theme.colors.secondary}) 100%)`,
          }}
        >
          <div className="text-center z-10">
            <p
              className="text-lg font-bold tracking-tight"
              style={{
                color: `hsl(${theme.colors.primaryForeground})`,
                fontFamily: theme.typography.displayFont,
              }}
            >
              Summer Collection
            </p>
            <div
              className="mt-1.5 inline-flex px-3 py-1 rounded-full text-[10px] font-medium"
              style={{
                backgroundColor: `hsl(${theme.colors.primaryForeground} / 0.2)`,
                color: `hsl(${theme.colors.primaryForeground})`,
              }}
            >
              Shop Now →
            </div>
          </div>
        </div>

        {/* Product grid preview */}
        <div
          className="p-3 grid grid-cols-3 gap-2"
          style={{ backgroundColor: `hsl(${theme.colors.background})` }}
        >
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-1.5">
              <div
                className="aspect-square rounded-lg relative overflow-hidden"
                style={{ backgroundColor: `hsl(${theme.colors.muted})` }}
              >
                <div
                  className="absolute top-1 right-1 h-4 w-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `hsl(${theme.colors.card})` }}
                >
                  <Heart className="h-2 w-2" style={{ color: `hsl(${theme.colors.mutedForeground})` }} />
                </div>
              </div>
              <div
                className="h-1.5 w-3/4 rounded-full"
                style={{ backgroundColor: `hsl(${theme.colors.foreground} / 0.7)` }}
              />
              <div className="flex items-center justify-between">
                <div
                  className="h-1.5 w-8 rounded-full"
                  style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
                />
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="h-1.5 w-1.5 fill-current"
                      style={{ color: `hsl(${theme.colors.accent})` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer preview */}
        <div
          className="h-8 px-3 flex items-center justify-between"
          style={{
            backgroundColor: `hsl(${theme.colors.card})`,
            borderTop: `1px solid hsl(${theme.colors.border})`,
          }}
        >
          <div className="flex gap-4">
            {['About', 'Contact', 'FAQ'].map((item) => (
              <span
                key={item}
                className="text-[8px]"
                style={{ color: `hsl(${theme.colors.mutedForeground})` }}
              >
                {item}
              </span>
            ))}
          </div>
          <span
            className="text-[8px]"
            style={{ color: `hsl(${theme.colors.mutedForeground})` }}
          >
            © 2024
          </span>
        </div>

        {/* Selected badge */}
        {isSelected && (
          <div className="absolute top-12 right-3 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground shadow-lg">
            <Check className="h-3 w-3" />
            Active
          </div>
        )}
      </div>

      {/* Theme info footer */}
      <div
        className="p-4 border-t flex items-center justify-between gap-4"
        style={{ borderColor: `hsl(${theme.colors.border})` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">{theme.icon}</span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate">{theme.name}</h3>
            <p className="text-xs text-muted-foreground truncate">{theme.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {[theme.colors.primary, theme.colors.secondary, theme.colors.accent].map((color, i) => (
            <div
              key={i}
              className="h-5 w-5 rounded-full border border-black/10"
              style={{ backgroundColor: `hsl(${color})` }}
            />
          ))}
        </div>
      </div>
    </button>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const themes = Object.values(businessThemes);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
