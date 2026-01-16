// Enhanced Theme Builder UI with modern UX
import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '@/hooks/useStore';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save,
  Loader2,
  Eye,
  RotateCcw,
  Monitor,
  Smartphone,
  Tablet,
  Send,
  Store,
  History,
  Download,
  Palette,
  Sparkles,
  Check,
  ArrowRight,
  Settings2,
  Layout,
  ShoppingBag,
  Shirt,
  Cpu,
  Pizza,
  Heart,
  Baby,
  Gem,
  Home,
  Zap,
  PanelLeft,
  PanelLeftClose,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Theme imports
import {
  BusinessTheme,
  ThemeBuilderConfig,
  createDefaultThemeBuilderConfig,
} from '@/lib/themeBuilder';
import { V2SectionConfig, createV2Section, V2SectionType } from '@/components/storefront/v2/registry';
import { V2LivePreview } from './V2LivePreview';
import { BrandingPanel } from './theme-builder/BrandingPanel';
import { FeatureToggles } from './theme-builder/FeatureToggles';
import { PublishDialog } from './theme-builder/PublishDialog';
import { ExportImportDialog } from './theme-builder/ExportImportDialog';
import { ThemeMarketplace } from './theme-builder/ThemeMarketplace';
import { VersionHistory, saveThemeVersion } from './theme-builder/VersionHistory';

// Theme display info
interface ThemeDisplayInfo {
  id: BusinessTheme;
  name: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  previewImage: string;
  defaultSections: V2SectionType[];
}

const themeDisplayInfo: ThemeDisplayInfo[] = [
  {
    id: 'clothing-accessories',
    name: 'Fashion & Accessories',
    description: 'Modern, editorial design for clothing and accessories stores',
    icon: <Shirt className="h-5 w-5" />,
    features: ['Lookbook Gallery', 'Size Guide', 'Style Gallery'],
    previewImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-carousel', 'v2-lookbook-grid', 'v2-featured-collection', 'v2-product-carousel', 'v2-testimonials', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'electronics-technology',
    name: 'Electronics & Technology',
    description: 'Clean, tech-focused design with spec comparisons',
    icon: <Cpu className="h-5 w-5" />,
    features: ['Spec Comparison', 'Feature Highlights', 'Bundle Builder'],
    previewImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-fullscreen', 'v2-category-grid', 'v2-flash-deals', 'v2-spec-table', 'v2-product-grid', 'v2-trust-badges', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'food-beverages',
    name: 'Food & Beverages',
    description: 'Appetizing design with recipe integration',
    icon: <Pizza className="h-5 w-5" />,
    features: ['Recipe Cards', 'Nutrition Info', 'Meal Planner'],
    previewImage: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-split', 'v2-category-carousel', 'v2-recipe-card', 'v2-flash-deals', 'v2-product-grid', 'v2-testimonials', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'health-beauty',
    name: 'Health & Beauty',
    description: 'Elegant, clean design for cosmetics and wellness',
    icon: <Heart className="h-5 w-5" />,
    features: ['Before/After Gallery', 'Ingredient Spotlight', 'Beauty Quiz'],
    previewImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-grid', 'v2-before-after', 'v2-featured-collection', 'v2-product-carousel', 'v2-trust-badges', 'v2-testimonials', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'toys-baby',
    name: 'Toys & Baby',
    description: 'Playful, family-friendly design with age filtering',
    icon: <Baby className="h-5 w-5" />,
    features: ['Age Filter', 'Safety Badges', 'Gift Finder'],
    previewImage: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-fullscreen', 'v2-age-filter', 'v2-featured-collection', 'v2-product-grid', 'v2-promo-banner', 'v2-trust-badges', 'v2-testimonials', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'jewelry-watches',
    name: 'Jewelry & Watches',
    description: 'Luxurious design with high-end product showcases',
    icon: <Gem className="h-5 w-5" />,
    features: ['360° View', 'Ring Sizer', 'Gemstone Guide'],
    previewImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-category-grid', 'v2-jewelry-showcase', 'v2-image-gallery', 'v2-testimonials', 'v2-trust-badges', 'v2-newsletter', 'v2-footer'],
  },
  {
    id: 'home-garden',
    name: 'Home & Garden',
    description: 'Warm, inviting design with room visualization',
    icon: <Home className="h-5 w-5" />,
    features: ['Room Visualizer', 'Dimension Guide', 'Material Showcase'],
    previewImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&h=600&fit=crop',
    defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-split', 'v2-category-grid', 'v2-room-visualizer', 'v2-featured-collection', 'v2-image-gallery', 'v2-product-carousel', 'v2-testimonials', 'v2-newsletter', 'v2-footer'],
  },
];

// Theme Card Component
function ThemeCard({
  theme,
  isSelected,
  onSelect,
}: {
  theme: ThemeDisplayInfo;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={cn(
        'relative w-full text-left rounded-2xl border-2 transition-all overflow-hidden group',
        isSelected
          ? 'border-primary ring-2 ring-primary/20 shadow-lg'
          : 'border-border hover:border-primary/50 hover:shadow-md'
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={theme.previewImage}
          alt={theme.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {isSelected && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-primary text-primary-foreground gap-1">
              <Check className="h-3 w-3" />
              Active
            </Badge>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <div className="p-2 rounded-xl bg-background/80 backdrop-blur-sm">
            {theme.icon}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <p className="text-lg font-bold mb-1">{theme.name}</p>
          <p className="text-sm opacity-90 line-clamp-2">{theme.description}</p>
        </div>
      </div>

      <div className="p-4 bg-card">
        <div className="flex flex-wrap gap-1.5">
          {theme.features.map((feature) => (
            <Badge key={feature} variant="secondary" className="text-xs">
              {feature}
            </Badge>
          ))}
        </div>
      </div>
    </motion.button>
  );
}

// Page type tabs
const pageTypes = [
  { id: 'homepage', label: 'Home', icon: Home },
  { id: 'collection', label: 'Collection', icon: Layout },
  { id: 'product', label: 'Product', icon: ShoppingBag },
];

export function ThemeBuilderV2() {
  const { store, setStore } = useStore();
  const { toast } = useToast();

  // State
  const [selectedTheme, setSelectedTheme] = useState<BusinessTheme>('clothing-accessories');
  const [activeTab, setActiveTab] = useState<'themes' | 'customize' | 'preview'>('themes');
  const [activePage, setActivePage] = useState<'homepage' | 'collection' | 'product'>('homepage');
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [sections, setSections] = useState<V2SectionConfig[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  
  // Config state
  const [config, setConfig] = useState<ThemeBuilderConfig>(() => createDefaultThemeBuilderConfig('clothing-accessories'));
  
  // Dialogs
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [exportImportOpen, setExportImportOpen] = useState(false);
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);

  // Undo/Redo
  const { state: historyConfig, set: setHistoryConfig, canUndo, canRedo, undo, redo, reset } = useUndoRedo(config);

  const savedConfigRef = useRef<ThemeBuilderConfig>(config);
  const hasUnsavedChanges = JSON.stringify(config) !== JSON.stringify(savedConfigRef.current);

  // Load theme sections when theme changes
  useEffect(() => {
    const themeInfo = themeDisplayInfo.find(t => t.id === selectedTheme);
    if (themeInfo) {
      const newSections = themeInfo.defaultSections.map(type => createV2Section(type));
      setSections(newSections);
    }
  }, [selectedTheme]);

  // Load saved config from store
  useEffect(() => {
    if (store?.settings) {
      const settings = store.settings as Record<string, unknown>;
      if (settings.themeBuilderConfig) {
        const savedConfig = settings.themeBuilderConfig as ThemeBuilderConfig;
        setConfig(savedConfig);
        setSelectedTheme(savedConfig.themeId);
        savedConfigRef.current = savedConfig;
        reset(savedConfig);
      }
    }
  }, [store?.settings, reset]);

  const handleThemeSelect = (theme: BusinessTheme) => {
    setSelectedTheme(theme);
    const newConfig = createDefaultThemeBuilderConfig(theme);
    setConfig(newConfig);
    const themeInfo = themeDisplayInfo.find(t => t.id === theme);
    toast({
      title: `${themeInfo?.name || 'Theme'} applied`,
      description: 'Customize it further or publish directly.',
    });
  };

  const updateConfig = useCallback((key: keyof ThemeBuilderConfig, value: unknown) => {
    setConfig((prev) => {
      const newConfig = { ...prev, [key]: value };
      setHistoryConfig(newConfig);
      return newConfig;
    });
  }, [setHistoryConfig]);

  // Save handler
  const handleSave = useCallback(async () => {
    if (!store) return;
    setSaving(true);
    try {
      const existingSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = { ...existingSettings, themeBuilderConfig: config };
      
      const { error, data } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id)
        .select()
        .single();

      if (error) throw error;
      
      savedConfigRef.current = config;
      toast({ title: 'Saved successfully!' });
      if (data) setStore(data as typeof store);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }, [store, config, setStore, toast]);

  // Publish handler
  const handlePublish = async () => {
    if (!store) return;
    setPublishing(true);
    try {
      const existingSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = { ...existingSettings, themeBuilderConfig: config, publishedAt: new Date().toISOString() };
      
      const { error, data } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id)
        .select()
        .single();
      
      if (error) throw error;
      
      await saveThemeVersion(store.id, config, undefined, 'Published via Theme Builder');
      
      savedConfigRef.current = config;
      toast({ title: 'Theme published!', description: 'Your changes are now live.' });
      if (data) setStore(data as typeof store);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to publish theme', variant: 'destructive' });
    } finally {
      setPublishing(false);
    }
  };

  const getThemeInfo = (themeId: BusinessTheme) => {
    return themeDisplayInfo.find(t => t.id === themeId);
  };

  if (!store) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentThemeInfo = getThemeInfo(selectedTheme);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold">Theme Builder</h1>
            </div>
            
            {currentThemeInfo && (
              <Badge variant="secondary" className="hidden sm:flex gap-1.5">
                {currentThemeInfo.icon}
                {currentThemeInfo.name}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 mr-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={undo}
                disabled={!canUndo}
                className="h-8 w-8"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <Button variant="outline" size="sm" onClick={() => window.open(`/store/${store.slug}`, '_blank')}>
              <Eye className="h-4 w-4 mr-1.5" />
              <span className="hidden sm:inline">Preview</span>
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSave} 
              disabled={saving || !hasUnsavedChanges}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-1.5" />}
              <span className="hidden sm:inline">Save</span>
            </Button>
            
            <Button size="sm" onClick={() => setPublishDialogOpen(true)}>
              <Send className="h-4 w-4 mr-1.5" />
              Publish
            </Button>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="px-6 pb-0">
          <div className="flex gap-1 border-b-0">
            {[
              { id: 'themes', label: 'Themes', icon: Sparkles },
              { id: 'customize', label: 'Customize', icon: Settings2 },
              { id: 'preview', label: 'Preview', icon: Eye },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors relative',
                  activeTab === tab.id
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {/* Themes Tab */}
          {activeTab === 'themes' && (
            <motion.div
              key="themes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full overflow-auto"
            >
              <div className="max-w-6xl mx-auto p-6">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-2">Choose Your Theme</h2>
                  <p className="text-muted-foreground">
                    Select a theme designed for your industry. Each theme includes optimized sections, product cards, and layouts.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {themeDisplayInfo.map((theme) => (
                    <ThemeCard
                      key={theme.id}
                      theme={theme}
                      isSelected={selectedTheme === theme.id}
                      onSelect={() => handleThemeSelect(theme.id)}
                    />
                  ))}
                </div>

                <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button
                    size="lg"
                    onClick={() => setActiveTab('customize')}
                    className="gap-2"
                  >
                    Customize Theme
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setMarketplaceOpen(true)}
                    className="gap-2"
                  >
                    <Store className="h-4 w-4" />
                    Browse Marketplace
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Customize Tab */}
          {activeTab === 'customize' && (
            <motion.div
              key="customize"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full overflow-auto"
            >
              <div className="max-w-4xl mx-auto p-6 space-y-8">
                {/* Current Theme Info */}
                {currentThemeInfo && (
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary">
                          {currentThemeInfo.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{currentThemeInfo.name}</h3>
                          <p className="text-muted-foreground mb-3">{currentThemeInfo.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {currentThemeInfo.features.map((feature) => (
                              <Badge key={feature} variant="secondary">{feature}</Badge>
                            ))}
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setActiveTab('themes')}>
                          Change Theme
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Branding */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Palette className="h-5 w-5 text-primary" />
                    Colors & Typography
                  </h3>
                  <Card>
                    <CardContent className="p-6">
                      <BrandingPanel
                        branding={config.branding}
                        onChange={(branding) => updateConfig('branding', branding)}
                        themeId={config.themeId}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Features */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Store Features
                  </h3>
                  <Card>
                    <CardContent className="p-6">
                      <FeatureToggles
                        features={config.features}
                        onChange={(features) => updateConfig('features', features)}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Advanced Tools */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-4 pb-8">
                  <Button variant="outline" size="sm" onClick={() => setExportImportOpen(true)}>
                    <Download className="h-4 w-4 mr-1.5" />
                    Import / Export
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setVersionHistoryOpen(true)}>
                    <History className="h-4 w-4 mr-1.5" />
                    Version History
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Preview Tab */}
          {activeTab === 'preview' && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex"
            >
              {/* Sidebar */}
              <div
                className={cn(
                  'border-r bg-muted/30 transition-all duration-300 flex-shrink-0',
                  sidebarCollapsed ? 'w-12' : 'w-64'
                )}
              >
                <div className="p-3 border-b flex items-center justify-between">
                  {!sidebarCollapsed && <span className="font-medium text-sm">Pages</span>}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  >
                    {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                  </Button>
                </div>
                
                {!sidebarCollapsed && (
                  <div className="p-3 space-y-1">
                    {pageTypes.map((page) => (
                      <button
                        key={page.id}
                        onClick={() => setActivePage(page.id as typeof activePage)}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                          activePage === page.id
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        )}
                      >
                        <page.icon className="h-4 w-4" />
                        {page.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Preview Area */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Preview Controls */}
                <div className="flex items-center justify-between p-3 border-b bg-background">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{activePage}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {sections.length} sections
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                    {[
                      { mode: 'desktop' as const, icon: Monitor },
                      { mode: 'tablet' as const, icon: Tablet },
                      { mode: 'mobile' as const, icon: Smartphone },
                    ].map(({ mode, icon: Icon }) => (
                      <button
                        key={mode}
                        onClick={() => setViewMode(mode)}
                        className={cn(
                          'p-2 rounded-md transition-colors',
                          viewMode === mode
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="flex-1 overflow-auto bg-muted/50 p-4">
                  <div
                    className={cn(
                      'mx-auto bg-background rounded-xl shadow-xl overflow-hidden border transition-all duration-300',
                      viewMode === 'mobile' && 'max-w-[375px]',
                      viewMode === 'tablet' && 'max-w-[768px]',
                      viewMode === 'desktop' && 'max-w-full'
                    )}
                  >
                    <V2LivePreview
                      sections={sections}
                      viewMode={viewMode}
                      selectedSectionId={selectedSectionId}
                      onSelectSection={setSelectedSectionId}
                      storeName={store.name}
                      storeSlug={store.slug}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Save Button */}
      <AnimatePresence>
        {hasUnsavedChanges && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              size="lg"
              onClick={handleSave}
              disabled={saving}
              className="shadow-xl rounded-full px-6 gap-2"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogs */}
      <PublishDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        currentConfig={config}
        savedConfig={savedConfigRef.current}
        onPublish={handlePublish}
        publishing={publishing}
      />
      
      <ExportImportDialog
        open={exportImportOpen}
        onOpenChange={setExportImportOpen}
        config={config}
        onImport={(importedConfig) => {
          setConfig(importedConfig);
          reset(importedConfig);
        }}
      />
      
      <ThemeMarketplace
        open={marketplaceOpen}
        onOpenChange={setMarketplaceOpen}
        onInstall={(newConfig) => {
          setConfig(newConfig);
          reset(newConfig);
          toast({ title: 'Theme installed!' });
        }}
        currentConfig={config}
        storeId={store?.id}
        storeName={store?.name}
      />
      
      <VersionHistory
        open={versionHistoryOpen}
        onOpenChange={setVersionHistoryOpen}
        storeId={store?.id}
        onRestore={(restoredConfig, version) => {
          setConfig(restoredConfig);
          reset(restoredConfig);
          toast({ title: `Restored to version ${version}` });
        }}
      />
    </div>
  );
}

export default ThemeBuilderV2;
