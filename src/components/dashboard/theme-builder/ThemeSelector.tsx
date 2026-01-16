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
        'w-full text-left rounded-2xl border transition-all overflow-hidden',
        'hover:shadow-md hover:border-primary/30',
        isSelected ? 'border-primary shadow-sm ring-2 ring-primary/15' : 'border-border bg-card'
      )}
    >
      <div className="grid md:grid-cols-[280px_1fr] gap-0">
        {/* Big visual preview */}
        <div
          className="relative h-44 md:h-full min-h-44 border-b md:border-b-0 md:border-r"
          style={{
            backgroundColor: `hsl(${theme.colors.background})`,
            borderColor: `hsl(${theme.colors.border})`,
          }}
        >
          {/* top bar */}
          <div
            className="h-10 flex items-center justify-between px-3"
            style={{
              backgroundColor: `hsl(${theme.colors.card})`,
              borderBottom: `1px solid hsl(${theme.colors.border})`,
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded-md"
                style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
              />
              <div
                className="text-xs font-semibold"
                style={{
                  color: `hsl(${theme.colors.foreground})`,
                  fontFamily: theme.typography.displayFont,
                }}
              >
                Your Store
              </div>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-2 w-10 rounded-full"
                  style={{ backgroundColor: `hsl(${theme.colors.muted})` }}
                />
              ))}
            </div>
          </div>

          {/* hero */}
          <div
            className="h-[calc(100%-40px)] flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, hsl(${theme.colors.primary}) 0%, hsl(${theme.colors.accent}) 60%, hsl(${theme.colors.secondary}) 100%)`,
            }}
          >
            <div className="text-center px-4">
              <div
                className="text-lg font-semibold"
                style={{
                  color: `hsl(${theme.colors.primaryForeground})`,
                  fontFamily: theme.typography.displayFont,
                }}
              >
                New Season
              </div>
              <div
                className="mt-1 inline-flex items-center justify-center px-3 py-1 rounded-full text-xs"
                style={{
                  backgroundColor: `hsl(${theme.colors.primaryForeground} / 0.15)`,
                  color: `hsl(${theme.colors.primaryForeground})`,
                }}
              >
                Shop now
              </div>
            </div>
          </div>

          {isSelected && (
            <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground shadow">
              <Check className="h-3.5 w-3.5" />
              Selected
            </div>
          )}
        </div>

        {/* Copy */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{theme.icon}</span>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold truncate">{theme.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{theme.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                {[theme.colors.primary, theme.colors.secondary, theme.colors.accent, theme.colors.background, theme.colors.foreground].map(
                  (color, i) => (
                    <div
                      key={i}
                      className="h-6 w-6 rounded-full border border-black/10"
                      style={{ backgroundColor: `hsl(${color})` }}
                    />
                  )
                )}
                <span className="ml-2 text-xs text-muted-foreground">
                  Fonts: <span className="font-medium">{theme.typography.displayFont}</span>
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <div
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium border',
                  isSelected ? 'bg-primary/10 text-primary border-primary/20' : 'bg-muted text-muted-foreground border-border'
                )}
              >
                {isSelected ? 'Active' : 'Click to apply'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

export function ThemeSelector({ selectedTheme, onSelectTheme }: ThemeSelectorProps) {
  const themes = Object.values(businessThemes);

  return (
    <div className="space-y-4">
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
