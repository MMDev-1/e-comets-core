import { ThemeBuilderConfig, businessThemes, BusinessTheme } from '@/lib/themeBuilder';

interface ThemePreviewThumbnailProps {
  config: ThemeBuilderConfig;
  className?: string;
}

export function ThemePreviewThumbnail({ config, className = '' }: ThemePreviewThumbnailProps) {
  const { branding } = config;
  const theme = businessThemes[config.themeId as BusinessTheme];
  
  return (
    <div 
      className={`relative overflow-hidden rounded-md border ${className}`}
      style={{ 
        backgroundColor: `hsl(${branding.colors.background})`,
        aspectRatio: '16/10',
      }}
    >
      {/* Mini Header */}
      <div 
        className="flex items-center justify-between px-2 py-1 border-b"
        style={{ 
          backgroundColor: `hsl(${branding.colors.background})`,
          borderColor: `hsl(${branding.colors.border})`,
        }}
      >
        <div 
          className="text-[6px] font-bold truncate"
          style={{ 
            color: `hsl(${branding.colors.foreground})`,
            fontFamily: `"${branding.typography.displayFont}", serif`,
          }}
        >
          Store
        </div>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: `hsl(${branding.colors.muted})` }} />
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: `hsl(${branding.colors.muted})` }} />
        </div>
      </div>
      
      {/* Mini Hero */}
      <div 
        className="flex items-center justify-center py-3"
        style={{ backgroundColor: `hsl(${branding.colors.primary})` }}
      >
        <div className="text-center">
          <div 
            className="text-[8px] font-bold mb-1"
            style={{ 
              color: `hsl(${branding.colors.primaryForeground})`,
              fontFamily: `"${branding.typography.displayFont}", serif`,
            }}
          >
            {theme?.name || 'Theme'}
          </div>
          <div 
            className="w-8 h-2 mx-auto rounded-sm"
            style={{ backgroundColor: `hsl(${branding.colors.background})` }}
          />
        </div>
      </div>
      
      {/* Mini Product Grid */}
      <div className="p-2" style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
        <div className="grid grid-cols-3 gap-1">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-0.5">
              <div 
                className="aspect-square rounded-sm"
                style={{ 
                  backgroundColor: `hsl(${branding.colors.muted})`,
                  borderRadius: branding.layout.borderRadius === 'none' ? '0' : '2px',
                }}
              />
              <div 
                className="h-1 rounded-full"
                style={{ backgroundColor: `hsl(${branding.colors.muted})`, width: '80%' }}
              />
              <div 
                className="h-1 rounded-full"
                style={{ backgroundColor: `hsl(${branding.colors.primary})`, width: '50%' }}
              />
            </div>
          ))}
        </div>
      </div>
      
      {/* Mini Footer */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-2"
        style={{ backgroundColor: `hsl(${branding.colors.card})` }}
      />
      
      {/* Color Palette Dots */}
      <div className="absolute bottom-3 right-1 flex gap-0.5">
        <div className="w-2 h-2 rounded-full border border-white/50" style={{ backgroundColor: `hsl(${branding.colors.primary})` }} />
        <div className="w-2 h-2 rounded-full border border-white/50" style={{ backgroundColor: `hsl(${branding.colors.accent})` }} />
        <div className="w-2 h-2 rounded-full border border-white/50" style={{ backgroundColor: `hsl(${branding.colors.secondary})` }} />
      </div>
    </div>
  );
}
