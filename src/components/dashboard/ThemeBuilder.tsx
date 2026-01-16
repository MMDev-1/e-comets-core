import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '@/hooks/useStore';
import { useSubscription } from '@/hooks/useSubscription';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { 
  Save, Loader2, Eye, RotateCcw, Monitor, Smartphone, Tablet,
  Palette, Layout, Layers, ToggleLeft, Sparkles, Code,
  Home, ShoppingBag, FolderOpen, Menu, ShoppingCart,
  Undo2, Redo2, Upload, Download, Send, Store, History,
  Maximize2, Minimize2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Theme Builder Components
import { ThemeSelector } from './theme-builder/ThemeSelector';
import { BrandingPanel } from './theme-builder/BrandingPanel';
import { SectionEditor } from './theme-builder/SectionEditor';
import { FeatureToggles } from './theme-builder/FeatureToggles';
import { AIAssistant } from './theme-builder/AIAssistant';
import { CustomHtmlEditor } from './theme-builder/CustomHtmlEditor';
import { PublishDialog } from './theme-builder/PublishDialog';
import { ExportImportDialog } from './theme-builder/ExportImportDialog';
import { ThemeMarketplace } from './theme-builder/ThemeMarketplace';
import { VersionHistory, saveThemeVersion } from './theme-builder/VersionHistory';
import { ThemePreviewDialog } from './theme-builder/ThemePreviewDialog';

// Theme Builder Types
import {
  BusinessTheme,
  ThemeBuilderConfig,
  SectionConfig,
  SectionType,
  businessThemes,
  createDefaultThemeBuilderConfig,
  createDefaultSection,
  applyThemeStyles,
} from '@/lib/themeBuilder';

// Live Preview Component
function LivePreview({ 
  config, 
  viewMode,
  activePage,
  isExpanded,
}: { 
  config: ThemeBuilderConfig; 
  viewMode: 'desktop' | 'tablet' | 'mobile';
  activePage: string;
  isExpanded?: boolean;
}) {
  const { branding } = config;
  
  return (
    <div className={cn(
      'bg-muted rounded-lg overflow-hidden border shadow-inner transition-all duration-300 mx-auto',
      viewMode === 'mobile' ? 'w-[375px]' : viewMode === 'tablet' ? 'w-[768px]' : 'w-full'
    )}>
      {/* Browser Chrome */}
      <div className="bg-background border-b px-3 py-2 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 mx-4">
          <div className="bg-muted rounded-full px-3 py-1 text-xs text-muted-foreground text-center">
            yourstore.ecomets.com/{activePage === 'homepage' ? '' : activePage}
          </div>
        </div>
      </div>
      
      {/* Preview Content */}
      <div 
        className="h-full overflow-auto"
        style={{
          '--primary': branding.colors.primary,
          '--primary-foreground': branding.colors.primaryForeground,
          '--background': branding.colors.background,
          '--foreground': branding.colors.foreground,
          '--card': branding.colors.card,
          '--card-foreground': branding.colors.cardForeground,
          '--muted': branding.colors.muted,
          '--muted-foreground': branding.colors.mutedForeground,
          '--accent': branding.colors.accent,
          '--border': branding.colors.border,
          fontFamily: `"${branding.typography.bodyFont}", system-ui, sans-serif`,
        } as React.CSSProperties}
      >
        {/* Header Preview */}
        <header 
          className="px-4 py-3 flex items-center justify-between border-b sticky top-0 z-10"
          style={{ 
            backgroundColor: `hsl(${branding.colors.background})`,
            borderColor: `hsl(${branding.colors.border})`,
          }}
        >
          <div className="flex items-center gap-4">
            {branding.layout.headerStyle === 'minimal' && (
              <Menu className="h-5 w-5" style={{ color: `hsl(${branding.colors.foreground})` }} />
            )}
            <span 
              className="font-semibold"
              style={{ 
                fontFamily: `"${branding.typography.displayFont}", serif`,
                color: `hsl(${branding.colors.foreground})`,
                fontWeight: branding.typography.headingWeight,
              }}
            >
              Your Store
            </span>
          </div>
          {branding.layout.headerStyle !== 'minimal' && (
            <nav className="hidden md:flex gap-6 text-sm" style={{ color: `hsl(${branding.colors.foreground})` }}>
              <span>Shop</span>
              <span>Collections</span>
              <span>About</span>
            </nav>
          )}
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-5 w-5" style={{ color: `hsl(${branding.colors.foreground})` }} />
          </div>
        </header>

        {/* Page Content Based on Active Page */}
        {activePage === 'homepage' && (
          <div style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
            {/* Hero Section */}
            <div 
              className="relative flex items-center justify-center"
              style={{ 
                backgroundColor: `hsl(${branding.colors.primary})`,
                minHeight: '50vh',
              }}
            >
              <div className="text-center px-4 py-12">
                <h1 
                  className="text-3xl md:text-4xl mb-4"
                  style={{ 
                    fontFamily: `"${branding.typography.displayFont}", serif`,
                    color: `hsl(${branding.colors.primaryForeground})`,
                    fontWeight: branding.typography.headingWeight,
                    letterSpacing: branding.typography.letterSpacing === 'wide' ? '0.05em' : 'normal',
                  }}
                >
                  New Collection
                </h1>
                <p 
                  className="mb-6 opacity-90"
                  style={{ color: `hsl(${branding.colors.primaryForeground})` }}
                >
                  Discover our latest arrivals
                </p>
                <button 
                  className="px-6 py-3 font-medium transition-transform hover:scale-105"
                  style={{ 
                    backgroundColor: `hsl(${branding.colors.background})`,
                    color: `hsl(${branding.colors.foreground})`,
                    borderRadius: branding.layout.borderRadius === 'none' ? '0' : 
                                  branding.layout.borderRadius === 'small' ? '0.25rem' :
                                  branding.layout.borderRadius === 'large' ? '0.75rem' : '0.375rem',
                  }}
                >
                  Shop Now
                </button>
              </div>
            </div>

            {/* Categories Preview */}
            <div className="p-6 md:p-8" style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
              <h2 
                className="text-xl md:text-2xl mb-6 text-center"
                style={{ 
                  fontFamily: `"${branding.typography.displayFont}", serif`,
                  color: `hsl(${branding.colors.foreground})`,
                  fontWeight: branding.typography.headingWeight,
                }}
              >
                Shop by Category
              </h2>
              <div className={cn(
                'grid gap-4',
                branding.layout.gridColumns === 3 ? 'grid-cols-3' : 
                branding.layout.gridColumns === 5 ? 'grid-cols-5' : 'grid-cols-4'
              )}>
                {['Women', 'Men', 'Accessories'].map((cat, i) => (
                  <div 
                    key={i}
                    className="aspect-square flex items-end justify-center p-4"
                    style={{ 
                      backgroundColor: `hsl(${branding.colors.muted})`,
                      borderRadius: branding.layout.borderRadius === 'none' ? '0' : 
                                    branding.layout.borderRadius === 'small' ? '0.25rem' :
                                    branding.layout.borderRadius === 'large' ? '0.75rem' : '0.5rem',
                    }}
                  >
                    <span 
                      className="font-medium text-sm"
                      style={{ color: `hsl(${branding.colors.foreground})` }}
                    >
                      {cat}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Products Preview */}
            <div className="p-6 md:p-8" style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
              <h2 
                className="text-xl md:text-2xl mb-6 text-center"
                style={{ 
                  fontFamily: `"${branding.typography.displayFont}", serif`,
                  color: `hsl(${branding.colors.foreground})`,
                  fontWeight: branding.typography.headingWeight,
                }}
              >
                Featured Products
              </h2>
              <div className={cn(
                'grid gap-4',
                branding.layout.gridColumns === 3 ? 'grid-cols-2 md:grid-cols-3' : 
                branding.layout.gridColumns === 5 ? 'grid-cols-2 md:grid-cols-5' : 'grid-cols-2 md:grid-cols-4'
              )}>
                {[1, 2, 3, 4].map((i) => (
                  <div 
                    key={i}
                    className="overflow-hidden"
                    style={{ 
                      backgroundColor: `hsl(${branding.colors.card})`,
                      borderRadius: branding.layout.borderRadius === 'none' ? '0' : 
                                    branding.layout.borderRadius === 'small' ? '0.25rem' :
                                    branding.layout.borderRadius === 'large' ? '0.75rem' : '0.5rem',
                    }}
                  >
                    <div 
                      className="aspect-[3/4]"
                      style={{ backgroundColor: `hsl(${branding.colors.muted})` }}
                    />
                    <div className="p-3">
                      <div 
                        className="h-3 rounded mb-2"
                        style={{ backgroundColor: `hsl(${branding.colors.muted})`, width: '70%' }}
                      />
                      <div 
                        className="h-3 rounded"
                        style={{ backgroundColor: `hsl(${branding.colors.primary})`, width: '40%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Newsletter Preview */}
            {config.pages.homepage.sections.find(s => s.type === 'newsletter' && s.enabled) && (
              <div 
                className="p-8 md:p-12 text-center"
                style={{ backgroundColor: `hsl(${branding.colors.muted})` }}
              >
                <h3 
                  className="text-lg md:text-xl mb-2"
                  style={{ 
                    fontFamily: `"${branding.typography.displayFont}", serif`,
                    color: `hsl(${branding.colors.foreground})`,
                  }}
                >
                  Stay Updated
                </h3>
                <p className="text-sm mb-4" style={{ color: `hsl(${branding.colors.mutedForeground})` }}>
                  Subscribe for exclusive offers
                </p>
                <div className="flex gap-2 max-w-sm mx-auto">
                  <input 
                    placeholder="Enter your email"
                    className="flex-1 px-3 py-2 text-sm border"
                    style={{ 
                      backgroundColor: `hsl(${branding.colors.background})`,
                      borderColor: `hsl(${branding.colors.border})`,
                      borderRadius: branding.layout.borderRadius === 'none' ? '0' : '0.25rem',
                    }}
                  />
                  <button 
                    className="px-4 py-2 text-sm font-medium"
                    style={{ 
                      backgroundColor: `hsl(${branding.colors.primary})`,
                      color: `hsl(${branding.colors.primaryForeground})`,
                      borderRadius: branding.layout.borderRadius === 'none' ? '0' : '0.25rem',
                    }}
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            )}

            {/* Footer Preview */}
            <footer 
              className="p-6 md:p-8 border-t"
              style={{ 
                backgroundColor: `hsl(${branding.colors.card})`,
                borderColor: `hsl(${branding.colors.border})`,
              }}
            >
              <div className={cn(
                'grid gap-6 mb-6',
                branding.layout.footerStyle === 'mega' ? 'grid-cols-2 md:grid-cols-4' : 
                branding.layout.footerStyle === 'centered' ? 'grid-cols-1 text-center' : 'grid-cols-2 md:grid-cols-3'
              )}>
                <div>
                  <h4 className="font-medium mb-3" style={{ color: `hsl(${branding.colors.foreground})` }}>Shop</h4>
                  <div className="space-y-2 text-sm" style={{ color: `hsl(${branding.colors.mutedForeground})` }}>
                    <p>New Arrivals</p>
                    <p>Best Sellers</p>
                    <p>Sale</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-3" style={{ color: `hsl(${branding.colors.foreground})` }}>Help</h4>
                  <div className="space-y-2 text-sm" style={{ color: `hsl(${branding.colors.mutedForeground})` }}>
                    <p>Contact</p>
                    <p>Shipping</p>
                    <p>Returns</p>
                  </div>
                </div>
              </div>
              <div 
                className="pt-4 border-t text-center text-xs"
                style={{ 
                  borderColor: `hsl(${branding.colors.border})`,
                  color: `hsl(${branding.colors.mutedForeground})`,
                }}
              >
                © 2024 Your Store. All rights reserved.
              </div>
            </footer>
          </div>
        )}

        {activePage === 'product' && (
          <div className="p-6" style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
            <div className="grid md:grid-cols-2 gap-8">
              <div 
                className="aspect-square"
                style={{ 
                  backgroundColor: `hsl(${branding.colors.muted})`,
                  borderRadius: branding.layout.borderRadius === 'none' ? '0' : '0.5rem',
                }}
              />
              <div>
                <h1 
                  className="text-2xl mb-2"
                  style={{ 
                    fontFamily: `"${branding.typography.displayFont}", serif`,
                    color: `hsl(${branding.colors.foreground})`,
                    fontWeight: branding.typography.headingWeight,
                  }}
                >
                  Product Name
                </h1>
                <p className="text-xl mb-4" style={{ color: `hsl(${branding.colors.primary})` }}>$99.00</p>
                <p className="text-sm mb-6" style={{ color: `hsl(${branding.colors.mutedForeground})` }}>
                  Product description goes here. This is where you describe the amazing features of your product.
                </p>
                <button 
                  className="w-full py-3 font-medium"
                  style={{ 
                    backgroundColor: `hsl(${branding.colors.primary})`,
                    color: `hsl(${branding.colors.primaryForeground})`,
                    borderRadius: branding.layout.borderRadius === 'none' ? '0' : '0.375rem',
                  }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        )}

        {activePage === 'collection' && (
          <div className="p-6" style={{ backgroundColor: `hsl(${branding.colors.background})` }}>
            <h1 
              className="text-2xl mb-6"
              style={{ 
                fontFamily: `"${branding.typography.displayFont}", serif`,
                color: `hsl(${branding.colors.foreground})`,
                fontWeight: branding.typography.headingWeight,
              }}
            >
              Collection Name
            </h1>
            <div className={cn(
              'grid gap-4',
              branding.layout.gridColumns === 3 ? 'grid-cols-2 md:grid-cols-3' : 
              branding.layout.gridColumns === 5 ? 'grid-cols-2 md:grid-cols-5' : 'grid-cols-2 md:grid-cols-4'
            )}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div 
                  key={i}
                  className="overflow-hidden"
                  style={{ 
                    backgroundColor: `hsl(${branding.colors.card})`,
                    borderRadius: branding.layout.borderRadius === 'none' ? '0' : '0.5rem',
                  }}
                >
                  <div 
                    className="aspect-[3/4]"
                    style={{ backgroundColor: `hsl(${branding.colors.muted})` }}
                  />
                  <div className="p-3">
                    <div className="h-3 rounded mb-2" style={{ backgroundColor: `hsl(${branding.colors.muted})`, width: '70%' }} />
                    <div className="h-3 rounded" style={{ backgroundColor: `hsl(${branding.colors.primary})`, width: '40%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ThemeBuilder() {
  const { store, setStore } = useStore();
  const { canAccessFeature, plan, getUpgradeMessage } = useSubscription(store);
  const { toast } = useToast();
  
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');
  const [activePage, setActivePage] = useState('homepage');
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [exportImportOpen, setExportImportOpen] = useState(false);
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [themePreviewOpen, setThemePreviewOpen] = useState(false);
  
  // Track saved config for diff comparison
  const savedConfigRef = useRef<ThemeBuilderConfig | null>(
    (store?.settings as any)?.themeBuilderConfig || null
  );
  
  // Initialize config with undo/redo support
  const initialConfig = (store?.settings as any)?.themeBuilderConfig || createDefaultThemeBuilderConfig('clothing-accessories');
  const { 
    state: config, 
    set: setConfig, 
    undo, 
    redo, 
    reset: resetHistory,
    canUndo, 
    canRedo,
    historyLength,
    currentIndex,
  } = useUndoRedo<ThemeBuilderConfig>(initialConfig, { maxHistory: 50 });

  // AI usage state (would come from backend in real implementation)
  const [aiUsage, setAiUsage] = useState({
    used: 5,
    limit: plan === 'enterprise' ? 1000 : plan === 'business' ? 100 : plan === 'grow' ? 25 : 0,
    resetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Theme preview is handled inline in LivePreview component
  // Do NOT apply theme styles to document root from admin dashboard

  // Update handlers
  const updateConfig = useCallback(<K extends keyof ThemeBuilderConfig>(
    key: K,
    value: ThemeBuilderConfig[K]
  ) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleThemeChange = (themeId: BusinessTheme) => {
    const newConfig = createDefaultThemeBuilderConfig(themeId);
    // Preserve custom settings from current config
    newConfig.features = config.features;
    newConfig.customCSS = config.customCSS;
    setConfig(newConfig);
    toast({ title: `Applied ${businessThemes[themeId].name} theme` });
  };

  const handleAddSection = (type: SectionType) => {
    const currentPage = config.pages[activePage as keyof typeof config.pages];
    if (!currentPage || Array.isArray(currentPage)) return;
    
    const newSection = createDefaultSection(type, currentPage.sections.length);
    const updatedSections = [...currentPage.sections, newSection];
    
    setConfig(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [activePage]: {
          ...currentPage,
          sections: updatedSections,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));
  };

  const handleSectionsChange = (sections: SectionConfig[]) => {
    const currentPage = config.pages[activePage as keyof typeof config.pages];
    if (!currentPage || Array.isArray(currentPage)) return;
    
    setConfig(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [activePage]: {
          ...currentPage,
          sections,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));
  };

  const resetToDefault = () => {
    setConfig(createDefaultThemeBuilderConfig(config.themeId));
    toast({ title: 'Reset to default theme settings' });
  };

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
      toast({ title: 'Theme saved successfully!' });
      if (data) setStore(data as typeof store);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save theme', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }, [store, config, toast, setStore]);

  const handlePublish = async () => {
    if (!store) return;
    setPublishing(true);
    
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
      
      // Save version to history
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

  const handleInstallMarketplaceTheme = (newConfig: ThemeBuilderConfig) => {
    setConfig(newConfig);
    resetHistory(newConfig);
    toast({ title: 'Theme installed! Remember to publish your changes.' });
  };

  const handleRestoreVersion = (restoredConfig: ThemeBuilderConfig, versionNumber: number) => {
    setConfig(restoredConfig);
    resetHistory(restoredConfig);
    toast({ title: `Restored to version ${versionNumber}. Remember to publish your changes.` });
  };

  const handleImportTheme = (importedConfig: ThemeBuilderConfig) => {
    setConfig(importedConfig);
    resetHistory(importedConfig);
  };

  // AI Handlers (placeholder implementations)
  const handleGenerateSection = async (prompt: string) => {
    toast({ title: 'Generating section...', description: prompt });
    // Would call AI endpoint here
  };

  const handleImproveLayout = async (prompt: string) => {
    toast({ title: 'Improving layout...', description: prompt });
  };

  const handleRewriteContent = async (prompt: string) => {
    toast({ title: 'Rewriting content...', description: prompt });
  };

  const handleSuggestBranding = async () => {
    toast({ title: 'Suggesting branding improvements...' });
  };

  const handleUpgrade = () => {
    window.location.href = '/dashboard/subscription';
  };

  // Keyboard shortcuts for power users
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in an input field
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifierKey = isMac ? e.metaKey : e.ctrlKey;

      if (modifierKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) {
          undo();
          toast({ title: 'Undo', description: 'Reverted to previous state' });
        }
      } else if (modifierKey && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (canRedo) {
          redo();
          toast({ title: 'Redo', description: 'Restored next state' });
        }
      } else if (modifierKey && e.key === 's') {
        e.preventDefault();
        if (!saving && store) {
          handleSave();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo, saving, store, handleSave, toast]);

  if (!store) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentPageSections = (() => {
    const page = config.pages[activePage as keyof typeof config.pages];
    if (!page || Array.isArray(page)) return [];
    return page.sections;
  })();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-lg font-bold">Theme Builder</h1>
              <p className="text-xs text-muted-foreground">Design your store's look and feel</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Undo/Redo */}
            <TooltipProvider>
              <div className="flex items-center bg-muted rounded-lg p-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      onClick={undo} 
                      disabled={!canUndo}
                      className={cn(
                        'p-1.5 rounded-md transition-colors',
                        canUndo ? 'hover:bg-background/50' : 'opacity-40 cursor-not-allowed'
                      )}
                    >
                      <Undo2 className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Undo (Step {currentIndex}/{historyLength - 1})</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      onClick={redo} 
                      disabled={!canRedo}
                      className={cn(
                        'p-1.5 rounded-md transition-colors',
                        canRedo ? 'hover:bg-background/50' : 'opacity-40 cursor-not-allowed'
                      )}
                    >
                      <Redo2 className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Redo</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
            
            {/* View Mode Toggle */}
            <div className="flex items-center bg-muted rounded-lg p-1">
              <button 
                onClick={() => setViewMode('desktop')} 
                className={cn('p-1.5 rounded-md transition-colors', viewMode === 'desktop' ? 'bg-background shadow-sm' : 'hover:bg-background/50')}
                title="Desktop"
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setViewMode('tablet')} 
                className={cn('p-1.5 rounded-md transition-colors', viewMode === 'tablet' ? 'bg-background shadow-sm' : 'hover:bg-background/50')}
                title="Tablet"
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setViewMode('mobile')} 
                className={cn('p-1.5 rounded-md transition-colors', viewMode === 'mobile' ? 'bg-background shadow-sm' : 'hover:bg-background/50')}
                title="Mobile"
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
            
            {/* Marketplace & History */}
            <TooltipProvider>
              <div className="flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setMarketplaceOpen(true)}>
                      <Store className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Theme Marketplace</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setVersionHistoryOpen(true)}>
                      <History className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Version History</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setExportImportOpen(true)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Export / Import Theme</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
            
            <Button variant="outline" size="sm" onClick={resetToDefault}>
              <RotateCcw className="h-4 w-4 mr-1.5" />
              Reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.open(`/store/${store.slug}`, '_blank')}>
              <Eye className="h-4 w-4 mr-1.5" />
              Preview
            </Button>
            <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Save className="h-4 w-4 mr-1.5" />}
              Save Draft
            </Button>
            <Button size="sm" onClick={() => setPublishDialogOpen(true)}>
              <Send className="h-4 w-4 mr-1.5" />
              Publish
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - Stacked Layout */}
      <div className="flex flex-col">
        {/* Top Section - Full Width Preview */}
        <div className={cn(
          "bg-muted/50 border-b transition-all duration-300",
          previewExpanded ? "h-[70vh]" : "h-[45vh]"
        )}>
          <div className="h-full p-4 flex flex-col">
            {/* Preview Header with Size Controls */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">Live Preview</span>
                <div className="flex items-center bg-background rounded-lg p-1 shadow-sm border">
                  <button 
                    onClick={() => setViewMode('desktop')} 
                    className={cn(
                      'px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5',
                      viewMode === 'desktop' 
                        ? 'bg-primary text-primary-foreground shadow-sm' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Desktop
                  </button>
                  <button 
                    onClick={() => setViewMode('tablet')} 
                    className={cn(
                      'px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5',
                      viewMode === 'tablet' 
                        ? 'bg-primary text-primary-foreground shadow-sm' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                  >
                    <Tablet className="h-3.5 w-3.5" />
                    Tablet
                  </button>
                  <button 
                    onClick={() => setViewMode('mobile')} 
                    className={cn(
                      'px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5',
                      viewMode === 'mobile' 
                        ? 'bg-primary text-primary-foreground shadow-sm' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Mobile
                  </button>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setPreviewExpanded(!previewExpanded)}
                className="gap-1.5"
              >
                {previewExpanded ? (
                  <>
                    <Minimize2 className="h-4 w-4" />
                    Collapse
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-4 w-4" />
                    Expand
                  </>
                )}
              </Button>
            </div>
            
            {/* Preview Container */}
            <div className="flex-1 overflow-hidden">
              <LivePreview 
                config={config} 
                viewMode={viewMode}
                activePage={activePage}
                isExpanded={previewExpanded}
              />
            </div>
          </div>
        </div>

        {/* Bottom Section - Theme Selection & Branding */}
        <div className="flex-1 min-h-[calc(100vh-45vh-65px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="border-b px-4 bg-background">
              <TabsList className="h-12 bg-transparent p-0 gap-4">
                <TabsTrigger 
                  value="theme" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 text-sm gap-2"
                >
                  <Palette className="h-4 w-4" />
                  Select Theme
                </TabsTrigger>
                <TabsTrigger 
                  value="branding" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 text-sm gap-2"
                >
                  <Layout className="h-4 w-4" />
                  Branding
                </TabsTrigger>
                <TabsTrigger 
                  value="features" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 text-sm gap-2"
                >
                  <ToggleLeft className="h-4 w-4" />
                  Features
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 bg-muted/30 overflow-auto max-h-[calc(55vh-65px)]">
              <TabsContent value="theme" className="mt-0">
                <ThemeSelector 
                  selectedTheme={config.themeId} 
                  onSelectTheme={handleThemeChange} 
                />
              </TabsContent>
              
              <TabsContent value="branding" className="mt-0">
                <div className="max-w-4xl">
                  <BrandingPanel 
                    branding={config.branding} 
                    onChange={(branding) => updateConfig('branding', branding)} 
                    themeId={config.themeId}
                  />
                </div>
              </TabsContent>

              <TabsContent value="features" className="mt-0">
                <div className="max-w-4xl">
                  <FeatureToggles 
                    features={config.features} 
                    onChange={(features) => updateConfig('features', features)} 
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
      
      {/* Publish Dialog */}
      <PublishDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        currentConfig={config}
        savedConfig={savedConfigRef.current}
        onPublish={handlePublish}
        publishing={publishing}
      />
      
      {/* Export/Import Dialog */}
      <ExportImportDialog
        open={exportImportOpen}
        onOpenChange={setExportImportOpen}
        config={config}
        onImport={handleImportTheme}
      />
      
      {/* Theme Marketplace */}
      <ThemeMarketplace
        open={marketplaceOpen}
        onOpenChange={setMarketplaceOpen}
        onInstall={handleInstallMarketplaceTheme}
        currentConfig={config}
        storeId={store?.id}
        storeName={store?.name}
      />
      
      {/* Version History */}
      <VersionHistory
        open={versionHistoryOpen}
        onOpenChange={setVersionHistoryOpen}
        storeId={store?.id}
        onRestore={handleRestoreVersion}
      />
      
      {/* Theme Preview Dialog */}
      <ThemePreviewDialog
        open={themePreviewOpen}
        onOpenChange={setThemePreviewOpen}
        currentTheme={config.themeId}
        onSelectTheme={handleThemeChange}
      />
    </div>
  );
}
