// Full PageBuilder Editor with Real-Time Preview, Templates & Section Settings
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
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
} from '@/lib/pageBuilderConfig';
import { ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, Save, Undo2, Redo2, Plus, Trash2, 
  GripVertical, Layers, Palette, Monitor, 
  Tablet, Smartphone, Image, Grid3X3, LayoutGrid, 
  MessageSquare, Mail, Shield, Play, Type, Timer,
  Megaphone, Instagram, Star, Columns,
  X, Check, ExternalLink, Pipette, Copy, BookMarked,
  MoreVertical, FolderOpen, Download, Globe, FileText
} from 'lucide-react';
import { PageManager, CustomPage, defaultPages } from '@/components/dashboard/PageManager';
import { MediaLibrary, MediaItem, MediaPicker } from '@/components/dashboard/MediaLibrary';

// Icon mapping for section types
const sectionIcons: Record<string, React.FC<{ className?: string }>> = {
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

// Section Template interface
interface SectionTemplate {
  id: string;
  name: string;
  section: SectionConfig;
  createdAt: string;
}

// Color Picker Component
function ColorPicker({ 
  color, 
  onChange, 
  label 
}: { 
  color: string; 
  onChange: (color: string) => void; 
  label: string;
}) {
  const [hsl, setHsl] = useState(() => {
    const match = color.match(/(\d+)\s+(\d+)%\s+(\d+)%/);
    return match 
      ? { h: parseInt(match[1]), s: parseInt(match[2]), l: parseInt(match[3]) }
      : { h: 0, s: 0, l: 50 };
  });

  const updateColor = (newHsl: typeof hsl) => {
    setHsl(newHsl);
    onChange(`${newHsl.h} ${newHsl.s}% ${newHsl.l}%`);
  };

  const previewColor = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <Popover>
          <PopoverTrigger asChild>
            <button
              className="w-8 h-8 rounded-md border shadow-sm flex items-center justify-center"
              style={{ backgroundColor: previewColor }}
            >
              <Pipette className="h-3 w-3 text-white mix-blend-difference" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4" align="end">
            <div className="space-y-4">
              <div 
                className="h-24 rounded-lg border"
                style={{ backgroundColor: previewColor }}
              />
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>Hue</span>
                    <span>{hsl.h}°</span>
                  </div>
                  <Slider
                    value={[hsl.h]}
                    min={0}
                    max={360}
                    step={1}
                    onValueChange={([h]) => updateColor({ ...hsl, h })}
                    className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>Saturation</span>
                    <span>{hsl.s}%</span>
                  </div>
                  <Slider
                    value={[hsl.s]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([s]) => updateColor({ ...hsl, s })}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>Lightness</span>
                    <span>{hsl.l}%</span>
                  </div>
                  <Slider
                    value={[hsl.l]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([l]) => updateColor({ ...hsl, l })}
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex gap-2">
        <div 
          className="flex-1 h-10 rounded-md border"
          style={{ backgroundColor: previewColor }}
        />
        <Input 
          value={color}
          onChange={(e) => onChange(e.target.value)}
          className="w-32 text-xs font-mono"
          placeholder="0 0% 50%"
        />
      </div>
    </div>
  );
}

// Theme Colors Panel
function ThemeColorsPanel({ 
  colors, 
  onUpdate 
}: { 
  colors: Record<string, string>;
  onUpdate: (colors: Record<string, string>) => void;
}) {
  const colorFields = [
    { key: 'primary', label: 'Primary Color' },
    { key: 'secondary', label: 'Secondary Color' },
    { key: 'accent', label: 'Accent Color' },
    { key: 'background', label: 'Background' },
    { key: 'foreground', label: 'Text Color' },
    { key: 'muted', label: 'Muted Background' },
  ];

  // Color presets
  const presets = [
    { name: 'Minimal', colors: { primary: '0 0% 9%', secondary: '0 0% 96%', accent: '0 0% 96%', background: '0 0% 100%', foreground: '0 0% 4%', muted: '0 0% 96%' } },
    { name: 'Ocean', colors: { primary: '200 100% 40%', secondary: '200 50% 95%', accent: '180 100% 40%', background: '200 20% 99%', foreground: '200 50% 10%', muted: '200 30% 96%' } },
    { name: 'Forest', colors: { primary: '142 76% 36%', secondary: '142 30% 95%', accent: '84 60% 45%', background: '0 0% 100%', foreground: '142 50% 10%', muted: '142 20% 96%' } },
    { name: 'Sunset', colors: { primary: '24 95% 53%', secondary: '30 50% 95%', accent: '350 80% 55%', background: '30 20% 99%', foreground: '24 50% 10%', muted: '30 30% 96%' } },
    { name: 'Luxury', colors: { primary: '45 100% 50%', secondary: '0 0% 10%', accent: '45 80% 60%', background: '0 0% 5%', foreground: '0 0% 95%', muted: '0 0% 15%' } },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Palette className="h-4 w-4" />
        Theme Colors
      </div>
      
      {/* Color Presets */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Quick Presets</Label>
        <div className="grid grid-cols-5 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => onUpdate(preset.colors)}
              className="group relative"
              title={preset.name}
            >
              <div className="flex flex-col gap-0.5 p-1 rounded border hover:ring-2 hover:ring-primary transition-all">
                <div className="h-4 rounded-sm" style={{ backgroundColor: `hsl(${preset.colors.primary.replace(/(\d+)\s+(\d+)%\s+(\d+)%/, '$1, $2%, $3%')})` }} />
                <div className="h-2 rounded-sm" style={{ backgroundColor: `hsl(${preset.colors.background.replace(/(\d+)\s+(\d+)%\s+(\d+)%/, '$1, $2%, $3%')})` }} />
              </div>
              <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-5">
        {colorFields.map(({ key, label }) => (
          <ColorPicker
            key={key}
            label={label}
            color={colors[key] || '0 0% 50%'}
            onChange={(value) => onUpdate({ ...colors, [key]: value })}
          />
        ))}
      </div>
    </div>
  );
}

// Sortable Section Item with template options
function SortableSection({ 
  section, 
  isSelected,
  onSelect,
  onToggle,
  onDelete,
  onDuplicate,
  onSaveAsTemplate,
}: { 
  section: SectionConfig;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onSaveAsTemplate: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: section.id,
    transition: {
      duration: 250,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = sectionIcons[sectionRegistry[section.type]?.icon] || Layers;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-2 p-3 bg-background border rounded-lg",
        "transition-all duration-200 ease-out",
        isDragging && "shadow-xl ring-2 ring-primary/50 z-50 scale-[1.02]",
        isSelected && "ring-2 ring-primary bg-primary/5",
        !section.enabled && "opacity-50"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className={cn(
          "p-1.5 rounded transition-colors",
          "hover:bg-muted cursor-grab active:cursor-grabbing",
          "focus:outline-none focus:ring-2 focus:ring-primary/50"
        )}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>
      
      <button
        onClick={onSelect}
        className="flex-1 flex items-center gap-3 text-left"
      >
        <div className={cn(
          "p-2 rounded transition-colors",
          isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
        )}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{section.title}</p>
          <p className="text-xs text-muted-foreground">{sectionRegistry[section.type]?.name}</p>
        </div>
      </button>

      <Switch
        checked={section.enabled}
        onCheckedChange={onToggle}
        className="data-[state=checked]:bg-primary"
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="p-1.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onDuplicate}>
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onSaveAsTemplate}>
            <BookMarked className="h-4 w-4 mr-2" />
            Save as Template
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDelete} className="text-destructive">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// Drag Overlay Item
function DragOverlayItem({ section }: { section: SectionConfig }) {
  const Icon = sectionIcons[sectionRegistry[section.type]?.icon] || Layers;
  
  return (
    <div className="flex items-center gap-2 p-3 bg-background border rounded-lg shadow-2xl ring-2 ring-primary">
      <div className="p-1.5">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="p-2 bg-primary text-primary-foreground rounded">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{section.title}</p>
        <p className="text-xs text-muted-foreground">{sectionRegistry[section.type]?.name}</p>
      </div>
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
  if (!info) return null;
  const Icon = sectionIcons[info.icon] || Layers;

  return (
    <button
      onClick={onAdd}
      className={cn(
        "flex items-center gap-3 p-3 w-full text-left rounded-lg",
        "hover:bg-muted transition-all duration-200",
        "hover:scale-[1.01] active:scale-[0.99]"
      )}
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

// Template Item
function TemplateItem({ 
  template, 
  onApply,
  onDelete 
}: { 
  template: SectionTemplate;
  onApply: () => void;
  onDelete: () => void;
}) {
  const Icon = sectionIcons[sectionRegistry[template.section.type]?.icon] || Layers;

  return (
    <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors group">
      <div className="p-2 bg-primary/10 rounded">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{template.name}</p>
        <p className="text-xs text-muted-foreground">{sectionRegistry[template.section.type]?.name}</p>
      </div>
      <Button size="sm" variant="ghost" onClick={onApply}>
        <Download className="h-4 w-4 mr-1" />
        Use
      </Button>
      <button 
        onClick={onDelete}
        className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

// Comprehensive Section Settings Panel (same as before - truncated for brevity)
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

  useEffect(() => {
    setTitle(section.title);
    setSettings(section.settings);
  }, [section]);

  const handleSave = () => {
    onUpdate({ title, settings });
  };

  const updateSetting = (key: string, value: unknown) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    // Auto-apply for live preview
    onUpdate({ title, settings: newSettings });
  };

  // Section-specific settings
  const renderSettings = () => {
    switch (section.type) {
      case 'hero':
      case 'hero-split':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input 
                value={(settings.headline as string) || ''} 
                onChange={(e) => updateSetting('headline', e.target.value)}
                placeholder="New Season Arrivals"
              />
            </div>
            <div className="space-y-2">
              <Label>Subheadline</Label>
              <Textarea 
                value={(settings.subheadline as string) || ''} 
                onChange={(e) => updateSetting('subheadline', e.target.value)}
                placeholder="Discover the latest trends"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={(settings.buttonText as string) || ''} 
                onChange={(e) => updateSetting('buttonText', e.target.value)}
                placeholder="Shop Now"
              />
            </div>
            <div className="space-y-2">
              <Label>Background Image URL</Label>
              <Input 
                value={(settings.imageUrl as string) || ''} 
                onChange={(e) => updateSetting('imageUrl', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Overlay Opacity</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[(settings.overlayOpacity as number) || 30]}
                  min={0}
                  max={100}
                  step={5}
                  onValueChange={([v]) => updateSetting('overlayOpacity', v)}
                  className="flex-1"
                />
                <span className="text-sm w-10">{(settings.overlayOpacity as number) || 30}%</span>
              </div>
            </div>
          </div>
        );
      
      case 'hero-video':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Make a Statement"
              />
            </div>
            <div className="space-y-2">
              <Label>Video URL (MP4)</Label>
              <Input 
                value={(settings.videoUrl as string) || ''} 
                onChange={(e) => updateSetting('videoUrl', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Autoplay</Label>
              <Switch
                checked={(settings.autoplay as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('autoplay', v)}
              />
            </div>
          </div>
        );

      case 'product-grid':
      case 'product-carousel':
      case 'featured-products':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Number of Products</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[(settings.limit as number) || 8]}
                  min={2}
                  max={24}
                  step={1}
                  onValueChange={([v]) => updateSetting('limit', v)}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-8">{(settings.limit as number) || 8}</span>
              </div>
            </div>
            {section.type === 'product-grid' && (
              <div className="space-y-2">
                <Label>Grid Columns</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[(settings.columns as number) || 4]}
                    min={2}
                    max={6}
                    step={1}
                    onValueChange={([v]) => updateSetting('columns', v)}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium w-8">{(settings.columns as number) || 4}</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <Label>Show "View All" Link</Label>
              <Switch
                checked={(settings.showViewAll as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showViewAll', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Quick Add</Label>
              <Switch
                checked={(settings.showQuickAdd as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showQuickAdd', v)}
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
              <div className="flex items-center gap-4">
                <Slider
                  value={[(settings.limit as number) || 4]}
                  min={2}
                  max={8}
                  step={1}
                  onValueChange={([v]) => updateSetting('limit', v)}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-8">{(settings.limit as number) || 4}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Product Count</Label>
              <Switch
                checked={(settings.showCount as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showCount', v)}
              />
            </div>
          </div>
        );

      case 'countdown':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Flash Sale Ends In"
              />
            </div>
            <div className="space-y-2">
              <Label>End Date & Time</Label>
              <Input 
                type="datetime-local"
                value={(settings.endDate as string) || ''} 
                onChange={(e) => updateSetting('endDate', e.target.value)}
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
                onChange={(e) => updateSetting('headline', e.target.value)}
                placeholder="Stay in the Loop"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                value={(settings.description as string) || ''} 
                onChange={(e) => updateSetting('description', e.target.value)}
                rows={2}
              />
            </div>
          </div>
        );

      case 'testimonials':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input 
                value={(settings.sectionTitle as string) || ''} 
                onChange={(e) => updateSetting('sectionTitle', e.target.value)}
                placeholder="What Our Customers Say"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Ratings</Label>
              <Switch
                checked={(settings.showRatings as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showRatings', v)}
              />
            </div>
          </div>
        );

      case 'instagram-feed':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Instagram Username</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">@</span>
                <Input 
                  value={(settings.username as string) || ''} 
                  onChange={(e) => updateSetting('username', e.target.value)}
                  placeholder="yourstore"
                />
              </div>
            </div>
          </div>
        );

      case 'marquee-banner':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Scrolling Text</Label>
              <Textarea 
                value={(settings.text as string) || ''} 
                onChange={(e) => updateSetting('text', e.target.value)}
                placeholder="FREE SHIPPING • NEW ARRIVALS •"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Scroll Speed</Label>
              <div className="grid grid-cols-3 gap-2">
                {['slow', 'normal', 'fast'].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => updateSetting('speed', speed)}
                    className={cn(
                      "py-2 text-sm border rounded-md transition-colors capitalize",
                      (settings.speed as string) === speed 
                        ? "bg-primary text-primary-foreground border-primary" 
                        : "hover:bg-muted"
                    )}
                  >
                    {speed}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No additional settings available for this section type.
          </p>
        );
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h3 className="font-semibold">Section Settings</h3>
          <p className="text-xs text-muted-foreground">{sectionRegistry[section.type]?.name}</p>
        </div>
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
              onChange={(e) => {
                setTitle(e.target.value);
                onUpdate({ title: e.target.value, settings });
              }}
            />
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4 text-sm">Section Options</h4>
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
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const [sections, setSections] = useState<SectionConfig[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('sections');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [iframeReady, setIframeReady] = useState(false);
  
  // Templates state
  const [templates, setTemplates] = useState<SectionTemplate[]>([]);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [sectionToSave, setSectionToSave] = useState<SectionConfig | null>(null);
  
  // Theme colors state
  const [themeColors, setThemeColors] = useState<Record<string, string>>({
    primary: '0 0% 9%',
    secondary: '0 0% 96%',
    accent: '0 0% 96%',
    background: '0 0% 100%',
    foreground: '0 0% 4%',
    muted: '0 0% 96%',
  });
  
  // History for undo/redo
  const [history, setHistory] = useState<SectionConfig[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Page management state
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [currentPageId, setCurrentPageId] = useState('homepage');
  const [pagesSections, setPagesSections] = useState<Record<string, SectionConfig[]>>({});
  const [leftPanelTab, setLeftPanelTab] = useState<'pages' | 'editor' | 'media'>('editor');
  
  // Media library state
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerCallback, setMediaPickerCallback] = useState<((url: string) => void) | null>(null);

  const themeId = ((store?.settings as Record<string, unknown>)?.themeId as ThemeId) || 'fashion';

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

  // Listen for iframe ready message
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'STOREFRONT_READY') {
        setIframeReady(true);
        // Send initial state
        sendToPreview(sections, themeColors);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sections, themeColors]);

  // Send updates to preview iframe
  const sendToPreview = useCallback((newSections: SectionConfig[], colors?: Record<string, string>) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'PAGEBUILDER_UPDATE',
        payload: {
          sections: newSections,
          themeColors: colors || themeColors,
        },
      }, '*');
    }
  }, [themeColors]);

  // Load sections, templates, colors, pages and media on mount
  useEffect(() => {
    if (store) {
      const storeSettings = store.settings as Record<string, unknown>;
      const savedSections = storeSettings?.pageBuilderSections as SectionConfig[] | undefined;
      const savedColors = storeSettings?.themeColors as Record<string, string> | undefined;
      const savedTemplates = storeSettings?.sectionTemplates as SectionTemplate[] | undefined;
      const savedPages = storeSettings?.customPages as CustomPage[] | undefined;
      const savedPagesSections = storeSettings?.pagesSections as Record<string, SectionConfig[]> | undefined;
      const savedMedia = storeSettings?.mediaLibrary as MediaItem[] | undefined;
      
      if (savedSections && Array.isArray(savedSections)) {
        setSections(savedSections);
        setPagesSections(prev => ({ ...prev, homepage: savedSections }));
      } else {
        const defaultSections = getDefaultSections(themeId);
        setSections(defaultSections);
        setPagesSections(prev => ({ ...prev, homepage: defaultSections }));
      }
      
      if (savedColors) {
        setThemeColors(savedColors);
      }
      
      if (savedTemplates) {
        setTemplates(savedTemplates);
      }
      
      if (savedPages && Array.isArray(savedPages)) {
        setPages(savedPages);
      }
      
      if (savedPagesSections) {
        setPagesSections(prev => ({ ...prev, ...savedPagesSections }));
      }
      
      if (savedMedia && Array.isArray(savedMedia)) {
        setMedia(savedMedia);
      }
    }
  }, [store, themeId]);

  // Load media from storage bucket
  useEffect(() => {
    const loadMedia = async () => {
      if (!store) return;
      
      const { data, error } = await supabase.storage
        .from('store-media')
        .list(store.id, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
      
      if (!error && data) {
        const mediaItems: MediaItem[] = data
          .filter(file => !file.name.startsWith('.'))
          .map(file => ({
            id: file.id,
            name: file.name,
            url: supabase.storage.from('store-media').getPublicUrl(`${store.id}/${file.name}`).data.publicUrl,
            type: file.metadata?.mimetype?.startsWith('video/') ? 'video' : 'image',
            size: file.metadata?.size || 0,
            createdAt: file.created_at || new Date().toISOString(),
          }));
        setMedia(mediaItems);
      }
    };
    
    loadMedia();
  }, [store]);

  // Switch page
  const handleSelectPage = useCallback((pageId: string) => {
    // Save current sections to pagesSections
    setPagesSections(prev => ({ ...prev, [currentPageId]: sections }));
    
    // Load sections for new page
    const newPageSections = pagesSections[pageId] || getDefaultSections(themeId);
    setSections(newPageSections);
    setCurrentPageId(pageId);
    setSelectedSection(null);
    sendToPreview(newPageSections);
  }, [currentPageId, sections, pagesSections, themeId, sendToPreview]);

  // Page CRUD handlers
  const handleCreatePage = useCallback((page: Omit<CustomPage, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPage: CustomPage = {
      ...page,
      id: `page-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPages(prev => [...prev, newPage]);
    setPagesSections(prev => ({ ...prev, [newPage.id]: [] }));
    setHasChanges(true);
    toast({ title: 'Page Created', description: `"${page.name}" has been created` });
  }, [toast]);

  const handleUpdatePage = useCallback((pageId: string, updates: Partial<CustomPage>) => {
    setPages(prev => prev.map(p => 
      p.id === pageId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    ));
    setHasChanges(true);
  }, []);

  const handleDeletePage = useCallback((pageId: string) => {
    setPages(prev => prev.filter(p => p.id !== pageId));
    setPagesSections(prev => {
      const { [pageId]: _, ...rest } = prev;
      return rest;
    });
    if (currentPageId === pageId) {
      handleSelectPage('homepage');
    }
    setHasChanges(true);
    toast({ title: 'Page Deleted' });
  }, [currentPageId, handleSelectPage, toast]);

  const handleDuplicatePage = useCallback((pageId: string) => {
    const page = pages.find(p => p.id === pageId) || defaultPages.find(p => p.id === pageId);
    if (!page) return;
    
    const newPage: CustomPage = {
      ...page,
      id: `page-${Date.now()}`,
      name: `${page.name} (Copy)`,
      slug: `${page.slug}-copy`,
      type: 'custom',
      isPublished: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPages(prev => [...prev, newPage]);
    setPagesSections(prev => ({ 
      ...prev, 
      [newPage.id]: [...(pagesSections[pageId] || getDefaultSections(themeId))] 
    }));
    setHasChanges(true);
    toast({ title: 'Page Duplicated' });
  }, [pages, pagesSections, themeId, toast]);

  // Media handlers
  const handleUploadMedia = useCallback(async (files: File[]) => {
    if (!store) return;
    
    for (const file of files) {
      const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = `${store.id}/${fileName}`;
      
      const { error } = await supabase.storage
        .from('store-media')
        .upload(filePath, file);
      
      if (!error) {
        const url = supabase.storage.from('store-media').getPublicUrl(filePath).data.publicUrl;
        const newItem: MediaItem = {
          id: `media-${Date.now()}`,
          name: file.name,
          url,
          type: file.type.startsWith('video/') ? 'video' : 'image',
          size: file.size,
          createdAt: new Date().toISOString(),
        };
        setMedia(prev => [newItem, ...prev]);
      }
    }
  }, [store]);

  const handleDeleteMedia = useCallback(async (mediaId: string) => {
    const item = media.find(m => m.id === mediaId);
    if (!item || !store) return;
    
    // Extract filename from URL
    const urlParts = item.url.split('/');
    const fileName = urlParts[urlParts.length - 1];
    
    await supabase.storage.from('store-media').remove([`${store.id}/${fileName}`]);
    setMedia(prev => prev.filter(m => m.id !== mediaId));
    toast({ title: 'File Deleted' });
  }, [media, store, toast]);

  const openMediaPicker = useCallback((callback: (url: string) => void) => {
    setMediaPickerCallback(() => callback);
    setMediaPickerOpen(true);
  }, []);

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
      const newSections = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setSections(newSections);
      sendToPreview(newSections);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newSections = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setSections(newSections);
      sendToPreview(newSections);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      const newSections = arrayMove(sections, oldIndex, newIndex);
      setSections(newSections);
      pushToHistory(newSections);
      sendToPreview(newSections);
    }
  };

  const handleAddSection = (type: SectionType) => {
    const newSection: SectionConfig = {
      id: `${type}-${Date.now()}`,
      type,
      title: sectionRegistry[type]?.name || type,
      enabled: true,
      settings: {},
    };
    const newSections = [...sections, newSection];
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
    setActiveTab('sections');
    setSelectedSection(newSection.id);
  };

  const handleAddFromTemplate = (template: SectionTemplate) => {
    const newSection: SectionConfig = {
      ...template.section,
      id: `${template.section.type}-${Date.now()}`,
    };
    const newSections = [...sections, newSection];
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
    setActiveTab('sections');
    setSelectedSection(newSection.id);
    toast({ title: 'Template Applied', description: `Added "${template.name}" section` });
  };

  const handleToggleSection = (id: string) => {
    const newSections = sections.map(s => 
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
  };

  const handleDeleteSection = (id: string) => {
    const newSections = sections.filter(s => s.id !== id);
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
    if (selectedSection === id) setSelectedSection(null);
  };

  const handleDuplicateSection = (id: string) => {
    const sectionToDuplicate = sections.find(s => s.id === id);
    if (!sectionToDuplicate) return;
    
    const duplicatedSection: SectionConfig = {
      ...sectionToDuplicate,
      id: `${sectionToDuplicate.type}-${Date.now()}`,
      title: `${sectionToDuplicate.title} (Copy)`,
    };
    
    const index = sections.findIndex(s => s.id === id);
    const newSections = [...sections];
    newSections.splice(index + 1, 0, duplicatedSection);
    
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
    setSelectedSection(duplicatedSection.id);
  };

  const handleSaveAsTemplate = (section: SectionConfig) => {
    setSectionToSave(section);
    setTemplateName(section.title);
    setSaveTemplateOpen(true);
  };

  const confirmSaveTemplate = () => {
    if (!sectionToSave || !templateName.trim()) return;
    
    const newTemplate: SectionTemplate = {
      id: `template-${Date.now()}`,
      name: templateName.trim(),
      section: { ...sectionToSave },
      createdAt: new Date().toISOString(),
    };
    
    setTemplates([...templates, newTemplate]);
    setHasChanges(true);
    setSaveTemplateOpen(false);
    setSectionToSave(null);
    setTemplateName('');
    toast({ title: 'Template Saved', description: `"${newTemplate.name}" is now available in your templates` });
  };

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(templates.filter(t => t.id !== templateId));
    setHasChanges(true);
  };

  const handleUpdateSection = (id: string, updates: Partial<SectionConfig>) => {
    const newSections = sections.map(s => 
      s.id === id ? { ...s, ...updates } : s
    );
    setSections(newSections);
    pushToHistory(newSections);
    sendToPreview(newSections);
  };

  const handleUpdateColors = (colors: Record<string, string>) => {
    setThemeColors(colors);
    setHasChanges(true);
    sendToPreview(sections, colors);
  };

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);

    // Update current page sections in pagesSections
    const updatedPagesSections = { ...pagesSections, [currentPageId]: sections };

    const existingSettings = (store.settings as Record<string, unknown>) || {};
    const newSettings = {
      ...existingSettings,
      pageBuilderSections: JSON.parse(JSON.stringify(sections)),
      themeColors: themeColors,
      sectionTemplates: templates,
      customPages: pages,
      pagesSections: updatedPagesSections,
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
  const activeDragSection = sections.find(s => s.id === activeDragId);

  const currentPage = pages.find(p => p.id === currentPageId) || defaultPages.find(p => p.id === currentPageId);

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
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{store?.name || 'Loading...'}</span>
              {currentPage && (
                <>
                  <span>•</span>
                  <Badge variant="outline" className="text-[10px] py-0 h-4">
                    <FileText className="h-2.5 w-2.5 mr-1" />
                    {currentPage.name}
                  </Badge>
                </>
              )}
            </div>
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
          <Button variant="ghost" size="icon" onClick={handleUndo} disabled={historyIndex <= 0}>
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRedo} disabled={historyIndex >= history.length - 1}>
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
        {/* Far Left Panel - Navigation */}
        <aside className="w-12 bg-background border-r flex flex-col items-center py-4 gap-2 flex-shrink-0">
          <Button
            variant={leftPanelTab === 'pages' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setLeftPanelTab('pages')}
            title="Pages"
          >
            <Globe className="h-4 w-4" />
          </Button>
          <Button
            variant={leftPanelTab === 'editor' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setLeftPanelTab('editor')}
            title="Editor"
          >
            <Layers className="h-4 w-4" />
          </Button>
          <Button
            variant={leftPanelTab === 'media' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setLeftPanelTab('media')}
            title="Media"
          >
            <Image className="h-4 w-4" />
          </Button>
        </aside>

        {/* Left Panel Content */}
        <aside className="w-80 bg-background border-r flex flex-col overflow-hidden flex-shrink-0">
          {leftPanelTab === 'pages' && (
            <PageManager
              pages={pages}
              currentPageId={currentPageId}
              onSelectPage={handleSelectPage}
              onCreatePage={handleCreatePage}
              onUpdatePage={handleUpdatePage}
              onDeletePage={handleDeletePage}
              onDuplicatePage={handleDuplicatePage}
              onOpenMediaPicker={openMediaPicker}
            />
          )}
          
          {leftPanelTab === 'media' && store && (
            <MediaLibrary
              storeId={store.id}
              media={media}
              onUpload={handleUploadMedia}
              onDelete={handleDeleteMedia}
            />
          )}
          
          {leftPanelTab === 'editor' && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <TabsList className="mx-4 mt-4 grid grid-cols-4">
                <TabsTrigger value="sections" className="text-xs">
                  <Layers className="h-3 w-3 mr-1" />
                  Sections
                </TabsTrigger>
                <TabsTrigger value="add" className="text-xs">
                  <Plus className="h-3 w-3 mr-1" />
                  Add
                </TabsTrigger>
                <TabsTrigger value="templates" className="text-xs">
                  <BookMarked className="h-3 w-3 mr-1" />
                  Templates
                </TabsTrigger>
                <TabsTrigger value="style" className="text-xs">
                  <Palette className="h-3 w-3 mr-1" />
                  Style
                </TabsTrigger>
              </TabsList>

            <TabsContent value="sections" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                      {sections.map((section) => (
                        <SortableSection
                          key={section.id}
                          section={section}
                          isSelected={selectedSection === section.id}
                          onSelect={() => setSelectedSection(section.id)}
                          onToggle={() => handleToggleSection(section.id)}
                          onDelete={() => handleDeleteSection(section.id)}
                          onDuplicate={() => handleDuplicateSection(section.id)}
                          onSaveAsTemplate={() => handleSaveAsTemplate(section)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                  
                  <DragOverlay>
                    {activeDragSection && <DragOverlayItem section={activeDragSection} />}
                  </DragOverlay>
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
                          .filter(([, info]) => info?.category === category)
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

            <TabsContent value="templates" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                {templates.length === 0 ? (
                  <div className="text-center py-8">
                    <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No saved templates</p>
                    <p className="text-sm text-muted-foreground">Save sections as templates to reuse them</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {templates.map((template) => (
                      <TemplateItem
                        key={template.id}
                        template={template}
                        onApply={() => handleAddFromTemplate(template)}
                        onDelete={() => handleDeleteTemplate(template.id)}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="style" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                <ThemeColorsPanel colors={themeColors} onUpdate={handleUpdateColors} />
              </ScrollArea>
            </TabsContent>
          </Tabs>
          )}
        </aside>

        {/* Center - Live Preview */}
        <main className="flex-1 p-6 overflow-hidden flex flex-col">
          <div className="flex-1 bg-background rounded-xl border shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Live Preview</span>
                {iframeReady && (
                  <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                    Connected
                  </Badge>
                )}
              </div>
              <Badge variant="outline" className="text-xs capitalize">
                {previewDevice}
              </Badge>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-muted/30 flex justify-center">
              <div className={cn(
                "bg-background shadow-lg transition-all duration-300 w-full",
                getPreviewWidth()
              )}>
                <div className="relative isolate transform-gpu">
                  <iframe
                    ref={iframeRef}
                    src={`/store/${store?.slug}?preview=true`}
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
          <aside className="w-80 bg-background border-l flex-shrink-0 overflow-hidden animate-slide-in-right">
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
        <div className="fixed bottom-6 right-6 bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-fade-in">
          <div className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse" />
          <span className="text-sm font-medium">Unsaved changes</span>
        </div>
      )}

      {/* Save Template Dialog */}
      <Dialog open={saveTemplateOpen} onOpenChange={setSaveTemplateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save as Template</DialogTitle>
            <DialogDescription>
              Save this section configuration to reuse it across your pages.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Template Name</Label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="My Custom Section"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveTemplateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSaveTemplate} disabled={!templateName.trim()}>
              <BookMarked className="h-4 w-4 mr-2" />
              Save Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Media Picker Dialog */}
      {store && (
        <MediaPicker
          open={mediaPickerOpen}
          onOpenChange={setMediaPickerOpen}
          storeId={store.id}
          media={media}
          onUpload={handleUploadMedia}
          onDelete={handleDeleteMedia}
          onSelect={(url) => {
            if (mediaPickerCallback) {
              mediaPickerCallback(url);
              setMediaPickerCallback(null);
            }
          }}
        />
      )}
    </div>
  );
}
