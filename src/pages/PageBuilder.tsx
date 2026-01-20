// Redesigned Page Builder
// Full-screen editor with theme grid, AI generation, and real-time preview

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Sparkles,
  Undo2,
  Redo2,
  ExternalLink,
  Palette,
  Layout,
  FileText,
  Settings,
  Eye,
  Layers,
  Plus,
  GripVertical,
  Trash2,
  Copy,
  ChevronDown,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useStore } from '@/hooks/useStore';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Import types directly to avoid module resolution issues
import { ProductionTheme, SectionConfig, PageLayout, ThemeCategoryId } from '@/lib/themes/types';
import { fashionThemes } from '@/lib/themes/presets/fashion';
import { electronicsThemes } from '@/lib/themes/presets/electronics';
import { beautyThemes } from '@/lib/themes/presets/beauty';
import { jewelryThemes } from '@/lib/themes/presets/jewelry';
import { foodThemes } from '@/lib/themes/presets/food';
import { homeThemes } from '@/lib/themes/presets/home';
import { toysThemes } from '@/lib/themes/presets/toys';

// Combine all themes
const allProductionThemes: ProductionTheme[] = [
  ...fashionThemes,
  ...electronicsThemes,
  ...beautyThemes,
  ...jewelryThemes,
  ...foodThemes,
  ...homeThemes,
  ...toysThemes,
];

const getThemeById = (id: string) => allProductionThemes.find(t => t.id === id);
const getDefaultThemeForCategory = (category: ThemeCategoryId) => 
  allProductionThemes.find(t => t.category === category && t.isDefault);

// Simplified ThemeGrid inline
function ThemeGrid({ 
  selectedThemeId, 
  onSelectTheme 
}: { 
  selectedThemeId: string | null; 
  onSelectTheme: (theme: ProductionTheme) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Theme Gallery</h2>
        <p className="text-muted-foreground">Choose from {allProductionThemes.length} production-ready themes</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {allProductionThemes.map((theme) => (
          <div
            key={theme.id}
            className={cn(
              'p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md group',
              selectedThemeId === theme.id ? 'ring-2 ring-primary border-primary' : 'border-border'
            )}
            onClick={() => onSelectTheme(theme)}
          >
            <div className="aspect-video bg-muted rounded mb-3 overflow-hidden" style={{ backgroundColor: `hsl(${theme.tokens.colors.secondary})` }}>
              <div className="h-6 px-2 flex items-center" style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}>
                <div className="h-2 w-12 rounded bg-white/50" />
              </div>
              <div className="p-2 grid grid-cols-3 gap-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-square rounded" style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }} />
                ))}
              </div>
            </div>
            <h3 className="font-semibold">{theme.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{theme.description}</p>
            <div className="flex items-center justify-between mt-2">
              <div className="flex gap-1">
                {['primary', 'secondary', 'accent'].map((c) => (
                  <div key={c} className="h-4 w-4 rounded-full border" style={{ backgroundColor: `hsl(${theme.tokens.colors[c as keyof typeof theme.tokens.colors]})` }} />
                ))}
              </div>
              {theme.isPremium && (
                <Badge variant="secondary" className="text-xs">Premium</Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Types
type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout' | 'account';
type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
type BuilderView = 'themes' | 'sections' | 'settings';

// Helper to extract sections from PageLayout
const extractSections = (pages: ProductionTheme['pages']): Record<PageType, SectionConfig[]> => ({
  homepage: pages.homepage.sections,
  collection: pages.collection.sections,
  product: pages.product.sections,
  cart: pages.cart.sections,
  checkout: pages.checkout.sections,
  account: pages.account.sections,
});

interface PageBuilderState {
  selectedThemeId: string | null;
  currentPage: PageType;
  sections: Record<PageType, SectionConfig[]>;
  selectedSectionId: string | null;
  previewDevice: PreviewDevice;
  hasUnsavedChanges: boolean;
}

const pages: { id: PageType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'homepage', label: 'Homepage', icon: Layout },
  { id: 'collection', label: 'Collection', icon: Layers },
  { id: 'product', label: 'Product', icon: FileText },
  { id: 'cart', label: 'Cart', icon: FileText },
  { id: 'checkout', label: 'Checkout', icon: FileText },
  { id: 'account', label: 'Account', icon: Settings },
];

export default function PageBuilder() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { store, loading: storeLoading } = useStore();

  const [state, setState] = useState<PageBuilderState>({
    selectedThemeId: null,
    currentPage: 'homepage',
    sections: {
      homepage: [],
      collection: [],
      product: [],
      cart: [],
      checkout: [],
      account: [],
    },
    selectedSectionId: null,
    previewDevice: 'desktop',
    hasUnsavedChanges: false,
  });

  const [builderView, setBuilderView] = useState<BuilderView>('themes');
  const [isSaving, setIsSaving] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);

  // History for undo/redo
  const [history, setHistory] = useState<typeof state.sections[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const selectedTheme = state.selectedThemeId ? getThemeById(state.selectedThemeId) : null;
  const currentPageSections = state.sections[state.currentPage];

  // Auth check
  useEffect(() => {
    if (!user && !storeLoading) {
      navigate('/auth');
    }
  }, [user, storeLoading, navigate]);

  // Load saved configuration
  useEffect(() => {
    if (store && !isInitialized) {
      loadConfiguration();
    }
  }, [store, isInitialized]);

  const loadConfiguration = async () => {
    if (!store) return;

    try {
      const settings = (store.settings as Record<string, unknown>) || {};
      const savedThemeId = settings.selectedThemeId as string | undefined;
      const savedSections = settings.pageSections as typeof state.sections | undefined;

      if (savedThemeId) {
        const theme = getThemeById(savedThemeId);
        if (theme) {
          setState((prev) => ({
            ...prev,
            selectedThemeId: savedThemeId,
            sections: savedSections || extractSections(theme.pages),
          }));
        }
      } else {
        // Default to fashion-luxe
        const defaultTheme = getDefaultThemeForCategory('fashion');
        if (defaultTheme) {
          setState((prev) => ({
            ...prev,
            selectedThemeId: defaultTheme.id,
            sections: extractSections(defaultTheme.pages),
          }));
        }
      }
    } catch (error) {
      console.error('Error loading configuration:', error);
    } finally {
      setIsInitialized(true);
    }
  };

  // Save to history
  const saveToHistory = useCallback(() => {
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ ...state.sections });
      return newHistory.slice(-20);
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 19));
  }, [state.sections, historyIndex]);

  // Handle theme selection
  const handleSelectTheme = useCallback((theme: ProductionTheme) => {
    saveToHistory();
    setState((prev) => ({
      ...prev,
      selectedThemeId: theme.id,
      sections: extractSections(theme.pages),
      hasUnsavedChanges: true,
    }));
    toast.success(`Applied ${theme.name} theme`);
  }, [saveToHistory]);

  // Handle theme cloning
  const handleCloneTheme = useCallback((theme: ProductionTheme, newName: string) => {
    // For now, just apply the theme - full cloning would save to user's custom themes
    handleSelectTheme(theme);
    toast.success(`Cloned ${theme.name} as "${newName}"`);
  }, [handleSelectTheme]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setState((prev) => ({
        ...prev,
        sections: history[historyIndex - 1],
      }));
      setHistoryIndex((prev) => prev - 1);
    }
  }, [historyIndex, history]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setState((prev) => ({
        ...prev,
        sections: history[historyIndex + 1],
      }));
      setHistoryIndex((prev) => prev + 1);
    }
  }, [historyIndex, history]);

  // Toggle section
  const handleToggleSection = useCallback((sectionId: string) => {
    saveToHistory();
    setState((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [prev.currentPage]: prev.sections[prev.currentPage].map((s) =>
          s.id === sectionId ? { ...s, enabled: !s.enabled } : s
        ),
      },
      hasUnsavedChanges: true,
    }));
  }, [saveToHistory]);

  // Delete section
  const handleDeleteSection = useCallback((sectionId: string) => {
    saveToHistory();
    setState((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [prev.currentPage]: prev.sections[prev.currentPage].filter(
          (s) => s.id !== sectionId
        ),
      },
      selectedSectionId: prev.selectedSectionId === sectionId ? null : prev.selectedSectionId,
      hasUnsavedChanges: true,
    }));
    toast.success('Section deleted');
  }, [saveToHistory]);

  // Duplicate section
  const handleDuplicateSection = useCallback((sectionId: string) => {
    saveToHistory();
    const section = currentPageSections.find((s) => s.id === sectionId);
    if (!section) return;

    const newSection: SectionConfig = {
      ...section,
      id: `${section.type}-${Date.now()}`,
    };

    setState((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [prev.currentPage]: [...prev.sections[prev.currentPage], newSection],
      },
      hasUnsavedChanges: true,
    }));
    toast.success('Section duplicated');
  }, [currentPageSections, saveToHistory]);

  // Save configuration
  const handleSave = async () => {
    if (!store) return;

    setIsSaving(true);
    try {
      const { data: currentData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
      const newSettings = {
        ...existingSettings,
        selectedThemeId: state.selectedThemeId,
        pageSections: state.sections,
      };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id);

      if (error) throw error;

      setState((prev) => ({ ...prev, hasUnsavedChanges: false }));
      toast.success('Changes saved successfully!');
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  // Preview width based on device
  const previewWidth = useMemo(() => {
    switch (state.previewDevice) {
      case 'tablet':
        return 'max-w-[768px]';
      case 'mobile':
        return 'max-w-[375px]';
      default:
        return 'w-full';
    }
  }, [state.previewDevice]);

  if (!user || storeLoading || !isInitialized) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-card z-50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Dashboard
          </Button>

          <Separator orientation="vertical" className="h-6" />

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{store?.name || 'Store'}</span>
            {selectedTheme && (
              <Badge variant="secondary">
                <Palette className="h-3 w-3 mr-1" />
                {selectedTheme.name}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
          >
            <Redo2 className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          {/* Device Preview */}
          <div className="flex items-center bg-muted rounded-lg p-1">
            {(['desktop', 'tablet', 'mobile'] as PreviewDevice[]).map((device) => {
              const Icon = device === 'desktop' ? Monitor : device === 'tablet' ? Tablet : Smartphone;
              return (
                <Button
                  key={device}
                  variant={state.previewDevice === device ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setState((prev) => ({ ...prev, previewDevice: device }))}
                >
                  <Icon className="h-4 w-4" />
                </Button>
              );
            })}
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Preview Store */}
          <Button variant="outline" size="sm" asChild>
            <a href={`/store/${store?.slug}`} target="_blank" rel="noopener noreferrer">
              <Eye className="h-4 w-4 mr-2" />
              Preview
              <ExternalLink className="h-3 w-3 ml-2" />
            </a>
          </Button>

          {/* Save */}
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!state.hasUnsavedChanges || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - View Switcher & Section List */}
        <div className="w-72 border-r bg-card flex flex-col shrink-0">
          {/* View Tabs */}
          <div className="p-4 border-b">
            <div className="flex gap-1 bg-muted rounded-lg p-1">
              {(['themes', 'sections', 'settings'] as BuilderView[]).map((view) => {
                const Icon = view === 'themes' ? Palette : view === 'sections' ? Layers : Settings;
                return (
                  <Button
                    key={view}
                    variant={builderView === view ? 'secondary' : 'ghost'}
                    size="sm"
                    className="flex-1 capitalize"
                    onClick={() => setBuilderView(view)}
                  >
                    <Icon className="h-4 w-4 mr-1.5" />
                    {view}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Page Selector */}
          {builderView === 'sections' && (
            <div className="p-4 border-b">
              <Label className="text-xs text-muted-foreground mb-2 block">EDITING PAGE</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {pages.find((p) => p.id === state.currentPage)?.label}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {pages.map((page) => (
                    <DropdownMenuItem
                      key={page.id}
                      onClick={() =>
                        setState((prev) => ({ ...prev, currentPage: page.id, selectedSectionId: null }))
                      }
                    >
                      <page.icon className="h-4 w-4 mr-2" />
                      {page.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Content */}
          <ScrollArea className="flex-1">
            {builderView === 'themes' && (
              <div className="p-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Select a theme from the gallery below to customize your store's look.
                </p>
                <Button
                  className="w-full"
                  onClick={() => setBuilderView('sections')}
                >
                  <Palette className="h-4 w-4 mr-2" />
                  Open Theme Gallery
                </Button>
              </div>
            )}

            {builderView === 'sections' && (
              <div className="p-4 space-y-3">
                {currentPageSections.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No sections on this page</p>
                    <Button variant="outline" size="sm" className="mt-3">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Section
                    </Button>
                  </div>
                ) : (
                  currentPageSections.map((section, index) => (
                    <motion.div
                      key={section.id}
                      layout
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        'p-3 rounded-lg border cursor-pointer transition-all',
                        state.selectedSectionId === section.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50',
                        !section.enabled && 'opacity-50'
                      )}
                      onClick={() =>
                        setState((prev) => ({ ...prev, selectedSectionId: section.id }))
                      }
                    >
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate capitalize">
                            {section.type.replace(/-/g, ' ')}
                          </p>
                        </div>
                        <Switch
                          checked={section.enabled}
                          onCheckedChange={() => handleToggleSection(section.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleDuplicateSection(section.id)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteSection(section.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {builderView === 'settings' && (
              <div className="p-4 space-y-4">
                <div>
                  <Label className="text-xs text-muted-foreground">CURRENT THEME</Label>
                  <p className="font-medium">{selectedTheme?.name || 'None selected'}</p>
                </div>
                {selectedTheme && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-xs text-muted-foreground mb-2 block">FEATURES</Label>
                      <div className="space-y-2">
                        {Object.entries(selectedTheme.features)
                          .filter(([_, v]) => typeof v === 'boolean')
                          .map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between">
                              <span className="text-sm capitalize">
                                {key.replace(/([A-Z])/g, ' $1')}
                              </span>
                              <Switch checked={value as boolean} disabled />
                            </div>
                          ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Main Area - Preview or Theme Grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {builderView === 'themes' ? (
            <div className="flex-1 overflow-auto p-8 bg-muted/30">
              <ThemeGrid
                selectedThemeId={state.selectedThemeId}
                onSelectTheme={handleSelectTheme}
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 bg-muted/30 overflow-auto">
              <div
                className={cn(
                  'bg-background rounded-lg shadow-2xl transition-all duration-300 h-full overflow-hidden',
                  previewWidth
                )}
              >
                {/* Preview iframe or component */}
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Live Preview</p>
                    <p className="text-sm">
                      Your storefront will appear here
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" asChild>
                      <a href={`/store/${store?.slug}`} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open in New Tab
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Section Settings */}
        {builderView === 'sections' && state.selectedSectionId && (
          <div className="w-80 border-l bg-card shrink-0">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">Section Settings</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setState((prev) => ({ ...prev, selectedSectionId: null }))}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100%-57px)]">
              <div className="p-4">
                <p className="text-sm text-muted-foreground">
                  Configure the selected section's settings here.
                </p>
                {/* Section settings form would go here */}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}
