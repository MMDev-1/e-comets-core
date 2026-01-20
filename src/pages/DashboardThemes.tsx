// Dashboard Themes Page
// Full-width theme selection grid with AI generation and clone functionality

import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Copy,
  Check,
  Eye,
  Palette,
  Search,
  Filter,
  Grid3X3,
  LayoutGrid,
  Star,
  Crown,
  Zap,
  ChevronRight,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useStore } from '@/hooks/useStore';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Import theme system
import { ProductionTheme, ThemeCategoryId } from '@/lib/themes/types';
import { themeCategoriesArray } from '@/lib/themes/categories';
import { fashionThemes } from '@/lib/themes/presets/fashion';
import { electronicsThemes } from '@/lib/themes/presets/electronics';
import { beautyThemes } from '@/lib/themes/presets/beauty';
import { jewelryThemes } from '@/lib/themes/presets/jewelry';
import { foodThemes } from '@/lib/themes/presets/food';
import { homeThemes } from '@/lib/themes/presets/home';
import { toysThemes } from '@/lib/themes/presets/toys';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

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

// Category icons
const categoryIcons: Record<ThemeCategoryId, React.ReactNode> = {
  fashion: <span className="text-lg">👗</span>,
  electronics: <span className="text-lg">🔌</span>,
  food: <span className="text-lg">🍔</span>,
  beauty: <span className="text-lg">💄</span>,
  jewelry: <span className="text-lg">💍</span>,
  home: <span className="text-lg">🏡</span>,
  toys: <span className="text-lg">🧸</span>,
};

// Theme card component
function ThemeCard({
  theme,
  isActive,
  onSelect,
  onPreview,
  onClone,
}: {
  theme: ProductionTheme;
  isActive: boolean;
  onSelect: () => void;
  onPreview: () => void;
  onClone: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      className={cn(
        'group relative rounded-xl border-2 transition-all duration-300 overflow-hidden cursor-pointer',
        isActive
          ? 'border-primary ring-2 ring-primary/20 shadow-lg'
          : 'border-border hover:border-primary/50 hover:shadow-md'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onSelect}
    >
      {/* Theme Preview */}
      <div
        className="aspect-[4/3] relative overflow-hidden"
        style={{ backgroundColor: `hsl(${theme.tokens.colors.background})` }}
      >
        {/* Mini header */}
        <div
          className="h-8 flex items-center px-3 gap-2"
          style={{ backgroundColor: `hsl(${theme.tokens.colors.card})` }}
        >
          <div
            className="h-4 w-4 rounded-full"
            style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
          />
          <div
            className="h-2 w-16 rounded"
            style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
          />
          <div className="flex-1" />
          <div
            className="h-2 w-8 rounded"
            style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
          />
        </div>

        {/* Hero section preview */}
        <div
          className="mx-3 mt-3 rounded-lg h-20 flex items-center justify-center"
          style={{ backgroundColor: `hsl(${theme.tokens.colors.secondary})` }}
        >
          <div
            className="h-3 w-24 rounded"
            style={{ backgroundColor: `hsl(${theme.tokens.colors.secondaryForeground})` }}
          />
        </div>

        {/* Product grid preview */}
        <div className="p-3 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-1">
              <div
                className="aspect-square rounded"
                style={{ backgroundColor: `hsl(${theme.tokens.colors.muted})` }}
              />
              <div
                className="h-1.5 w-full rounded"
                style={{ backgroundColor: `hsl(${theme.tokens.colors.mutedForeground})` }}
              />
              <div
                className="h-1.5 w-2/3 rounded"
                style={{ backgroundColor: `hsl(${theme.tokens.colors.primary})` }}
              />
            </div>
          ))}
        </div>

        {/* Hover overlay */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <Button size="sm" variant="secondary" onClick={onPreview}>
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
              <Button size="sm" variant="secondary" onClick={onClone}>
                <Copy className="h-4 w-4 mr-1" />
                Clone
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active indicator */}
        {isActive && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-primary text-primary-foreground">
              <Check className="h-3 w-3 mr-1" />
              Active
            </Badge>
          </div>
        )}

        {/* Premium badge */}
        {theme.isPremium && (
          <div className="absolute top-2 left-2">
            <Badge variant="secondary" className="bg-amber-500/90 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Premium
            </Badge>
          </div>
        )}
      </div>

      {/* Theme Info */}
      <div className="p-4 space-y-3" style={{ backgroundColor: `hsl(${theme.tokens.colors.card})` }}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-foreground">{theme.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{theme.description}</p>
          </div>
          {categoryIcons[theme.category]}
        </div>

        {/* Color palette */}
        <div className="flex items-center gap-1">
          {['primary', 'secondary', 'accent', 'muted'].map((color) => (
            <div
              key={color}
              className="h-5 w-5 rounded-full border border-border"
              style={{
                backgroundColor: `hsl(${theme.tokens.colors[color as keyof typeof theme.tokens.colors]})`,
              }}
              title={color}
            />
          ))}
          <span className="text-xs text-muted-foreground ml-2">
            {theme.tokens.typography.headingFont.split(',')[0].replace(/['"]/g, '')}
          </span>
        </div>

        {/* Features */}
        <div className="flex flex-wrap gap-1">
          {theme.features.megaMenu && (
            <Badge variant="outline" className="text-xs">Mega Menu</Badge>
          )}
          {theme.features.quickView && (
            <Badge variant="outline" className="text-xs">Quick View</Badge>
          )}
          {theme.features.aiRecommendations && (
            <Badge variant="outline" className="text-xs">AI</Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardThemes() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { store, loading: storeLoading } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<ThemeCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeThemeId, setActiveThemeId] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [gridSize, setGridSize] = useState<'comfortable' | 'compact'>('comfortable');

  // Clone dialog state
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneTheme, setCloneTheme] = useState<ProductionTheme | null>(null);
  const [cloneName, setCloneName] = useState('');

  // AI generation dialog state
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Preview dialog state
  const [previewTheme, setPreviewTheme] = useState<ProductionTheme | null>(null);

  // Load active theme from store settings
  React.useEffect(() => {
    if (store?.settings) {
      const settings = store.settings as Record<string, unknown>;
      const themeId = settings.selectedThemeId as string | undefined;
      if (themeId) {
        setActiveThemeId(themeId);
      }
    }
  }, [store]);

  // Filter themes
  const filteredThemes = useMemo(() => {
    return allProductionThemes.filter((theme) => {
      const matchesCategory = selectedCategory === 'all' || theme.category === selectedCategory;
      const matchesSearch =
        searchQuery === '' ||
        theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        theme.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Apply theme to store
  const handleApplyTheme = useCallback(
    async (theme: ProductionTheme) => {
      if (!store) return;

      setIsApplying(true);
      try {
        const { data: currentData } = await supabase
          .from('stores')
          .select('settings')
          .eq('id', store.id)
          .single();

        const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
        const newSettings = {
          ...existingSettings,
          selectedThemeId: theme.id,
          storeThemeConfig: {
            themeId: theme.id,
            businessType: theme.category,
            pages: {
              homepage: theme.pages.homepage.sections,
              collection: theme.pages.collection.sections,
              product: theme.pages.product.sections,
              cart: theme.pages.cart.sections,
              checkout: theme.pages.checkout.sections,
              account: theme.pages.account.sections,
            },
          },
        };

        const { error } = await supabase
          .from('stores')
          .update({ settings: newSettings as never })
          .eq('id', store.id);

        if (error) throw error;

        setActiveThemeId(theme.id);
        toast.success(`Applied "${theme.name}" theme!`);
      } catch (error) {
        console.error('Error applying theme:', error);
        toast.error('Failed to apply theme');
      } finally {
        setIsApplying(false);
      }
    },
    [store]
  );

  // Clone theme
  const handleCloneTheme = useCallback(async () => {
    if (!cloneTheme || !cloneName.trim() || !store) return;

    try {
      // Create a copy of the theme with custom name
      const clonedConfig = {
        themeId: cloneTheme.id,
        customName: cloneName,
        businessType: cloneTheme.category,
        tokens: cloneTheme.tokens,
        features: cloneTheme.features,
        pages: {
          homepage: cloneTheme.pages.homepage.sections,
          collection: cloneTheme.pages.collection.sections,
          product: cloneTheme.pages.product.sections,
          cart: cloneTheme.pages.cart.sections,
          checkout: cloneTheme.pages.checkout.sections,
          account: cloneTheme.pages.account.sections,
        },
      };

      const { data: currentData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
      const customThemes = (existingSettings.customThemes as unknown[]) || [];

      const newSettings = {
        ...existingSettings,
        selectedThemeId: `custom-${Date.now()}`,
        storeThemeConfig: clonedConfig,
        customThemes: [...customThemes, { id: `custom-${Date.now()}`, ...clonedConfig }],
      };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id);

      if (error) throw error;

      toast.success(`Cloned "${cloneTheme.name}" as "${cloneName}"!`);
      setCloneDialogOpen(false);
      setCloneName('');
      setCloneTheme(null);
    } catch (error) {
      console.error('Error cloning theme:', error);
      toast.error('Failed to clone theme');
    }
  }, [cloneTheme, cloneName, store]);

  // AI generate theme
  const handleAIGenerate = useCallback(async () => {
    if (!aiPrompt.trim() || !store) return;

    setAiGenerating(true);
    try {
      // Call the AI generation edge function
      const { data, error } = await supabase.functions.invoke('generate-homepage', {
        body: {
          businessType: selectedCategory === 'all' ? 'fashion' : selectedCategory,
          brandName: store.name,
          prompt: aiPrompt,
        },
      });

      if (error) throw error;

      toast.success('AI theme generated! Applying to your store...');
      
      // Apply the generated config
      if (data?.sections) {
        const { data: currentData } = await supabase
          .from('stores')
          .select('settings')
          .eq('id', store.id)
          .single();

        const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
        const newSettings = {
          ...existingSettings,
          storeThemeConfig: {
            themeId: 'ai-generated',
            businessType: selectedCategory === 'all' ? 'fashion' : selectedCategory,
            pages: {
              homepage: data.sections,
            },
          },
        };

        await supabase
          .from('stores')
          .update({ settings: newSettings as never })
          .eq('id', store.id);
      }

      setAiDialogOpen(false);
      setAiPrompt('');
    } catch (error) {
      console.error('Error generating theme:', error);
      toast.error('Failed to generate theme');
    } finally {
      setAiGenerating(false);
    }
  }, [aiPrompt, store, selectedCategory]);

  if (!user || storeLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background">
        <DashboardSidebar />

        <main className="flex-1 overflow-hidden flex flex-col">
        {/* Header */}
        <header className="h-16 border-b bg-card px-6 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Themes</h1>
            <p className="text-sm text-muted-foreground">
              Choose a theme for your store or generate one with AI
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setAiDialogOpen(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate with AI
            </Button>
            <Button onClick={() => navigate('/page-builder')}>
              <Palette className="h-4 w-4 mr-2" />
              Open Page Builder
            </Button>
          </div>
        </header>

        {/* Toolbar */}
        <div className="px-6 py-4 border-b bg-card flex items-center gap-4 shrink-0">
          {/* Category Tabs */}
          <Tabs
            value={selectedCategory}
            onValueChange={(v) => setSelectedCategory(v as ThemeCategoryId | 'all')}
          >
            <TabsList className="bg-muted">
              <TabsTrigger value="all">All</TabsTrigger>
              {themeCategoriesArray.map((cat) => (
                <TabsTrigger key={cat.id} value={cat.id} className="gap-1">
                  {categoryIcons[cat.id]}
                  <span className="hidden sm:inline">{cat.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex-1" />

          {/* Search */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search themes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Grid size toggle */}
          <div className="flex items-center bg-muted rounded-lg p-1">
            <Button
              variant={gridSize === 'comfortable' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setGridSize('comfortable')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={gridSize === 'compact' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setGridSize('compact')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Theme Grid */}
        <ScrollArea className="flex-1 p-6">
          <div
            className={cn(
              'grid gap-6',
              gridSize === 'comfortable'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
            )}
          >
            <AnimatePresence mode="popLayout">
              {filteredThemes.map((theme) => (
                <ThemeCard
                  key={theme.id}
                  theme={theme}
                  isActive={activeThemeId === theme.id}
                  onSelect={() => handleApplyTheme(theme)}
                  onPreview={() => setPreviewTheme(theme)}
                  onClone={() => {
                    setCloneTheme(theme);
                    setCloneName(`${theme.name} Copy`);
                    setCloneDialogOpen(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>

          {filteredThemes.length === 0 && (
            <div className="text-center py-16">
              <Palette className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-semibold text-lg mb-2">No themes found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or category filter
              </p>
            </div>
          )}
        </ScrollArea>
      </main>

      {/* Clone Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Theme</DialogTitle>
            <DialogDescription>
              Create a copy of "{cloneTheme?.name}" that you can customize
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="clone-name">Theme Name</Label>
            <Input
              id="clone-name"
              value={cloneName}
              onChange={(e) => setCloneName(e.target.value)}
              placeholder="My Custom Theme"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloneDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCloneTheme} disabled={!cloneName.trim()}>
              <Copy className="h-4 w-4 mr-2" />
              Clone Theme
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generation Dialog */}
      <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate Theme with AI
            </DialogTitle>
            <DialogDescription>
              Describe your ideal store and our AI will generate a custom theme
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label>Business Category</Label>
              <p className="text-sm text-muted-foreground">
                {selectedCategory === 'all' ? 'Fashion (default)' : selectedCategory}
              </p>
            </div>
            <div>
              <Label htmlFor="ai-prompt">Describe your store</Label>
              <Textarea
                id="ai-prompt"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g., A luxury minimalist jewelry store with an elegant black and gold color scheme, targeting young professionals..."
                className="mt-2 h-32"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAiDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAIGenerate} disabled={!aiPrompt.trim() || aiGenerating}>
              {aiGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate Theme
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Theme Preview Dialog */}
      <Dialog open={!!previewTheme} onOpenChange={() => setPreviewTheme(null)}>
        <DialogContent className="sm:max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>{previewTheme?.name}</DialogTitle>
            <DialogDescription>{previewTheme?.description}</DialogDescription>
          </DialogHeader>
          <div className="flex-1 rounded-lg overflow-hidden bg-muted">
            {previewTheme && (
              <iframe
                src={`/store/${store?.slug}?preview_theme=${previewTheme.id}`}
                className="w-full h-full border-0"
                title="Theme Preview"
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewTheme(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                if (previewTheme) {
                  handleApplyTheme(previewTheme);
                  setPreviewTheme(null);
                }
              }}
            >
              Apply This Theme
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </SidebarProvider>
  );
}
