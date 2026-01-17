// Page Builder Preview
// Center panel with live storefront preview using actual section components

import React from 'react';
import { cn } from '@/lib/utils';
import {
  BusinessType,
  SectionInstance,
  ThemePresetId,
  getSectionsForBusinessType,
} from '@/lib/business-types';
import { getThemePreset } from '@/lib/business-types/themes/presets';
import { DynamicIcon } from './DynamicIcon';
import { sectionComponents } from './sections';

type PreviewMode = 'desktop' | 'tablet' | 'mobile';

interface PageBuilderPreviewProps {
  sections: SectionInstance[];
  previewMode: PreviewMode;
  themePreset: ThemePresetId;
  businessType: BusinessType;
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  storeName: string;
  storeSlug: string;
}

const previewWidths: Record<PreviewMode, string> = {
  desktop: 'w-full max-w-none',
  tablet: 'w-[768px]',
  mobile: 'w-[375px]',
};

export function PageBuilderPreview({
  sections,
  previewMode,
  themePreset,
  businessType,
  selectedSectionId,
  onSelectSection,
  storeName,
  storeSlug,
}: PageBuilderPreviewProps) {
  const theme = getThemePreset(themePreset);
  const enabledSections = sections.filter(s => s.enabled);
  const sectionDefs = getSectionsForBusinessType(businessType);

  // Generate CSS variables from theme tokens
  const themeStyles = theme ? {
    '--preview-primary': theme.tokens.colors.primary,
    '--preview-primary-foreground': theme.tokens.colors.primaryForeground,
    '--preview-secondary': theme.tokens.colors.secondary,
    '--preview-secondary-foreground': theme.tokens.colors.secondaryForeground,
    '--preview-background': theme.tokens.colors.background,
    '--preview-foreground': theme.tokens.colors.foreground,
    '--preview-muted': theme.tokens.colors.muted,
    '--preview-muted-foreground': theme.tokens.colors.mutedForeground,
    '--preview-card': theme.tokens.colors.card,
    '--preview-card-foreground': theme.tokens.colors.cardForeground,
    '--preview-border': theme.tokens.colors.border,
    '--preview-accent': theme.tokens.colors.accent,
    '--preview-display-font': theme.tokens.typography.displayFont,
    '--preview-heading-font': theme.tokens.typography.headingFont,
    '--preview-body-font': theme.tokens.typography.bodyFont,
  } as React.CSSProperties : {};

  return (
    <div className="flex-1 bg-muted/30 overflow-hidden flex flex-col">
      {/* Preview Container */}
      <div className="flex-1 overflow-auto p-4">
        <div
          className={cn(
            'mx-auto bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300',
            previewWidths[previewMode]
          )}
          style={themeStyles}
        >
          {/* Browser Chrome */}
          <div className="bg-gray-100 border-b px-3 py-2 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-white rounded-full px-4 py-1 text-xs text-gray-500 max-w-md w-full text-center">
                {storeSlug ? `store/${storeSlug}` : 'your-store.com'}
              </div>
            </div>
          </div>

          {/* Preview Content */}
          <div 
            className="min-h-[600px]"
            style={{
              backgroundColor: 'var(--preview-background, white)',
              color: 'var(--preview-foreground, black)',
              fontFamily: 'var(--preview-body-font, system-ui)',
            }}
          >
            {enabledSections.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 text-center p-8">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <DynamicIcon name="Layout" className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No sections yet</h3>
                <p className="text-muted-foreground max-w-sm">
                  Add sections from the sidebar to start building your page, or use AI to generate a complete homepage.
                </p>
              </div>
            ) : (
              <div>
                {enabledSections.map((section) => {
                  const definition = sectionDefs.find(s => s.type === section.type);
                  const isSelected = selectedSectionId === section.id;
                  
                  // Get the actual component for this section type
                  const SectionComponent = sectionComponents[section.type];

                  return (
                    <div
                      key={section.id}
                      className={cn(
                        'relative transition-all group',
                        isSelected && 'ring-2 ring-primary ring-inset'
                      )}
                    >
                      {/* Render actual section component if available */}
                      {SectionComponent ? (
                        <SectionComponent
                          settings={section.settings}
                          isEditing={true}
                          onSelect={() => onSelectSection(section.id)}
                        />
                      ) : (
                        <FallbackSectionPreview
                          section={section}
                          definition={definition}
                          previewMode={previewMode}
                          onSelect={() => onSelectSection(section.id)}
                        />
                      )}

                      {/* Hover Overlay */}
                      <div
                        className={cn(
                          'absolute inset-0 pointer-events-none transition-opacity',
                          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        )}
                      >
                        <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded flex items-center gap-1.5 shadow-lg">
                          <DynamicIcon name={definition?.icon || 'Box'} className="h-3 w-3" />
                          {definition?.name || section.type}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Fallback for sections without dedicated components
function FallbackSectionPreview({
  section,
  definition,
  previewMode,
  onSelect,
}: {
  section: SectionInstance;
  definition?: ReturnType<typeof getSectionsForBusinessType>[0];
  previewMode: PreviewMode;
  onSelect: () => void;
}) {
  const settings = section.settings || {};

  // Render different section types with basic previews
  switch (section.type) {
    case 'hero-banner':
      return (
        <div
          onClick={onSelect}
          className="relative min-h-[400px] flex items-center justify-center p-8 cursor-pointer"
          style={{
            backgroundImage: settings.imageUrl ? `url(${settings.imageUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: settings.imageUrl ? undefined : 'var(--preview-muted)',
          }}
        >
          {settings.imageUrl && (
            <div 
              className="absolute inset-0 bg-black"
              style={{ opacity: (settings.overlayOpacity as number || 30) / 100 }}
            />
          )}
          <div 
            className={cn(
              'relative z-10 max-w-2xl',
              settings.textAlign === 'left' && 'text-left mr-auto',
              settings.textAlign === 'center' && 'text-center',
              settings.textAlign === 'right' && 'text-right ml-auto'
            )}
          >
            <h1 
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ 
                fontFamily: 'var(--preview-display-font)',
                color: settings.imageUrl ? 'white' : 'var(--preview-foreground)',
              }}
            >
              {settings.headline as string || 'Your Headline Here'}
            </h1>
            <p 
              className="text-lg md:text-xl mb-6 opacity-90"
              style={{ 
                color: settings.imageUrl ? 'white' : 'var(--preview-muted-foreground)',
              }}
            >
              {settings.subheadline as string || 'Supporting text goes here'}
            </p>
            <button
              className="px-8 py-3 rounded-lg font-medium"
              style={{
                backgroundColor: 'var(--preview-primary)',
                color: 'var(--preview-primary-foreground)',
              }}
            >
              {settings.ctaText as string || 'Shop Now'}
            </button>
          </div>
        </div>
      );

    default:
      return (
        <div 
          onClick={onSelect}
          className="py-16 px-8 cursor-pointer"
          style={{ backgroundColor: 'var(--preview-muted)' }}
        >
          <div className="flex items-center justify-center gap-3 text-muted-foreground">
            <DynamicIcon name={definition?.icon || 'Box'} className="h-6 w-6" />
            <span className="font-medium">{definition?.name || section.type}</span>
          </div>
        </div>
      );
  }
}

export default PageBuilderPreview;
