// Page Builder Preview
// Center panel with live storefront preview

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
    '--preview-primary': `hsl(${theme.tokens.colors.primary})`,
    '--preview-primary-foreground': `hsl(${theme.tokens.colors.primaryForeground})`,
    '--preview-secondary': `hsl(${theme.tokens.colors.secondary})`,
    '--preview-secondary-foreground': `hsl(${theme.tokens.colors.secondaryForeground})`,
    '--preview-background': `hsl(${theme.tokens.colors.background})`,
    '--preview-foreground': `hsl(${theme.tokens.colors.foreground})`,
    '--preview-muted': `hsl(${theme.tokens.colors.muted})`,
    '--preview-muted-foreground': `hsl(${theme.tokens.colors.mutedForeground})`,
    '--preview-card': `hsl(${theme.tokens.colors.card})`,
    '--preview-card-foreground': `hsl(${theme.tokens.colors.cardForeground})`,
    '--preview-border': `hsl(${theme.tokens.colors.border})`,
    '--preview-accent': `hsl(${theme.tokens.colors.accent})`,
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
              <div className="divide-y divide-border/50">
                {enabledSections.map((section) => {
                  const definition = sectionDefs.find(s => s.type === section.type);
                  const isSelected = selectedSectionId === section.id;

                  return (
                    <div
                      key={section.id}
                      onClick={() => onSelectSection(section.id)}
                      className={cn(
                        'relative cursor-pointer transition-all group',
                        isSelected && 'ring-2 ring-primary ring-inset'
                      )}
                    >
                      {/* Section Preview */}
                      <SectionPreview
                        section={section}
                        definition={definition}
                        previewMode={previewMode}
                      />

                      {/* Hover Overlay */}
                      <div
                        className={cn(
                          'absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none',
                          isSelected && 'opacity-100 bg-primary/10'
                        )}
                      >
                        <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded flex items-center gap-1.5">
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

// Section Preview Component
function SectionPreview({
  section,
  definition,
  previewMode,
}: {
  section: SectionInstance;
  definition?: ReturnType<typeof getSectionsForBusinessType>[0];
  previewMode: PreviewMode;
}) {
  const settings = section.settings || {};

  // Render different section types
  switch (section.type) {
    case 'hero-banner':
      return (
        <div
          className="relative min-h-[400px] flex items-center justify-center p-8"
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

    case 'featured-products':
    case 'new-arrivals':
    case 'bestsellers':
      return (
        <div className="py-16 px-8">
          <div className="text-center mb-8">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-2"
              style={{ fontFamily: 'var(--preview-heading-font)' }}
            >
              {settings.title as string || definition?.name || 'Featured Products'}
            </h2>
            {settings.subtitle && (
              <p className="text-muted-foreground">{settings.subtitle as string}</p>
            )}
          </div>
          <div className={cn(
            'grid gap-4',
            previewMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'
          )}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group">
                <div 
                  className="aspect-square rounded-lg mb-3"
                  style={{ backgroundColor: 'var(--preview-muted)' }}
                />
                <p className="text-sm font-medium">Product Name</p>
                <p className="text-sm" style={{ color: 'var(--preview-muted-foreground)' }}>
                  $99.00
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'category-grid':
      return (
        <div className="py-16 px-8">
          <div className="text-center mb-8">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-2"
              style={{ fontFamily: 'var(--preview-heading-font)' }}
            >
              {settings.title as string || 'Shop by Category'}
            </h2>
          </div>
          <div className={cn(
            'grid gap-4',
            previewMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'
          )}>
            {['Category 1', 'Category 2', 'Category 3', 'Category 4'].map((cat) => (
              <div 
                key={cat}
                className="aspect-square rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--preview-muted)' }}
              >
                <span className="font-medium">{cat}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'testimonials':
      return (
        <div className="py-16 px-8" style={{ backgroundColor: 'var(--preview-muted)' }}>
          <div className="text-center mb-8">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-2"
              style={{ fontFamily: 'var(--preview-heading-font)' }}
            >
              {settings.title as string || 'What Our Customers Say'}
            </h2>
          </div>
          <div className={cn(
            'grid gap-6',
            previewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
          )}>
            {[1, 2, 3].map((i) => (
              <div 
                key={i}
                className="p-6 rounded-lg"
                style={{ backgroundColor: 'var(--preview-card)' }}
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <DynamicIcon key={star} name="Star" className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm mb-4">"Great product, highly recommend!"</p>
                <p className="text-sm font-medium">Customer Name</p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'newsletter':
      return (
        <div 
          className="py-16 px-8"
          style={{ backgroundColor: 'var(--preview-primary)', color: 'var(--preview-primary-foreground)' }}
        >
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              {settings.title as string || 'Join Our Newsletter'}
            </h2>
            <p className="opacity-90 mb-6">
              {settings.subtitle as string || 'Subscribe for updates and exclusive offers'}
            </p>
            <div className={cn(
              'flex gap-2',
              previewMode === 'mobile' ? 'flex-col' : 'flex-row'
            )}>
              <input
                type="email"
                placeholder={settings.placeholder as string || 'Enter your email'}
                className="flex-1 px-4 py-3 rounded-lg text-foreground"
                style={{ backgroundColor: 'white' }}
              />
              <button
                className="px-6 py-3 rounded-lg font-medium"
                style={{ 
                  backgroundColor: 'var(--preview-foreground)',
                  color: 'var(--preview-background)',
                }}
              >
                {settings.buttonText as string || 'Subscribe'}
              </button>
            </div>
          </div>
        </div>
      );

    case 'trust-badges':
      const badges = (settings.badges as Array<{ icon: string; title: string; subtitle: string }>) || [
        { icon: 'Truck', title: 'Free Shipping', subtitle: 'On orders over $100' },
        { icon: 'RefreshCw', title: 'Easy Returns', subtitle: '30-day policy' },
        { icon: 'Shield', title: 'Secure Payment', subtitle: 'SSL encrypted' },
        { icon: 'Headphones', title: '24/7 Support', subtitle: 'Always here' },
      ];
      return (
        <div className="py-8 px-8 border-y" style={{ borderColor: 'var(--preview-border)' }}>
          <div className={cn(
            'grid gap-6',
            previewMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'
          )}>
            {badges.map((badge, i) => (
              <div key={i} className="flex items-center gap-3">
                <DynamicIcon name={badge.icon} className="h-6 w-6" style={{ color: 'var(--preview-primary)' }} />
                <div>
                  <p className="text-sm font-medium">{badge.title}</p>
                  <p className="text-xs" style={{ color: 'var(--preview-muted-foreground)' }}>
                    {badge.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      // Generic section placeholder
      return (
        <div 
          className="py-16 px-8"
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
