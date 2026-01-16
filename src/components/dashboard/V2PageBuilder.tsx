// V2 Page Builder - Enhanced page builder with V2 sections and toggle preview
import React, { useState, useCallback, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Eye,
  EyeOff,
  Save,
  Loader2,
  Monitor,
  Smartphone,
  Tablet,
  GripVertical,
  Settings2,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  Undo2,
  Redo2,
  Layers,
  Palette,
  Sparkles,
  ExternalLink,
  Send,
  X,
  Check,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import {
  v2SectionRegistry,
  V2SectionType,
  V2SectionConfig,
  V2SectionDefinition,
  createV2Section,
  getSectionCategories,
  getSectionsByCategory,
} from '@/components/storefront/v2/registry';
import { V2SectionSettingsPanel } from './V2SectionSettingsPanel';
import { V2LivePreview } from './V2LivePreview';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// Page types
type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';

interface PageConfig {
  id: PageType;
  label: string;
  icon: string;
  defaultSections: V2SectionType[];
}

const pageConfigs: PageConfig[] = [
  { id: 'homepage', label: 'Home', icon: '🏠', defaultSections: ['v2-top-bar', 'v2-header', 'v2-hero-carousel', 'v2-trust-badges', 'v2-featured-collection', 'v2-category-grid', 'v2-newsletter', 'v2-footer'] },
  { id: 'collection', label: 'Collection', icon: '📁', defaultSections: ['v2-header', 'v2-breadcrumbs', 'v2-product-grid', 'v2-footer'] },
  { id: 'product', label: 'Product', icon: '🛍️', defaultSections: ['v2-header', 'v2-breadcrumbs', 'v2-product-carousel', 'v2-footer'] },
  { id: 'cart', label: 'Cart', icon: '🛒', defaultSections: ['v2-header', 'v2-footer'] },
  { id: 'checkout', label: 'Checkout', icon: '💳', defaultSections: ['v2-header'] },
];

// Sortable Section Card
function SortableSectionCard({
  section,
  isSelected,
  onSelect,
  onToggle,
  onDelete,
  onDuplicate,
}: {
  section: V2SectionConfig;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const def = v2SectionRegistry[section.type];
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      className={cn(
        'group flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-all',
        isSelected
          ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
          : 'border-border hover:border-primary/30 hover:bg-muted/50',
        !section.enabled && 'opacity-50',
        isDragging && 'shadow-lg ring-2 ring-primary z-50'
      )}
      onClick={onSelect}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-0.5 -ml-1 touch-none"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>

      {/* Icon & Info */}
      <span className="text-lg">{def.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{def.name}</p>
      </div>

      {/* Visibility indicators */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
          className="p-1 hover:bg-muted rounded"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 hover:bg-destructive/10 rounded"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </button>
      </div>

      {/* Toggle */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className={cn(
          'p-1 rounded transition-colors',
          section.enabled ? 'text-primary' : 'text-muted-foreground'
        )}
        title={section.enabled ? 'Visible' : 'Hidden'}
      >
        {section.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </motion.div>
  );
}

// Add Section Panel
function AddSectionPanel({
  onAdd,
  isOpen,
  onClose,
}: {
  onAdd: (type: V2SectionType) => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  const categories = getSectionCategories();
  const [expandedCategory, setExpandedCategory] = useState<string>('hero');

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="left" className="w-[360px] p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Section
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="p-4 space-y-2">
            {categories.map((cat) => {
              const sections = getSectionsByCategory(cat.id as V2SectionDefinition['category']);
              return (
                <Collapsible
                  key={cat.id}
                  open={expandedCategory === cat.id}
                  onOpenChange={(open) => setExpandedCategory(open ? cat.id : '')}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center gap-2">
                      <span>{cat.icon}</span>
                      <span className="font-medium text-sm">{cat.label}</span>
                      <Badge variant="secondary" className="text-xs">
                        {sections.length}
                      </Badge>
                    </div>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 transition-transform',
                        expandedCategory === cat.id && 'rotate-180'
                      )}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="pl-2 pt-2 space-y-1">
                      {sections.map((section) => (
                        <button
                          key={section.type}
                          onClick={() => {
                            onAdd(section.type);
                            onClose();
                          }}
                          className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/80 transition-colors text-left group"
                        >
                          <span className="text-xl">{section.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{section.name}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {section.description}
                            </p>
                          </div>
                          <Plus className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

// Main Page Builder Component
export function V2PageBuilder() {
  const { store, setStore } = useStore();
  const subscription = useSubscription(store);
  const { toast } = useToast();

  // State
  const [activePage, setActivePage] = useState<PageType>('homepage');
  const [sections, setSections] = useState<Record<PageType, V2SectionConfig[]>>(() => {
    // Initialize with default sections for each page
    const initial: Record<PageType, V2SectionConfig[]> = {} as Record<PageType, V2SectionConfig[]>;
    pageConfigs.forEach((page) => {
      initial[page.id] = page.defaultSections.map((type) => createV2Section(type));
    });
    return initial;
  });
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState<'split' | 'full'>('split');
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Undo/Redo state
  const [history, setHistory] = useState<Record<PageType, V2SectionConfig[]>[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const currentSections = sections[activePage] || [];
  const selectedSection = currentSections.find((s) => s.id === selectedSectionId);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Load saved config from store
  useEffect(() => {
    if (store?.settings) {
      const settings = store.settings as Record<string, unknown>;
      if (settings.v2PageBuilderConfig) {
        setSections(settings.v2PageBuilderConfig as Record<PageType, V2SectionConfig[]>);
      }
    }
  }, [store?.settings]);

  // Update sections for current page
  const updateSections = useCallback((newSections: V2SectionConfig[]) => {
    setSections((prev) => ({
      ...prev,
      [activePage]: newSections,
    }));
    // Add to history
    setHistory((prev) => [...prev.slice(0, historyIndex + 1), { ...sections, [activePage]: newSections }]);
    setHistoryIndex((prev) => prev + 1);
  }, [activePage, sections, historyIndex]);

  // Section handlers
  const handleAddSection = (type: V2SectionType) => {
    const newSection = createV2Section(type);
    updateSections([...currentSections, newSection]);
    setSelectedSectionId(newSection.id);
    toast({ title: `Added ${v2SectionRegistry[type].name}` });
  };

  const handleUpdateSection = (updated: V2SectionConfig) => {
    updateSections(currentSections.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteSection = (id: string) => {
    updateSections(currentSections.filter((s) => s.id !== id));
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
    const newSections = [...currentSections];
    newSections.splice(index + 1, 0, newSection);
    updateSections(newSections);
    setSelectedSectionId(newSection.id);
  };

  const handleToggleSection = (id: string) => {
    updateSections(
      currentSections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = currentSections.findIndex((s) => s.id === active.id);
    const newIndex = currentSections.findIndex((s) => s.id === over.id);
    updateSections(arrayMove(currentSections, oldIndex, newIndex));
  };

  // Save handler
  const handleSave = async () => {
    if (!store) return;
    setSaving(true);
    try {
      const existingSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = { ...existingSettings, v2PageBuilderConfig: sections };
      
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
    // Additional publish logic here
    setTimeout(() => {
      setPublishing(false);
      toast({ title: 'Published!', description: 'Your changes are now live.' });
    }, 1000);
  };

  // Undo/Redo
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = () => {
    if (!canUndo) return;
    setHistoryIndex((prev) => prev - 1);
    setSections(history[historyIndex - 1]);
  };

  const handleRedo = () => {
    if (!canRedo) return;
    setHistoryIndex((prev) => prev + 1);
    setSections(history[historyIndex + 1]);
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Toolbar */}
      <header className="flex items-center justify-between px-4 py-2 border-b bg-background/95 backdrop-blur z-40">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">Page Builder</h1>
          
          {/* Page Tabs */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {pageConfigs.map((page) => (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setSelectedSectionId(null);
                }}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                  activePage === page.id
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span>{page.icon}</span>
                <span className="hidden md:inline">{page.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <div className="flex items-center gap-1 border-r pr-2 mr-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleUndo}
              disabled={!canUndo}
              className="h-8 w-8"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRedo}
              disabled={!canRedo}
              className="h-8 w-8"
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {[
              { id: 'desktop', icon: Monitor },
              { id: 'tablet', icon: Tablet },
              { id: 'mobile', icon: Smartphone },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id as typeof viewMode)}
                className={cn(
                  'p-1.5 rounded transition-colors',
                  viewMode === mode.id
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <mode.icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Toggle Preview Mode */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewMode(previewMode === 'split' ? 'full' : 'split')}
            className="gap-2"
          >
            {previewMode === 'split' ? (
              <>
                <Eye className="h-4 w-4" />
                <span className="hidden md:inline">Full Preview</span>
              </>
            ) : (
              <>
                <Layers className="h-4 w-4" />
                <span className="hidden md:inline">Edit Mode</span>
              </>
            )}
          </Button>

          {/* Preview Store */}
          <Button variant="outline" size="sm" className="gap-2" asChild>
            <a href={`/store/${store?.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden md:inline">Preview</span>
            </a>
          </Button>

          {/* Save & Publish */}
          <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="hidden md:inline ml-2">Save</span>
          </Button>
          <Button size="sm" onClick={handlePublish} disabled={publishing} className="gap-2">
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="hidden md:inline">Publish</span>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Sections List */}
        <AnimatePresence mode="wait">
          {previewMode === 'split' && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: sidebarCollapsed ? 48 : 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-r bg-muted/20 flex flex-col overflow-hidden"
            >
              {!sidebarCollapsed ? (
                <>
                  {/* Sidebar Header */}
                  <div className="flex items-center justify-between p-3 border-b">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      <span className="font-medium text-sm">Sections</span>
                      <Badge variant="secondary" className="text-xs">
                        {currentSections.length}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setSidebarCollapsed(true)}
                      >
                        <PanelLeftClose className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Add Section Button */}
                  <div className="p-3 border-b">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-2"
                      onClick={() => setShowAddPanel(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add Section
                    </Button>
                  </div>

                  {/* Sections List */}
                  <ScrollArea className="flex-1">
                    <div className="p-3 space-y-1.5">
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                      >
                        <SortableContext
                          items={currentSections.map((s) => s.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {currentSections.map((section) => (
                            <SortableSectionCard
                              key={section.id}
                              section={section}
                              isSelected={selectedSectionId === section.id}
                              onSelect={() => setSelectedSectionId(section.id)}
                              onToggle={() => handleToggleSection(section.id)}
                              onDelete={() => handleDeleteSection(section.id)}
                              onDuplicate={() => handleDuplicateSection(section.id)}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>

                      {currentSections.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No sections yet</p>
                          <Button
                            variant="link"
                            size="sm"
                            onClick={() => setShowAddPanel(true)}
                          >
                            Add your first section
                          </Button>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </>
              ) : (
                <div className="flex flex-col items-center py-3 gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setSidebarCollapsed(false)}
                  >
                    <PanelLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setShowAddPanel(true)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Live Preview */}
        <div className="flex-1 overflow-hidden bg-muted/30">
          <V2LivePreview
            sections={currentSections}
            viewMode={viewMode}
            selectedSectionId={selectedSectionId}
            onSelectSection={setSelectedSectionId}
            storeName={store?.name || 'My Store'}
            storeSlug={store?.slug || 'demo'}
          />
        </div>

        {/* Settings Panel */}
        <AnimatePresence mode="wait">
          {previewMode === 'split' && selectedSection && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l bg-background overflow-hidden"
            >
              <V2SectionSettingsPanel
                section={selectedSection}
                onUpdate={handleUpdateSection}
                onClose={() => setSelectedSectionId(null)}
              />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Add Section Panel */}
      <AddSectionPanel
        isOpen={showAddPanel}
        onClose={() => setShowAddPanel(false)}
        onAdd={handleAddSection}
      />

      {/* Floating action when in full preview mode */}
      {previewMode === 'full' && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="fixed bottom-6 right-6 flex items-center gap-2"
        >
          <Button
            size="lg"
            onClick={() => setPreviewMode('split')}
            className="shadow-lg gap-2"
          >
            <Layers className="h-5 w-5" />
            Edit Mode
          </Button>
        </motion.div>
      )}
    </div>
  );
}

export default V2PageBuilder;
