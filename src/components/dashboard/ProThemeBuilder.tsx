// Professional Theme Builder - Shopify-quality 3-panel layout
import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Save,
  Loader2,
  Eye,
  Monitor,
  Smartphone,
  Tablet,
  Send,
  Undo2,
  Redo2,
  Settings2,
  PanelLeft,
  ExternalLink,
  Palette,
  LayoutGrid,
  X,
} from 'lucide-react';

// Components
import { ThemeGallery, ThemeCategory, themeGallery } from './theme-builder/ThemeGallery';
import { PageStructure, PageType, pageConfigs } from './theme-builder/PageStructure';
import { SectionLibrary } from './theme-builder/SectionLibrary';
import { SectionSettingsPanel } from './theme-builder/SectionSettings';
import { V2LivePreview } from './V2LivePreview';
import {
  V2SectionConfig,
  V2SectionType,
  createV2Section,
} from '@/components/storefront/v2/registry';
import {
  Sheet,
  SheetContent,
} from '@/components/ui/sheet';

// Default sections for each theme
const themeDefaultSections: Record<ThemeCategory, V2SectionType[]> = {
  fashion: [
    'v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-carousel',
    'v2-featured-collection', 'v2-promo-banner', 'v2-product-carousel',
    'v2-image-gallery', 'v2-testimonials', 'v2-newsletter', 'v2-trust-badges', 'v2-footer',
  ],
  electronics: [
    'v2-top-bar', 'v2-header', 'v2-hero-fullscreen', 'v2-category-grid',
    'v2-flash-deals', 'v2-product-grid', 'v2-promo-banner',
    'v2-product-carousel', 'v2-trust-badges', 'v2-newsletter', 'v2-footer',
  ],
  food: [
    'v2-top-bar', 'v2-header', 'v2-hero-split', 'v2-category-carousel',
    'v2-flash-deals', 'v2-product-grid', 'v2-promo-banner',
    'v2-product-carousel', 'v2-testimonials', 'v2-newsletter', 'v2-trust-badges', 'v2-footer',
  ],
  'health-beauty': [
    'v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-grid',
    'v2-featured-collection', 'v2-promo-banner', 'v2-product-carousel',
    'v2-trust-badges', 'v2-testimonials', 'v2-newsletter', 'v2-footer',
  ],
  'toys-baby': [
    'v2-top-bar', 'v2-header', 'v2-hero-fullscreen', 'v2-category-carousel',
    'v2-featured-collection', 'v2-product-grid', 'v2-promo-banner',
    'v2-product-carousel', 'v2-trust-badges', 'v2-testimonials', 'v2-newsletter', 'v2-footer',
  ],
  jewelry: [
    'v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-grid',
    'v2-featured-collection', 'v2-image-gallery', 'v2-product-carousel',
    'v2-promo-banner', 'v2-testimonials', 'v2-trust-badges', 'v2-newsletter', 'v2-footer',
  ],
  'home-garden': [
    'v2-top-bar', 'v2-header', 'v2-hero-split', 'v2-category-grid',
    'v2-featured-collection', 'v2-promo-banner', 'v2-product-grid',
    'v2-image-gallery', 'v2-product-carousel', 'v2-testimonials',
    'v2-trust-badges', 'v2-newsletter', 'v2-footer',
  ],
};

type ViewMode = 'themes' | 'editor';

export function ProThemeBuilder() {
  const { store, setStore } = useStore();
  const { toast } = useToast();

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('themes');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showSectionLibrary, setShowSectionLibrary] = useState(false);

  // Theme state
  const [selectedTheme, setSelectedTheme] = useState<ThemeCategory>('fashion');
  const [activePage, setActivePage] = useState<PageType>('homepage');
  const [sections, setSections] = useState<Record<PageType, V2SectionConfig[]>>(() => {
    const initial: Record<PageType, V2SectionConfig[]> = {} as Record<PageType, V2SectionConfig[]>;
    pageConfigs.forEach((page) => {
      if (page.id === 'homepage') {
        initial[page.id] = themeDefaultSections['fashion'].map((type) => createV2Section(type));
      } else {
        initial[page.id] = [
          createV2Section('v2-header'),
          createV2Section('v2-breadcrumbs'),
          createV2Section('v2-footer'),
        ];
      }
    });
    return initial;
  });
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  // Actions state
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // History for undo/redo
  const [history, setHistory] = useState<Record<PageType, V2SectionConfig[]>[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const currentSections = sections[activePage] || [];
  const selectedSection = currentSections.find((s) => s.id === selectedSectionId);

  // Load saved config
  useEffect(() => {
    if (store?.settings) {
      const settings = store.settings as Record<string, unknown>;
      if (settings.proThemeConfig) {
        const config = settings.proThemeConfig as {
          theme: ThemeCategory;
          sections: Record<PageType, V2SectionConfig[]>;
        };
        setSelectedTheme(config.theme);
        setSections(config.sections);
        setViewMode('editor');
      }
    }
  }, [store?.settings]);

  // Theme selection handler
  const handleSelectTheme = (theme: ThemeCategory) => {
    setSelectedTheme(theme);
    // Initialize sections with theme defaults
    const newSections = { ...sections };
    newSections.homepage = themeDefaultSections[theme].map((type) => createV2Section(type));
    setSections(newSections);
    setViewMode('editor');
    toast({
      title: 'Theme applied!',
      description: `${themeGallery.find(t => t.id === theme)?.name} theme is now active. Customize it in the editor.`,
    });
  };

  // Section handlers
  const handleAddSection = (type: V2SectionType) => {
    const newSection = createV2Section(type);
    const updated = [...currentSections, newSection];
    setSections((prev) => ({ ...prev, [activePage]: updated }));
    setSelectedSectionId(newSection.id);
    setShowSectionLibrary(false);
    toast({ title: `Added section` });
  };

  const handleUpdateSection = (updated: V2SectionConfig) => {
    setSections((prev) => ({
      ...prev,
      [activePage]: currentSections.map((s) => (s.id === updated.id ? updated : s)),
    }));
  };

  const handleDeleteSection = (id: string) => {
    setSections((prev) => ({
      ...prev,
      [activePage]: currentSections.filter((s) => s.id !== id),
    }));
    if (selectedSectionId === id) setSelectedSectionId(null);
  };

  const handleDuplicateSection = (id: string) => {
    const section = currentSections.find((s) => s.id === id);
    if (!section) return;
    const newSection: V2SectionConfig = {
      ...section,
      id: `${section.type}-${Date.now()}`,
      settings: { ...section.settings },
    };
    const index = currentSections.findIndex((s) => s.id === id);
    const updated = [...currentSections];
    updated.splice(index + 1, 0, newSection);
    setSections((prev) => ({ ...prev, [activePage]: updated }));
    setSelectedSectionId(newSection.id);
  };

  const handleToggleSection = (id: string) => {
    setSections((prev) => ({
      ...prev,
      [activePage]: currentSections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const handleReorderSections = (reordered: V2SectionConfig[]) => {
    setSections((prev) => ({ ...prev, [activePage]: reordered }));
  };

  // Save handler
  const handleSave = async () => {
    if (!store) return;
    setSaving(true);
    try {
      const existingSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = {
        ...existingSettings,
        proThemeConfig: {
          theme: selectedTheme,
          sections,
        },
      };

      const { error, data } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id)
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Saved successfully!' });
      if (data) setStore(data as typeof store);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // Publish handler
  const handlePublish = async () => {
    await handleSave();
    setPublishing(true);
    setTimeout(() => {
      setPublishing(false);
      toast({ title: 'Published!', description: 'Your changes are now live.' });
    }, 1000);
  };

  // Preview width based on device
  const previewWidth = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  }[previewDevice];

  if (!store) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Theme Gallery View
  if (viewMode === 'themes') {
    return (
      <div className="h-full bg-background overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          <ThemeGallery
            selectedTheme={selectedTheme}
            onSelectTheme={handleSelectTheme}
            onPreviewTheme={(theme) => {
              // Could open a preview modal
              handleSelectTheme(theme);
            }}
          />
        </div>
      </div>
    );
  }

  // Editor View - 3-panel Shopify-style layout
  return (
    <div className="h-screen flex flex-col bg-muted/30 overflow-hidden">
      {/* Top Toolbar */}
      <header className="flex items-center justify-between px-4 py-2 bg-background border-b z-50">
        <div className="flex items-center gap-4">
          {/* Back to themes */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('themes')}
            className="gap-2"
          >
            <LayoutGrid className="h-4 w-4" />
            Themes
          </Button>

          {/* Current theme badge */}
          <Badge variant="secondary" className="hidden sm:flex gap-1.5">
            <Palette className="h-3.5 w-3.5" />
            {themeGallery.find(t => t.id === selectedTheme)?.name || 'Custom'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Device Toggle */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {[
              { id: 'desktop', icon: Monitor },
              { id: 'tablet', icon: Tablet },
              { id: 'mobile', icon: Smartphone },
            ].map((device) => (
              <button
                key={device.id}
                onClick={() => setPreviewDevice(device.id as typeof previewDevice)}
                className={cn(
                  'p-1.5 rounded transition-colors',
                  previewDevice === device.id
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <device.icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Preview */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(`/store/${store.slug}`, '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-1.5" />
            Preview
          </Button>

          {/* Save */}
          <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-1.5" />
            )}
            Save
          </Button>

          {/* Publish */}
          <Button size="sm" onClick={handlePublish} disabled={publishing}>
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
            ) : (
              <Send className="h-4 w-4 mr-1.5" />
            )}
            Publish
          </Button>
        </div>
      </header>

      {/* Main Content - 3 Panel Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Page Structure */}
        <div className="w-64 flex-shrink-0">
          <PageStructure
            activePage={activePage}
            sections={currentSections}
            selectedSectionId={selectedSectionId}
            onPageChange={setActivePage}
            onSectionSelect={setSelectedSectionId}
            onSectionToggle={handleToggleSection}
            onSectionDelete={handleDeleteSection}
            onSectionDuplicate={handleDuplicateSection}
            onSectionsReorder={handleReorderSections}
            onAddSection={() => setShowSectionLibrary(true)}
          />
        </div>

        {/* Center Panel - Live Preview */}
        <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
          <div
            className="h-full bg-background rounded-lg shadow-lg overflow-auto transition-all duration-300"
            style={{ width: previewWidth, maxWidth: '100%' }}
          >
            <V2LivePreview
              sections={currentSections.filter((s) => s.enabled)}
              viewMode={previewDevice}
              selectedSectionId={selectedSectionId}
              onSelectSection={setSelectedSectionId}
              storeName={store.name}
              storeSlug={store.slug}
            />
          </div>
        </div>

        {/* Right Panel - Section Settings */}
        <div className="w-80 flex-shrink-0">
          <SectionSettingsPanel
            section={selectedSection || null}
            onUpdate={handleUpdateSection}
            onClose={() => setSelectedSectionId(null)}
          />
        </div>
      </div>

      {/* Section Library Sheet */}
      <Sheet open={showSectionLibrary} onOpenChange={setShowSectionLibrary}>
        <SheetContent side="left" className="w-[360px] p-0">
          <SectionLibrary
            onAddSection={handleAddSection}
            currentTheme={selectedTheme}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
