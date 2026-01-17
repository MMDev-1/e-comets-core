// Unified Page Builder - Simple preview with Edit button
// Navigates to full-screen editor for editing

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { ExternalLink, Palette, Layers } from 'lucide-react';
import { V2SectionConfig } from '@/components/storefront/v2/registry';
import { V2LivePreview } from './V2LivePreview';
import { ThemePresetId, themePresets } from '@/themes/v2/presets';

type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';

export function UnifiedPageBuilder() {
  const { store } = useStore();
  const navigate = useNavigate();

  const [selectedTheme, setSelectedTheme] = useState<ThemePresetId>('fashion');
  const [sections, setSections] = useState<Record<PageType, V2SectionConfig[]>>({
    homepage: [],
    collection: [],
    product: [],
    cart: [],
    checkout: [],
  });
  const [hasInitialized, setHasInitialized] = useState(false);

  // Load saved config or initialize defaults
  useEffect(() => {
    if (store?.settings && !hasInitialized) {
      const settings = store.settings as Record<string, unknown>;
      if (settings.pageBuilderConfig) {
        const config = settings.pageBuilderConfig as {
          theme?: ThemePresetId;
          pages: Record<PageType, V2SectionConfig[]>;
        };
        if (config.theme) setSelectedTheme(config.theme);
        setSections(config.pages);
        setHasInitialized(true);
        return;
      }
    }

    if (!hasInitialized && store) {
      const theme = themePresets['fashion'];
      if (theme) {
        setSelectedTheme('fashion');
        setSections(theme.pages);
      }
      setHasInitialized(true);
    }
  }, [store?.settings, hasInitialized, store]);

  const totalSections = Object.values(sections).reduce((acc, arr) => acc + arr.length, 0);

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      {/* Header - fixed height */}
      <header className="flex items-center justify-between px-6 py-4 border-b bg-card shrink-0 z-10">
        <div className="flex items-center gap-3">
          <Layers className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-xl font-semibold">Page Builder</h1>
            <p className="text-sm text-muted-foreground">
              {totalSections} sections across 5 pages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <a href={`/store/${store?.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Preview Store
            </a>
          </Button>
          <Button onClick={() => navigate('/page-builder-editor')} size="sm" className="gap-2">
            <Palette className="h-4 w-4" />
            Edit Theme & Sections
          </Button>
        </div>
      </header>

      {/* Preview Area - takes remaining space */}
      <div className="flex-1 min-h-0 overflow-hidden p-4">
        <div className="h-full rounded-lg border bg-muted/30 overflow-auto">
          <V2LivePreview
            sections={sections.homepage}
            selectedSectionId={null}
            onSelectSection={() => {}}
            viewMode="desktop"
            storeName={store?.name || 'My Store'}
            storeSlug={store?.slug || 'my-store'}
          />
        </div>
      </div>
    </div>
  );
}

export default UnifiedPageBuilder;
