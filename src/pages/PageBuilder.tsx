// Full PageBuilder Editor with Drag-and-Drop
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent 
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { 
  SectionConfig, 
  SectionType, 
  sectionRegistry, 
  getDefaultSections,
  getDefaultPageConfig 
} from '@/lib/pageBuilderConfig';
import { getThemeOrDefault, ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, Save, Eye, Undo2, Redo2, Plus, Trash2, 
  GripVertical, Settings, Layers, Palette, Monitor, 
  Tablet, Smartphone, Image, Grid3X3, LayoutGrid, 
  MessageSquare, Mail, Shield, Play, Type, Timer,
  Megaphone, Instagram, Star, Columns, ChevronRight,
  X, Check, ExternalLink
} from 'lucide-react';

// Icon mapping for section types
const sectionIcons: Record<string, any> = {
  'Image': Image,
  'Columns': Columns,
  'Play': Play,
  'Grid3X3': Grid3X3,
  'GalleryHorizontal': LayoutGrid,
  'LayoutGrid': LayoutGrid,
  'Star': Star,
  'RectangleHorizontal': Image,
  'MessageSquare': MessageSquare,
  'Mail': Mail,
  'Shield': Shield,
  'Instagram': Instagram,
  'Type': Type,
  'Images': Image,
  'Timer': Timer,
  'Megaphone': Megaphone,
};

// Sortable Section Item
function SortableSection({ 
  section, 
  isSelected,
  onSelect,
  onToggle,
  onDelete 
}: { 
  section: SectionConfig;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = sectionIcons[sectionRegistry[section.type].icon] || Layers;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-2 p-3 bg-background border rounded-lg transition-all",
        isDragging && "shadow-lg opacity-80",
        isSelected && "ring-2 ring-primary",
        !section.enabled && "opacity-50"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="p-1 hover:bg-muted rounded cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>
      
      <button
        onClick={onSelect}
        className="flex-1 flex items-center gap-3 text-left"
      >
        <div className="p-2 bg-muted rounded">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{section.title}</p>
          <p className="text-xs text-muted-foreground">{sectionRegistry[section.type].name}</p>
        </div>
      </button>

      <Switch
        checked={section.enabled}
        onCheckedChange={onToggle}
        className="data-[state=checked]:bg-primary"
      />

      <button
        onClick={onDelete}
        className="p-1 hover:bg-destructive/10 hover:text-destructive rounded opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

// Section Palette Item
function SectionPaletteItem({ 
  type, 
  onAdd 
}: { 
  type: SectionType; 
  onAdd: () => void;
}) {
  const info = sectionRegistry[type];
  const Icon = sectionIcons[info.icon] || Layers;

  return (
    <button
      onClick={onAdd}
      className="flex items-center gap-3 p-3 w-full text-left hover:bg-muted rounded-lg transition-colors"
    >
      <div className="p-2 bg-primary/10 rounded">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm">{info.name}</p>
        <p className="text-xs text-muted-foreground">{info.description}</p>
      </div>
      <Plus className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}

// Section Settings Panel
function SectionSettingsPanel({ 
  section, 
  onUpdate,
  onClose 
}: { 
  section: SectionConfig;
  onUpdate: (updates: Partial<SectionConfig>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(section.title);
  const [settings, setSettings] = useState(section.settings);

  const handleSave = () => {
    onUpdate({ title, settings });
  };

  // Get settings fields based on section type
  const renderSettings = () => {
    switch (section.type) {
      case 'hero':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input 
                value={(settings.headline as string) || ''} 
                onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                placeholder="New Season"
              />
            </div>
            <div className="space-y-2">
              <Label>Subheadline</Label>
              <Input 
                value={(settings.subheadline as string) || ''} 
                onChange={(e) => setSettings({ ...settings, subheadline: e.target.value })}
                placeholder="Discover the latest trends"
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={(settings.buttonText as string) || ''} 
                onChange={(e) => setSettings({ ...settings, buttonText: e.target.value })}
                placeholder="Shop Now"
              />
            </div>
            <div className="space-y-2">
              <Label>Background Image URL</Label>
              <Input 
                value={(settings.imageUrl as string) || ''} 
                onChange={(e) => setSettings({ ...settings, imageUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
        );
      case 'product-grid':
      case 'product-carousel':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Number of Products</Label>
              <Input 
                type="number"
                value={(settings.limit as number) || 8} 
                onChange={(e) => setSettings({ ...settings, limit: parseInt(e.target.value) })}
                min={2}
                max={24}
              />
            </div>
            <div className="space-y-2">
              <Label>Grid Columns</Label>
              <Input 
                type="number"
                value={(settings.columns as number) || 4} 
                onChange={(e) => setSettings({ ...settings, columns: parseInt(e.target.value) })}
                min={2}
                max={6}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show "View All" Link</Label>
              <Switch
                checked={(settings.showViewAll as boolean) ?? true}
                onCheckedChange={(checked) => setSettings({ ...settings, showViewAll: checked })}
              />
            </div>
          </div>
        );
      case 'category-grid':
      case 'category-carousel':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Number of Categories</Label>
              <Input 
                type="number"
                value={(settings.limit as number) || 4} 
                onChange={(e) => setSettings({ ...settings, limit: parseInt(e.target.value) })}
                min={2}
                max={8}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Product Count</Label>
              <Switch
                checked={(settings.showCount as boolean) ?? true}
                onCheckedChange={(checked) => setSettings({ ...settings, showCount: checked })}
              />
            </div>
          </div>
        );
      case 'newsletter':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input 
                value={(settings.headline as string) || ''} 
                onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                placeholder="Stay in the Loop"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input 
                value={(settings.description as string) || ''} 
                onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                placeholder="Subscribe for exclusive offers..."
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={(settings.buttonText as string) || ''} 
                onChange={(e) => setSettings({ ...settings, buttonText: e.target.value })}
                placeholder="Subscribe"
              />
            </div>
          </div>
        );
      case 'countdown':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input 
                type="datetime-local"
                value={(settings.endDate as string) || ''} 
                onChange={(e) => setSettings({ ...settings, endDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                placeholder="Sale Ends In"
              />
            </div>
          </div>
        );
      default:
        return (
          <p className="text-sm text-muted-foreground">
            No additional settings available for this section.
          </p>
        );
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold">Section Settings</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          <div className="space-y-2">
            <Label>Section Title</Label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4">Section Options</h4>
            {renderSettings()}
          </div>
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button onClick={handleSave} className="w-full">
          <Check className="h-4 w-4 mr-2" />
          Apply Changes
        </Button>
      </div>
    </div>
  );
}

// Main PageBuilder Component
export default function PageBuilder() {
  const navigate = useNavigate();
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  
  const [sections, setSections] = useState<SectionConfig[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showPalette, setShowPalette] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // History for undo/redo
  const [history, setHistory] = useState<SectionConfig[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const themeId = ((store?.settings as Record<string, unknown>)?.themeId as ThemeId) || 'fashion';

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load sections on mount
  useEffect(() => {
    if (store) {
      const storeSettings = store.settings as Record<string, unknown>;
      const savedSections = storeSettings?.pageBuilderSections as SectionConfig[] | undefined;
      if (savedSections && Array.isArray(savedSections)) {
        setSections(savedSections);
      } else {
        setSections(getDefaultSections(themeId));
      }
    }
  }, [store, themeId]);

  // Save to history
  const pushToHistory = useCallback((newSections: SectionConfig[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSections);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setHasChanges(true);
  }, [history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setSections(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setSections(history[historyIndex + 1]);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      const newSections = arrayMove(sections, oldIndex, newIndex);
      setSections(newSections);
      pushToHistory(newSections);
    }
  };

  const handleAddSection = (type: SectionType) => {
    const newSection: SectionConfig = {
      id: `${type}-${Date.now()}`,
      type,
      title: sectionRegistry[type].name,
      enabled: true,
      settings: {},
    };
    const newSections = [...sections, newSection];
    setSections(newSections);
    pushToHistory(newSections);
    setShowPalette(false);
    setSelectedSection(newSection.id);
  };

  const handleToggleSection = (id: string) => {
    const newSections = sections.map(s => 
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    setSections(newSections);
    pushToHistory(newSections);
  };

  const handleDeleteSection = (id: string) => {
    const newSections = sections.filter(s => s.id !== id);
    setSections(newSections);
    pushToHistory(newSections);
    if (selectedSection === id) setSelectedSection(null);
  };

  const handleUpdateSection = (id: string, updates: Partial<SectionConfig>) => {
    const newSections = sections.map(s => 
      s.id === id ? { ...s, ...updates } : s
    );
    setSections(newSections);
    pushToHistory(newSections);
  };

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);

    const existingSettings = (store.settings as Record<string, unknown>) || {};
    const newSettings = {
      ...existingSettings,
      pageBuilderSections: JSON.parse(JSON.stringify(sections)),
    };

    const { error } = await supabase
      .from('stores')
      .update({
        settings: newSettings as unknown as Record<string, never>,
      })
      .eq('id', store.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to save changes', variant: 'destructive' });
    } else {
      toast({ title: 'Saved!', description: 'Your changes have been saved.' });
      setHasChanges(false);
      refetchStore();
    }
    setSaving(false);
  };

  const getPreviewWidth = () => {
    switch (previewDevice) {
      case 'mobile': return 'max-w-[375px]';
      case 'tablet': return 'max-w-[768px]';
      default: return 'max-w-full';
    }
  };

  const selectedSectionData = sections.find(s => s.id === selectedSection);

  return (
    <div className="h-screen flex flex-col bg-muted/30 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-background border-b flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-semibold">Page Builder</h1>
            <p className="text-xs text-muted-foreground">{store?.name || 'Loading...'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Device Preview Toggle */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={previewDevice === 'desktop' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8"
              onClick={() => setPreviewDevice('desktop')}
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              variant={previewDevice === 'tablet' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8"
              onClick={() => setPreviewDevice('tablet')}
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              variant={previewDevice === 'mobile' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8"
              onClick={() => setPreviewDevice('mobile')}
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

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

          {/* Preview */}
          <Button variant="outline" size="sm" asChild>
            <a href={`/store/${store?.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Preview
            </a>
          </Button>

          {/* Save */}
          <Button onClick={handleSave} disabled={saving || !hasChanges}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Panel - Sections List */}
        <aside className="w-80 bg-background border-r flex flex-col overflow-hidden flex-shrink-0">
          <Tabs defaultValue="sections" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="mx-4 mt-4 grid grid-cols-2">
              <TabsTrigger value="sections">
                <Layers className="h-4 w-4 mr-2" />
                Sections
              </TabsTrigger>
              <TabsTrigger value="add">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sections" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={sections.map(s => s.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {sections.map((section) => (
                        <SortableSection
                          key={section.id}
                          section={section}
                          isSelected={selectedSection === section.id}
                          onSelect={() => setSelectedSection(section.id)}
                          onToggle={() => handleToggleSection(section.id)}
                          onDelete={() => handleDeleteSection(section.id)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>

                {sections.length === 0 && (
                  <div className="text-center py-8">
                    <Layers className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No sections yet</p>
                    <p className="text-sm text-muted-foreground">Add sections from the Add tab</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="add" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                <div className="space-y-6">
                  {(['hero', 'content', 'products', 'marketing'] as const).map((category) => (
                    <div key={category}>
                      <h3 className="font-medium text-sm uppercase text-muted-foreground mb-3">
                        {category}
                      </h3>
                      <div className="space-y-1">
                        {(Object.entries(sectionRegistry) as [SectionType, typeof sectionRegistry[SectionType]][])
                          .filter(([, info]) => info.category === category)
                          .map(([type]) => (
                            <SectionPaletteItem
                              key={type}
                              type={type}
                              onAdd={() => handleAddSection(type)}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Center - Live Preview */}
        <main className="flex-1 p-6 overflow-hidden flex flex-col">
          <div className="flex-1 bg-background rounded-xl border shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
              <span className="text-xs text-muted-foreground">Live Preview</span>
              <Badge variant="outline" className="text-xs">
                {previewDevice}
              </Badge>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-muted/30 flex justify-center">
              <div className={cn("bg-background shadow-lg transition-all w-full", getPreviewWidth())}>
                <div className="relative isolate transform-gpu">
                  <iframe
                    src={`/store/${store?.slug}?preview=true&t=${Date.now()}`}
                    className="w-full h-[800px] border-0"
                    title="Preview"
                  />
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right Panel - Section Settings */}
        {selectedSectionData && (
          <aside className="w-80 bg-background border-l flex-shrink-0 overflow-hidden">
            <SectionSettingsPanel
              section={selectedSectionData}
              onUpdate={(updates) => handleUpdateSection(selectedSectionData.id, updates)}
              onClose={() => setSelectedSection(null)}
            />
          </aside>
        )}
      </div>

      {/* Floating Save Indicator */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <div className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse" />
          <span className="text-sm font-medium">Unsaved changes</span>
        </div>
      )}
    </div>
  );
}
