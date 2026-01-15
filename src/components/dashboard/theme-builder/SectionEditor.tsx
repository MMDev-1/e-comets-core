import { useState } from 'react';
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
  GripVertical, Eye, EyeOff, Trash2, Settings2, 
  Monitor, Smartphone, ChevronDown, Copy, Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Textarea } from '@/components/ui/textarea';
import { 
  SectionConfig, 
  SectionType, 
  sectionDefinitions, 
  createDefaultSection 
} from '@/lib/themeBuilder';
import { cn } from '@/lib/utils';

interface SectionEditorProps {
  sections: SectionConfig[];
  onChange: (sections: SectionConfig[]) => void;
  onAddSection: (type: SectionType) => void;
}

// Sortable Section Card
function SortableSectionCard({ 
  section, 
  onUpdate, 
  onDelete,
  onDuplicate,
}: { 
  section: SectionConfig;
  onUpdate: (section: SectionConfig) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const def = sectionDefinitions[section.type];
  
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
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 'auto',
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={cn(
        'border rounded-lg bg-card transition-all',
        section.enabled ? 'border-border' : 'border-dashed border-muted-foreground/30 opacity-60',
        isDragging && 'shadow-lg ring-2 ring-primary'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
        </button>
        <span className="text-lg">{def.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{def.label}</p>
          <p className="text-[10px] text-muted-foreground">{def.description}</p>
        </div>
        
        {/* Visibility toggles */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onUpdate({ ...section, visibleOnDesktop: !section.visibleOnDesktop })}
            className={cn(
              'p-1 rounded transition-colors',
              section.visibleOnDesktop ? 'text-primary' : 'text-muted-foreground/50'
            )}
            title="Visible on desktop"
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onUpdate({ ...section, visibleOnMobile: !section.visibleOnMobile })}
            className={cn(
              'p-1 rounded transition-colors',
              section.visibleOnMobile ? 'text-primary' : 'text-muted-foreground/50'
            )}
            title="Visible on mobile"
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Enable toggle */}
        <Switch
          checked={section.enabled}
          onCheckedChange={(checked) => onUpdate({ ...section, enabled: checked })}
          className="scale-75"
        />
        
        {/* Expand/Actions */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1 hover:bg-muted rounded transition-colors"
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
        </button>
      </div>

      {/* Expanded Settings */}
      <Collapsible open={expanded}>
        <CollapsibleContent>
          <div className="px-3 pb-3 pt-1 border-t space-y-3">
            {/* Common Settings */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">Padding</Label>
                <Select 
                  value={String(section.settings.padding || 'medium')} 
                  onValueChange={(v: string) => onUpdate({ 
                    ...section, 
                    settings: { ...section.settings, padding: v as 'none' | 'small' | 'medium' | 'large' } 
                  })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">Animation</Label>
                <Select 
                  value={String(section.settings.animation || 'fade-up')} 
                  onValueChange={(v: string) => onUpdate({ 
                    ...section, 
                    settings: { ...section.settings, animation: v as 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale' | 'none' } 
                  })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="fade-up">Fade Up</SelectItem>
                    <SelectItem value="fade-in">Fade In</SelectItem>
                    <SelectItem value="slide-left">Slide Left</SelectItem>
                    <SelectItem value="scale">Scale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Section-specific settings */}
            <SectionSpecificSettings section={section} onUpdate={onUpdate} />

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onDuplicate}>
                <Copy className="h-3 w-3 mr-1" />
                Duplicate
              </Button>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={onDelete}>
                <Trash2 className="h-3 w-3 mr-1" />
                Remove
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function SectionSpecificSettings({ 
  section, 
  onUpdate 
}: { 
  section: SectionConfig;
  onUpdate: (section: SectionConfig) => void;
}) {
  const updateSetting = (key: string, value: unknown) => {
    onUpdate({
      ...section,
      settings: { ...section.settings, [key]: value },
    });
  };

  switch (section.type) {
    case 'hero':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Layout</Label>
            <Select value={String(section.settings.layout || 'stacked')} onValueChange={(v) => updateSetting('layout', v)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="stacked">Stacked (Center)</SelectItem>
                <SelectItem value="split">Split (50/50)</SelectItem>
                <SelectItem value="slider">Slideshow</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">Height</Label>
            <Select value={String(section.settings.height || 'large')} onValueChange={(v) => updateSetting('height', v)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small (40vh)</SelectItem>
                <SelectItem value="medium">Medium (60vh)</SelectItem>
                <SelectItem value="large">Large (80vh)</SelectItem>
                <SelectItem value="full">Full Screen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'featured-products':
    case 'product-carousel':
    case 'product-grid':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Title</Label>
            <Input 
              value={String(section.settings.title || '')} 
              onChange={(e) => updateSetting('title', e.target.value)}
              className="h-7 text-xs"
              placeholder="Section title"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[10px]">Columns</Label>
              <Select value={String(section.settings.columns || 4)} onValueChange={(v) => updateSetting('columns', parseInt(v))}>
                <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px]">Max Products</Label>
              <Select value={String(section.settings.limit || 8)} onValueChange={(v) => updateSetting('limit', parseInt(v))}>
                <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="8">8</SelectItem>
                  <SelectItem value="12">12</SelectItem>
                  <SelectItem value="16">16</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      );

    case 'category-grid':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Title</Label>
            <Input 
              value={String(section.settings.title || 'Shop by Category')} 
              onChange={(e) => updateSetting('title', e.target.value)}
              className="h-7 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">Columns</Label>
            <Select value={String(section.settings.columns || 3)} onValueChange={(v) => updateSetting('columns', parseInt(v))}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="4">4</SelectItem>
                <SelectItem value="6">6</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'testimonials':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Title</Label>
            <Input 
              value={String(section.settings.title || 'What Customers Say')} 
              onChange={(e) => updateSetting('title', e.target.value)}
              className="h-7 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">Layout</Label>
            <Select value={String(section.settings.layout || 'slider')} onValueChange={(v) => updateSetting('layout', v)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="slider">Slider</SelectItem>
                <SelectItem value="grid">Grid</SelectItem>
                <SelectItem value="masonry">Masonry</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'newsletter':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Title</Label>
            <Input 
              value={String(section.settings.title || 'Stay Updated')} 
              onChange={(e) => updateSetting('title', e.target.value)}
              className="h-7 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">Subtitle</Label>
            <Input 
              value={String(section.settings.subtitle || '')} 
              onChange={(e) => updateSetting('subtitle', e.target.value)}
              className="h-7 text-xs"
              placeholder="Subscribe for exclusive offers"
            />
          </div>
        </div>
      );

    case 'custom-html':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">HTML Content</Label>
            <Textarea 
              value={String(section.settings.htmlContent || '')} 
              onChange={(e) => updateSetting('htmlContent', e.target.value)}
              className="text-xs font-mono min-h-[100px]"
              placeholder="<div>Your custom HTML here</div>"
            />
          </div>
          <p className="text-[10px] text-muted-foreground">
            Supports HTML, scoped CSS, and sandboxed JavaScript
          </p>
        </div>
      );

    case 'video-embed':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Video URL</Label>
            <Input 
              value={String(section.settings.videoUrl || '')} 
              onChange={(e) => updateSetting('videoUrl', e.target.value)}
              className="h-7 text-xs"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">Aspect Ratio</Label>
            <Select value={String(section.settings.aspectRatio || '16:9')} onValueChange={(v) => updateSetting('aspectRatio', v)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="16:9">16:9</SelectItem>
                <SelectItem value="4:3">4:3</SelectItem>
                <SelectItem value="1:1">Square</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );

    case 'countdown-timer':
      return (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[10px]">Title</Label>
            <Input 
              value={String(section.settings.title || 'Limited Time Offer')} 
              onChange={(e) => updateSetting('title', e.target.value)}
              className="h-7 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px]">End Date</Label>
            <Input 
              type="datetime-local"
              value={String(section.settings.endDate || '')} 
              onChange={(e) => updateSetting('endDate', e.target.value)}
              className="h-7 text-xs"
            />
          </div>
        </div>
      );

    default:
      return null;
  }
}

// Add Section Modal
function AddSectionButton({ onAdd }: { onAdd: (type: SectionType) => void }) {
  const [open, setOpen] = useState(false);
  const sectionTypes = Object.entries(sectionDefinitions) as [SectionType, typeof sectionDefinitions[SectionType]][];

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Section
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2">
        <div className="grid grid-cols-2 gap-2 p-3 border rounded-lg bg-muted/30">
          {sectionTypes.map(([type, def]) => (
            <button
              key={type}
              onClick={() => { onAdd(type); setOpen(false); }}
              className="flex items-center gap-2 p-2 rounded-md text-left hover:bg-background transition-colors text-xs"
            >
              <span>{def.icon}</span>
              <span className="truncate">{def.label}</span>
            </button>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function SectionEditor({ sections, onChange, onAddSection }: SectionEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      
      const reorderedSections = arrayMove(sections, oldIndex, newIndex).map((section, index) => ({
        ...section,
        order: index,
      }));
      
      onChange(reorderedSections);
    }
  };

  const handleUpdate = (index: number, section: SectionConfig) => {
    const newSections = [...sections];
    newSections[index] = section;
    onChange(newSections);
  };

  const handleDelete = (index: number) => {
    onChange(sections.filter((_, i) => i !== index));
  };

  const handleDuplicate = (index: number) => {
    const section = sections[index];
    const newSection: SectionConfig = {
      ...section,
      id: `${section.type}-${Date.now()}-${sections.length}`,
      order: sections.length,
    };
    onChange([...sections, newSection]);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-sm mb-1">Page Sections</h3>
        <p className="text-xs text-muted-foreground">
          Drag to reorder, click to customize
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-340px)]">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={sections.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2 pr-4">
              {sections
                .sort((a, b) => a.order - b.order)
                .map((section, index) => (
                  <SortableSectionCard
                    key={section.id}
                    section={section}
                    onUpdate={(updated) => handleUpdate(index, updated)}
                    onDelete={() => handleDelete(index)}
                    onDuplicate={() => handleDuplicate(index)}
                  />
                ))}
            </div>
          </SortableContext>
        </DndContext>
      </ScrollArea>

      <AddSectionButton onAdd={onAddSection} />
    </div>
  );
}
