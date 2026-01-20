// Full PageBuilder Editor with Drag-and-Drop, Color Picker, and Section Settings
import { useState, useEffect, useCallback } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, Save, Undo2, Redo2, Plus, Trash2, 
  GripVertical, Layers, Palette, Monitor, 
  Tablet, Smartphone, Image, Grid3X3, LayoutGrid, 
  MessageSquare, Mail, Shield, Play, Type, Timer,
  Megaphone, Instagram, Star, Columns,
  X, Check, ExternalLink, Pipette
} from 'lucide-react';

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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Palette className="h-4 w-4" />
        Theme Colors
      </div>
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

// Sortable Section Item with enhanced drag handle
function SortableSection({ 
  section, 
  isSelected,
  onSelect,
  onToggle,
  onDelete,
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

      <button
        onClick={onDelete}
        className={cn(
          "p-1.5 rounded transition-all",
          "hover:bg-destructive/10 hover:text-destructive",
          "opacity-0 group-hover:opacity-100"
        )}
      >
        <Trash2 className="h-4 w-4" />
      </button>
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

// Comprehensive Section Settings Panel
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
    setSettings(prev => ({ ...prev, [key]: value }));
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
                placeholder="Discover the latest trends and elevate your style"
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
              <Label>Button Link</Label>
              <Input 
                value={(settings.buttonLink as string) || ''} 
                onChange={(e) => updateSetting('buttonLink', e.target.value)}
                placeholder="/products"
              />
            </div>
            <div className="space-y-2">
              <Label>Background Image URL</Label>
              <Input 
                value={(settings.imageUrl as string) || ''} 
                onChange={(e) => updateSetting('imageUrl', e.target.value)}
                placeholder="https://images.unsplash.com/..."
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
              <Label>Subheadline</Label>
              <Textarea 
                value={(settings.subtitle as string) || ''} 
                onChange={(e) => updateSetting('subtitle', e.target.value)}
                rows={2}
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
            <div className="space-y-2">
              <Label>Poster Image URL</Label>
              <Input 
                value={(settings.posterUrl as string) || ''} 
                onChange={(e) => updateSetting('posterUrl', e.target.value)}
                placeholder="Fallback image before video loads"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Autoplay</Label>
              <Switch
                checked={(settings.autoplay as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('autoplay', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Loop Video</Label>
              <Switch
                checked={(settings.loop as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('loop', v)}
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
                <Label>Grid Columns (Desktop)</Label>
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
              <Label>Show Price</Label>
              <Switch
                checked={(settings.showPrice as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showPrice', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Quick Add</Label>
              <Switch
                checked={(settings.showQuickAdd as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showQuickAdd', v)}
              />
            </div>
            <div className="space-y-2">
              <Label>Filter by Tag</Label>
              <Input 
                value={(settings.filterTag as string) || ''} 
                onChange={(e) => updateSetting('filterTag', e.target.value)}
                placeholder="e.g., featured, new-arrival"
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
            <div className="flex items-center justify-between">
              <Label>Show Description</Label>
              <Switch
                checked={(settings.showDescription as boolean) ?? false}
                onCheckedChange={(v) => updateSetting('showDescription', v)}
              />
            </div>
            <div className="space-y-2">
              <Label>Aspect Ratio</Label>
              <div className="grid grid-cols-3 gap-2">
                {['3:4', '1:1', '16:9'].map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => updateSetting('aspectRatio', ratio)}
                    className={cn(
                      "py-2 text-sm border rounded-md transition-colors",
                      (settings.aspectRatio as string) === ratio 
                        ? "bg-primary text-primary-foreground border-primary" 
                        : "hover:bg-muted"
                    )}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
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
              <Label>Subtitle</Label>
              <Input 
                value={(settings.subtitle as string) || ''} 
                onChange={(e) => updateSetting('subtitle', e.target.value)}
                placeholder="Up to 70% off selected items"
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
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={(settings.buttonText as string) || ''} 
                onChange={(e) => updateSetting('buttonText', e.target.value)}
                placeholder="Shop Sale"
              />
            </div>
            <div className="space-y-2">
              <Label>Button Link</Label>
              <Input 
                value={(settings.buttonLink as string) || ''} 
                onChange={(e) => updateSetting('buttonLink', e.target.value)}
                placeholder="/products?tag=sale"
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
                placeholder="Subscribe for exclusive offers, new arrivals, and insider-only discounts."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input 
                value={(settings.buttonText as string) || ''} 
                onChange={(e) => updateSetting('buttonText', e.target.value)}
                placeholder="Subscribe"
              />
            </div>
            <div className="space-y-2">
              <Label>Placeholder Text</Label>
              <Input 
                value={(settings.placeholder as string) || ''} 
                onChange={(e) => updateSetting('placeholder', e.target.value)}
                placeholder="Enter your email"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Privacy Note</Label>
              <Switch
                checked={(settings.showPrivacy as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showPrivacy', v)}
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
            <div className="space-y-2">
              <Label>Number of Testimonials</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[(settings.limit as number) || 3]}
                  min={1}
                  max={6}
                  step={1}
                  onValueChange={([v]) => updateSetting('limit', v)}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-8">{(settings.limit as number) || 3}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Ratings</Label>
              <Switch
                checked={(settings.showRatings as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showRatings', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Auto-rotate</Label>
              <Switch
                checked={(settings.autoRotate as boolean) ?? false}
                onCheckedChange={(v) => updateSetting('autoRotate', v)}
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
            <div className="space-y-2">
              <Label>Number of Images</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[(settings.imageCount as number) || 6]}
                  min={3}
                  max={12}
                  step={1}
                  onValueChange={([v]) => updateSetting('imageCount', v)}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-8">{(settings.imageCount as number) || 6}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Follow Button</Label>
              <Switch
                checked={(settings.showFollowButton as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showFollowButton', v)}
              />
            </div>
          </div>
        );

      case 'brand-logos':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Trusted by leading brands"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Grayscale Logos</Label>
              <Switch
                checked={(settings.grayscale as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('grayscale', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Auto Scroll</Label>
              <Switch
                checked={(settings.autoScroll as boolean) ?? false}
                onCheckedChange={(v) => updateSetting('autoScroll', v)}
              />
            </div>
          </div>
        );

      case 'before-after':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="See the Transformation"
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
            <div className="space-y-2">
              <Label>Before Image URL</Label>
              <Input 
                value={(settings.beforeImage as string) || ''} 
                onChange={(e) => updateSetting('beforeImage', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>After Image URL</Label>
              <Input 
                value={(settings.afterImage as string) || ''} 
                onChange={(e) => updateSetting('afterImage', e.target.value)}
                placeholder="https://..."
              />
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
                placeholder="FREE SHIPPING • NEW ARRIVALS • EASY RETURNS •"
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

      case 'featured-collection':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Collection Title</Label>
              <Input 
                value={(settings.title as string) || ''} 
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Summer Collection"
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
            <div className="space-y-2">
              <Label>Background Image</Label>
              <Input 
                value={(settings.image as string) || ''} 
                onChange={(e) => updateSetting('image', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Link</Label>
              <Input 
                value={(settings.link as string) || ''} 
                onChange={(e) => updateSetting('link', e.target.value)}
                placeholder="/products?collection=summer"
              />
            </div>
            <div className="space-y-2">
              <Label>Content Alignment</Label>
              <div className="grid grid-cols-2 gap-2">
                {['left', 'right'].map((align) => (
                  <button
                    key={align}
                    onClick={() => updateSetting('alignment', align)}
                    className={cn(
                      "py-2 text-sm border rounded-md transition-colors capitalize",
                      (settings.alignment as string) === align 
                        ? "bg-primary text-primary-foreground border-primary" 
                        : "hover:bg-muted"
                    )}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'trust-badges':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Show Free Shipping</Label>
              <Switch
                checked={(settings.showFreeShipping as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showFreeShipping', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Secure Payment</Label>
              <Switch
                checked={(settings.showSecurePayment as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showSecurePayment', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Easy Returns</Label>
              <Switch
                checked={(settings.showEasyReturns as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showEasyReturns', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show Support</Label>
              <Switch
                checked={(settings.showSupport as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showSupport', v)}
              />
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
              onChange={(e) => setTitle(e.target.value)}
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
  
  const [sections, setSections] = useState<SectionConfig[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('sections');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  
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

  // Load sections and colors on mount
  useEffect(() => {
    if (store) {
      const storeSettings = store.settings as Record<string, unknown>;
      const savedSections = storeSettings?.pageBuilderSections as SectionConfig[] | undefined;
      const savedColors = storeSettings?.themeColors as Record<string, string> | undefined;
      
      if (savedSections && Array.isArray(savedSections)) {
        setSections(savedSections);
      } else {
        setSections(getDefaultSections(themeId));
      }
      
      if (savedColors) {
        setThemeColors(savedColors);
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
    setActiveTab('sections');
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

  const handleUpdateColors = (colors: Record<string, string>) => {
    setThemeColors(colors);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);

    const existingSettings = (store.settings as Record<string, unknown>) || {};
    const newSettings = {
      ...existingSettings,
      pageBuilderSections: JSON.parse(JSON.stringify(sections)),
      themeColors: themeColors,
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
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="mx-4 mt-4 grid grid-cols-3">
              <TabsTrigger value="sections">
                <Layers className="h-4 w-4 mr-1" />
                Sections
              </TabsTrigger>
              <TabsTrigger value="add">
                <Plus className="h-4 w-4 mr-1" />
                Add
              </TabsTrigger>
              <TabsTrigger value="style">
                <Palette className="h-4 w-4 mr-1" />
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
                  
                  <DragOverlay>
                    {activeDragSection && (
                      <DragOverlayItem section={activeDragSection} />
                    )}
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

            <TabsContent value="style" className="flex-1 overflow-hidden mt-0 p-4">
              <ScrollArea className="h-full">
                <ThemeColorsPanel 
                  colors={themeColors}
                  onUpdate={handleUpdateColors}
                />
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Center - Live Preview */}
        <main className="flex-1 p-6 overflow-hidden flex flex-col">
          <div className="flex-1 bg-background rounded-xl border shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
              <span className="text-xs text-muted-foreground">Live Preview</span>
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
    </div>
  );
}
