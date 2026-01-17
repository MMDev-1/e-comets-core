// Unified Page Builder - Preview mode with link to full editor
// Simple preview with sections list and Edit button

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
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
  GripVertical,
  Trash2,
  Copy,
  ChevronDown,
  Layers,
  Settings,
  ExternalLink,
  Home,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  LayoutGrid,
  Palette,
} from 'lucide-react';
import {
  v2SectionRegistry,
  V2SectionType,
  V2SectionConfig,
  createV2Section,
  getSectionCategories,
  getSectionsByCategory,
  V2SectionDefinition,
} from '@/components/storefront/v2/registry';
import { V2LivePreview } from './V2LivePreview';
import { V2SectionSettingsPanel } from './V2SectionSettingsPanel';
import { ThemePresetId, themePresets } from '@/themes/v2/presets';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';

type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';

interface PageConfig {
  id: PageType;
  label: string;
  icon: React.ReactNode;
}

const pageConfigs: PageConfig[] = [
  { id: 'homepage', label: 'Home', icon: <Home className="h-4 w-4" /> },
  { id: 'collection', label: 'Collection', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'product', label: 'Product', icon: <ShoppingBag className="h-4 w-4" /> },
  { id: 'cart', label: 'Cart', icon: <ShoppingCart className="h-4 w-4" /> },
  { id: 'checkout', label: 'Checkout', icon: <CreditCard className="h-4 w-4" /> },
];

// Sortable Section Item
function SortableSectionItem({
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
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-all',
        isSelected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-border/50 hover:border-border hover:bg-muted/50',
        !section.enabled && 'opacity-50',
        isDragging && 'shadow-lg opacity-80 z-50 bg-background'
      )}
      onClick={onSelect}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-0.5 -ml-1 touch-none"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>

      <span className="text-lg">{def?.icon || '📦'}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{def?.name || section.type}</p>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
          className="p-1.5 hover:bg-muted rounded-md"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1.5 hover:bg-destructive/10 rounded-md"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </button>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className={cn('p-1.5 rounded-md transition-colors', section.enabled ? 'text-primary hover:bg-primary/10' : 'text-muted-foreground hover:bg-muted')}
        title={section.enabled ? 'Visible' : 'Hidden'}
      >
        {section.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </div>
  );
}

// Add Section Dialog
function AddSectionDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: V2SectionType) => void;
}) {
  const categories = getSectionCategories();
  const [search, setSearch] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string>('hero');

  const filteredCategories = categories.map((cat) => {
    const sections = getSectionsByCategory(cat.id as V2SectionDefinition['category']);
    const filtered = sections.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase())
    );
    return { ...cat, sections: filtered };
  }).filter((cat) => cat.sections.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Section
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-1 pb-2">
          <Input
            placeholder="Search sections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full"
          />
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-4">
            {filteredCategories.map((cat) => (
              <Collapsible
                key={cat.id}
                open={expandedCategory === cat.id || search.length > 0}
                onOpenChange={(open) => setExpandedCategory(open ? cat.id : '')}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-muted transition-colors">
                  <div className="flex items-center gap-2">
                    <span>{cat.icon}</span>
                    <span className="font-medium text-sm">{cat.label}</span>
                    <Badge variant="secondary" className="text-xs">
                      {cat.sections.length}
                    </Badge>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform',
                      (expandedCategory === cat.id || search.length > 0) && 'rotate-180'
                    )}
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="grid grid-cols-2 gap-2 pl-2 pt-2 pb-3">
                    {cat.sections.map((section) => (
                      <button
                        key={section.type}
                        onClick={() => {
                          onAdd(section.type);
                          onOpenChange(false);
                        }}
                        className="flex items-start gap-3 p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition-all text-left group"
                      >
                        <span className="text-2xl">{section.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{section.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {section.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

// Main Unified Page Builder - Preview Mode
export function UnifiedPageBuilder() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [selectedTheme, setSelectedTheme] = useState<ThemePresetId>('fashion');
  const [activePage, setActivePage] = useState<PageType>('homepage');
  const [sections, setSections] = useState<Record<PageType, V2SectionConfig[]>>({
    homepage: [],
    collection: [],
    product: [],
    cart: [],
    checkout: [],
  });
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showAddSection, setShowAddSection] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const [history, setHistory] = useState<Record<PageType, V2SectionConfig[]>[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const currentSections = sections[activePage] || [];
  const selectedSection = currentSections.find((s) => s.id === selectedSectionId);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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

  const updateSections = useCallback((newSections: V2SectionConfig[]) => {
    setSections((prev) => ({ ...prev, [activePage]: newSections }));
    setHistory((prev) => [...prev.slice(0, historyIndex + 1), { ...sections, [activePage]: newSections }]);
    setHistoryIndex((prev) => prev + 1);
  }, [activePage, sections, historyIndex]);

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
      currentSections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = currentSections.findIndex((s) => s.id === active.id);
    const newIndex = currentSections.findIndex((s) => s.id === over.id);
    updateSections(arrayMove(currentSections, oldIndex, newIndex));
  };

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);
    try {
      const existingSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = {
        ...existingSettings,
        pageBuilderConfig: {
          theme: selectedTheme,
          pages: sections,
          updatedAt: new Date().toISOString(),
        },
      };

      const { error, data } = await supabase
        .from('stores')
        .update({ settings: newSettings as never })
        .eq('id', store.id)
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Changes saved!', description: 'Your storefront has been updated.' });
      if (data) setStore(data as typeof store);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save changes', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b bg-card shrink-0">
        <div className="flex items-center gap-3">
          <Layers className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-xl font-semibold">Page Builder</h1>
            <p className="text-sm text-muted-foreground">Customize your storefront</p>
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

      <div className="flex-1 flex min-h-0">
        {/* Left - Sections List */}
        <div className="w-80 border-r bg-card flex flex-col shrink-0 overflow-hidden">
          <div className="p-4 border-b shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-medium">Page Sections</span>
                <Badge variant="secondary">{currentSections.length}</Badge>
              </div>
              <Button variant="default" size="sm" onClick={() => setShowAddSection(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
            
            {/* Page Tabs */}
            <div className="flex flex-wrap gap-1">
              {pageConfigs.map((page) => (
                <button
                  key={page.id}
                  onClick={() => {
                    setActivePage(page.id);
                    setSelectedSectionId(null);
                  }}
                  className={cn(
                    'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors',
                    activePage === page.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  {page.icon}
                  {page.label}
                </button>
              ))}
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={currentSections.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-1.5">
                    {currentSections.map((section) => (
                      <SortableSectionItem
                        key={section.id}
                        section={section}
                        isSelected={selectedSectionId === section.id}
                        onSelect={() => setSelectedSectionId(section.id)}
                        onToggle={() => handleToggleSection(section.id)}
                        onDelete={() => handleDeleteSection(section.id)}
                        onDuplicate={() => handleDuplicateSection(section.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {currentSections.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Layers className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">No sections yet</p>
                  <p className="text-xs mt-1">Add sections to build your page</p>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-3 border-t shrink-0">
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>

        {/* Center - Preview */}
        <div className="flex-1 bg-muted/30 overflow-hidden min-h-0">
          <V2LivePreview
            sections={currentSections.filter((s) => s.enabled)}
            viewMode="desktop"
            selectedSectionId={selectedSectionId}
            onSelectSection={setSelectedSectionId}
            storeName={store?.name || 'My Store'}
            storeSlug={store?.slug || 'my-store'}
          />
        </div>

        {/* Right - Section Settings */}
        <div className="w-80 border-l bg-card shrink-0 overflow-hidden">
          {selectedSection ? (
            <V2SectionSettingsPanel
              section={selectedSection}
              onUpdate={handleUpdateSection}
              onClose={() => setSelectedSectionId(null)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center">
              <Settings className="h-12 w-12 mb-4 opacity-30" />
              <p className="text-sm font-medium">No section selected</p>
              <p className="text-xs mt-1">Click on a section to edit its settings</p>
            </div>
          )}
        </div>
      </div>

      <AddSectionDialog
        open={showAddSection}
        onOpenChange={setShowAddSection}
        onAdd={handleAddSection}
      />
    </div>
  );
}

export default UnifiedPageBuilder;
