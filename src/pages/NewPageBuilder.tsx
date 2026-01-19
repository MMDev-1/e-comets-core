// New Business-First Page Builder
// Guided, opinionated page builder with business type context

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { 
  ArrowLeft, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Eye, 
  Save, 
  Sparkles,
  ChevronDown,
  Undo2,
  Redo2,
  ExternalLink,
  Palette,
  Layout,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/hooks/useStore';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// New architecture imports
import {
  BusinessType,
  SectionInstance,
  SectionType,
  ThemePresetId,
  StoreThemeConfig,
  getBusinessType,
  getSectionsForBusinessType,
  getSectionsByCategory,
  createSectionInstance,
  createDefaultHomepageSections,
  sectionCategoryLabels,
  createDemoSections,
  getDemoStoreData,
} from '@/lib/business-types';
import { getThemePreset, getThemesForBusinessType } from '@/lib/business-types/themes/presets';

// Sub-components
import { PageBuilderSidebar } from '@/components/page-builder/PageBuilderSidebar';
import { PageBuilderPreview } from '@/components/page-builder/PageBuilderPreview';
import { SectionSettingsPanel } from '@/components/page-builder/SectionSettingsPanel';
import { BusinessTypeSelector } from '@/components/page-builder/BusinessTypeSelector';
import { ThemeSelector } from '@/components/page-builder/ThemeSelector';
import { AIHomepageGenerator } from '@/components/page-builder/AIHomepageGenerator';

type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';
type PreviewMode = 'desktop' | 'tablet' | 'mobile';

interface PageBuilderState {
  businessType: BusinessType;
  themePreset: ThemePresetId;
  currentPage: PageType;
  sections: Record<PageType, SectionInstance[]>;
  selectedSectionId: string | null;
  previewMode: PreviewMode;
  hasUnsavedChanges: boolean;
}

const pageConfigs: { id: PageType; label: string; icon: React.ReactNode }[] = [
  { id: 'homepage', label: 'Homepage', icon: <Layout className="h-4 w-4" /> },
  { id: 'collection', label: 'Collection', icon: <FileText className="h-4 w-4" /> },
  { id: 'product', label: 'Product', icon: <FileText className="h-4 w-4" /> },
  { id: 'cart', label: 'Cart', icon: <FileText className="h-4 w-4" /> },
  { id: 'checkout', label: 'Checkout', icon: <FileText className="h-4 w-4" /> },
];

export default function NewPageBuilder() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { store, loading: storeLoading } = useStore();
  
  // Page Builder State
  const [state, setState] = useState<PageBuilderState>({
    businessType: 'fashion',
    themePreset: 'fashion-luxe',
    currentPage: 'homepage',
    sections: {
      homepage: [],
      collection: [],
      product: [],
      cart: [],
      checkout: [],
    },
    selectedSectionId: null,
    previewMode: 'desktop',
    hasUnsavedChanges: false,
  });

  const [isInitialized, setIsInitialized] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showBusinessSelector, setShowBusinessSelector] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  
  // Undo/Redo history
  const [history, setHistory] = useState<SectionInstance[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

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
      const settings = store.settings as Record<string, unknown> || {};
      const savedConfig = settings.storeThemeConfig as StoreThemeConfig | undefined;

      if (savedConfig) {
        setState(prev => ({
          ...prev,
          businessType: savedConfig.businessType || 'fashion',
          themePreset: savedConfig.themePreset || 'fashion-luxe',
          sections: {
            homepage: savedConfig.pages?.homepage || createDemoSections(savedConfig.businessType || 'fashion'),
            collection: savedConfig.pages?.collection || [],
            product: savedConfig.pages?.product || [],
            cart: savedConfig.pages?.cart || [],
            checkout: savedConfig.pages?.checkout || [],
          },
        }));
      } else {
        // First time - show business type selector and load demo sections
        setShowBusinessSelector(true);
        setState(prev => ({
          ...prev,
          sections: {
            ...prev.sections,
            homepage: createDemoSections('fashion'),
          },
        }));
      }
    } catch (error) {
      console.error('Error loading configuration:', error);
    } finally {
      setIsInitialized(true);
    }
  };

  // Get current page sections
  const currentSections = state.sections[state.currentPage];
  const selectedSection = currentSections.find(s => s.id === state.selectedSectionId);
  const businessConfig = getBusinessType(state.businessType);
  const themePreset = getThemePreset(state.themePreset);

  // Save to history for undo/redo
  const saveToHistory = useCallback((sections: SectionInstance[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(sections);
      return newHistory.slice(-20); // Keep last 20 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 19));
  }, [historyIndex]);

  // Update sections with history
  const updateSections = useCallback((newSections: SectionInstance[]) => {
    saveToHistory(currentSections);
    setState(prev => ({
      ...prev,
      sections: {
        ...prev.sections,
        [prev.currentPage]: newSections,
      },
      hasUnsavedChanges: true,
    }));
  }, [state.currentPage, currentSections, saveToHistory]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevSections = history[historyIndex - 1];
      setState(prev => ({
        ...prev,
        sections: {
          ...prev.sections,
          [prev.currentPage]: prevSections,
        },
      }));
      setHistoryIndex(prev => prev - 1);
    }
  }, [historyIndex, history, state.currentPage]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextSections = history[historyIndex + 1];
      setState(prev => ({
        ...prev,
        sections: {
          ...prev.sections,
          [prev.currentPage]: nextSections,
        },
      }));
      setHistoryIndex(prev => prev + 1);
    }
  }, [historyIndex, history, state.currentPage]);

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = currentSections.findIndex(s => s.id === active.id);
    const newIndex = currentSections.findIndex(s => s.id === over.id);
    
    const reordered = arrayMove(currentSections, oldIndex, newIndex).map((s, i) => ({
      ...s,
      order: i,
    }));
    
    updateSections(reordered);
  };

  // Add section
  const handleAddSection = (type: SectionType) => {
    const newSection = createSectionInstance(type, state.businessType, currentSections.length);
    updateSections([...currentSections, newSection]);
    setState(prev => ({ ...prev, selectedSectionId: newSection.id }));
    toast.success('Section added');
  };

  // Delete section
  const handleDeleteSection = (id: string) => {
    updateSections(currentSections.filter(s => s.id !== id));
    if (state.selectedSectionId === id) {
      setState(prev => ({ ...prev, selectedSectionId: null }));
    }
    toast.success('Section deleted');
  };

  // Toggle section visibility
  const handleToggleSection = (id: string) => {
    updateSections(
      currentSections.map(s => 
        s.id === id ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  // Duplicate section
  const handleDuplicateSection = (id: string) => {
    const section = currentSections.find(s => s.id === id);
    if (!section) return;

    const newSection: SectionInstance = {
      ...section,
      id: `${section.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      order: currentSections.length,
    };
    
    updateSections([...currentSections, newSection]);
    toast.success('Section duplicated');
  };

  // Update section settings
  const handleUpdateSectionSettings = (settings: Record<string, unknown>) => {
    if (!state.selectedSectionId) return;
    
    updateSections(
      currentSections.map(s =>
        s.id === state.selectedSectionId
          ? { ...s, settings: { ...s.settings, ...settings } }
          : s
      )
    );
  };

  // Change business type
  const handleBusinessTypeChange = (businessType: BusinessType) => {
    const config = getBusinessType(businessType);
    if (!config) return;

    // Load demo sections for the new business type
    setState(prev => ({
      ...prev,
      businessType,
      themePreset: config.defaultTheme,
      sections: {
        ...prev.sections,
        homepage: createDemoSections(businessType),
      },
      hasUnsavedChanges: true,
    }));
    setShowBusinessSelector(false);
    toast.success(`Switched to ${config.name} with demo content`);
  };

  // Change theme
  const handleThemeChange = (themeId: ThemePresetId) => {
    setState(prev => ({
      ...prev,
      themePreset: themeId,
      hasUnsavedChanges: true,
    }));
    setShowThemeSelector(false);
    toast.success('Theme updated');
  };

  // Handle AI generated content
  const handleAIGenerated = (sections: SectionInstance[]) => {
    updateSections(sections);
    setShowAIGenerator(false);
    toast.success('Homepage generated with AI!');
  };

  // Save configuration
  const handleSave = async () => {
    if (!store) return;

    setIsSaving(true);
    try {
      const config: StoreThemeConfig = {
        businessType: state.businessType,
        themePreset: state.themePreset,
        pages: state.sections,
        globalSettings: {},
      };

      const { data: currentData } = await supabase
        .from('stores')
        .select('settings')
        .eq('id', store.id)
        .single();

      const existingSettings = (currentData?.settings as Record<string, unknown>) || {};
      const newSettings = { ...existingSettings, storeThemeConfig: config };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id);

      if (error) throw error;

      setState(prev => ({ ...prev, hasUnsavedChanges: false }));
      toast.success('Changes saved!');
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user || storeLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-card">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
          
          <div className="h-6 w-px bg-border" />
          
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{store?.name || 'My Store'}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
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

          <div className="h-6 w-px bg-border" />

          {/* Preview Mode */}
          <div className="flex items-center bg-muted rounded-lg p-1">
            <Button
              variant={state.previewMode === 'desktop' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-7 w-7"
              onClick={() => setState(prev => ({ ...prev, previewMode: 'desktop' }))}
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              variant={state.previewMode === 'tablet' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-7 w-7"
              onClick={() => setState(prev => ({ ...prev, previewMode: 'tablet' }))}
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              variant={state.previewMode === 'mobile' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-7 w-7"
              onClick={() => setState(prev => ({ ...prev, previewMode: 'mobile' }))}
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>

          <div className="h-6 w-px bg-border" />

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
        {/* Left Sidebar */}
        <PageBuilderSidebar
          businessType={state.businessType}
          currentPage={state.currentPage}
          sections={currentSections}
          selectedSectionId={state.selectedSectionId}
          themePreset={state.themePreset}
          onPageChange={(page) => setState(prev => ({ ...prev, currentPage: page, selectedSectionId: null }))}
          onSelectSection={(id) => setState(prev => ({ ...prev, selectedSectionId: id }))}
          onAddSection={handleAddSection}
          onToggleSection={handleToggleSection}
          onDeleteSection={handleDeleteSection}
          onDuplicateSection={handleDuplicateSection}
          onBusinessTypeClick={() => setShowBusinessSelector(true)}
          onThemeClick={() => setShowThemeSelector(true)}
          onAIClick={() => setShowAIGenerator(true)}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        />

        {/* Center Preview */}
        <PageBuilderPreview
          sections={currentSections}
          previewMode={state.previewMode}
          themePreset={state.themePreset}
          businessType={state.businessType}
          selectedSectionId={state.selectedSectionId}
          onSelectSection={(id) => setState(prev => ({ ...prev, selectedSectionId: id }))}
          storeName={store?.name || 'My Store'}
          storeSlug={store?.slug || ''}
        />

        {/* Right Panel - Section Settings */}
        <SectionSettingsPanel
          section={selectedSection}
          businessType={state.businessType}
          onUpdateSettings={handleUpdateSectionSettings}
          onClose={() => setState(prev => ({ ...prev, selectedSectionId: null }))}
        />
      </div>

      {/* Modals */}
      {showBusinessSelector && (
        <BusinessTypeSelector
          currentType={state.businessType}
          onSelect={handleBusinessTypeChange}
          onClose={() => setShowBusinessSelector(false)}
        />
      )}

      {showThemeSelector && (
        <div className="fixed inset-0 z-50 bg-background">
          <ThemeSelector
            businessType={state.businessType}
            currentTheme={state.themePreset}
            onSelect={(themeId) => {
              handleThemeChange(themeId);
              setShowThemeSelector(false);
            }}
            onBack={() => setShowThemeSelector(false)}
          />
        </div>
      )}

      {showAIGenerator && (
        <AIHomepageGenerator
          businessType={state.businessType}
          storeName={store?.name || 'My Store'}
          onGenerate={handleAIGenerated}
          onClose={() => setShowAIGenerator(false)}
        />
      )}
    </div>
  );
}
