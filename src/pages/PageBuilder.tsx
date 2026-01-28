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
  ExternalLink, Pipette, Copy, BookMarked,
  MoreVertical, FolderOpen, Download, Globe, FileText, Eye, EyeOff,
  TrendingUp, Sparkles, HelpCircle, Clock, MousePointer, Users,
  BarChart, Table, DollarSign, Send, MapPin, Newspaper, Box, Crown, Lock, Loader2
} from 'lucide-react';
import { PageManager, CustomPage, defaultPages } from '@/components/dashboard/PageManager';
import { MediaLibrary, MediaItem, MediaPicker } from '@/components/dashboard/MediaLibrary';
import { SectionEditor } from '@/components/dashboard/pagebuilder/SectionEditor';
import { TemplateManager, HomepageTemplate } from '@/components/dashboard/pagebuilder/TemplateManager';
import { useSubscription } from '@/hooks/useSubscription';
import { usePlanGating } from '@/hooks/usePlanGating';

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
  'TrendingUp': TrendingUp,
  'Sparkles': Sparkles,
  'Layers': Layers,
  'FileText': FileText,
  'HelpCircle': HelpCircle,
  'Clock': Clock,
  'MousePointer': MousePointer,
  'Users': Users,
  'BarChart': BarChart,
  'Table': Table,
  'DollarSign': DollarSign,
  'Send': Send,
  'MapPin': MapPin,
  'Newspaper': Newspaper,
  'Box': Box,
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

// Font options for typography
const fontOptions = [
  { value: 'Inter, system-ui, sans-serif', label: 'Inter' },
  { value: 'Playfair Display, Georgia, serif', label: 'Playfair Display' },
  { value: 'Montserrat, system-ui, sans-serif', label: 'Montserrat' },
  { value: 'Poppins, system-ui, sans-serif', label: 'Poppins' },
  { value: 'Roboto, system-ui, sans-serif', label: 'Roboto' },
  { value: 'Open Sans, system-ui, sans-serif', label: 'Open Sans' },
  { value: 'Lora, Georgia, serif', label: 'Lora' },
  { value: 'Merriweather, Georgia, serif', label: 'Merriweather' },
  { value: 'Oswald, system-ui, sans-serif', label: 'Oswald' },
  { value: 'DM Sans, system-ui, sans-serif', label: 'DM Sans' },
];

// Typography Panel Component
function TypographyPanel({
  fonts,
  onUpdate,
}: {
  fonts: { heading: string; body: string };
  onUpdate: (fonts: { heading: string; body: string }) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Type className="h-4 w-4" />
        Typography
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-sm">Heading Font</Label>
          <select
            value={fonts.heading}
            onChange={(e) => onUpdate({ ...fonts, heading: e.target.value })}
            className="w-full h-10 px-3 py-2 border rounded-md bg-background text-sm"
          >
            {fontOptions.map((font) => (
              <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                {font.label}
              </option>
            ))}
          </select>
          <p 
            className="text-lg font-bold mt-2 p-2 bg-muted rounded" 
            style={{ fontFamily: fonts.heading }}
          >
            Preview Heading
          </p>
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Body Font</Label>
          <select
            value={fonts.body}
            onChange={(e) => onUpdate({ ...fonts, body: e.target.value })}
            className="w-full h-10 px-3 py-2 border rounded-md bg-background text-sm"
          >
            {fontOptions.map((font) => (
              <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                {font.label}
              </option>
            ))}
          </select>
          <p 
            className="text-sm mt-2 p-2 bg-muted rounded" 
            style={{ fontFamily: fonts.body }}
          >
            Preview body text. This is how your paragraphs and descriptions will look.
          </p>
        </div>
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
        "group flex items-center gap-2 p-2.5 bg-card border rounded-lg",
        "transition-all duration-200 ease-out",
        isDragging && "shadow-xl ring-2 ring-primary/50 z-50 scale-[1.02]",
        isSelected && "ring-2 ring-primary border-primary",
        !section.enabled && "opacity-60"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className={cn(
          "p-1 rounded transition-colors flex-shrink-0",
          "hover:bg-muted cursor-grab active:cursor-grabbing",
          "focus:outline-none focus:ring-2 focus:ring-primary/50"
        )}
      >
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
      
      <button
        onClick={onSelect}
        className="flex-1 flex items-center gap-2 text-left min-w-0"
      >
        <div className={cn(
          "p-1.5 rounded-md transition-colors flex-shrink-0",
          isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
        )}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate leading-tight">{section.title}</p>
          <p className="text-[11px] text-muted-foreground truncate">{sectionRegistry[section.type]?.name}</p>
        </div>
      </button>

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 flex-shrink-0"
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
      >
        {section.enabled ? (
          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={onDuplicate}>
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onSaveAsTemplate}>
            <BookMarked className="h-4 w-4 mr-2" />
            Save as Template
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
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
// Section Palette Item with plan gating
function SectionPaletteItem({ 
  type, 
  onAdd,
  currentPlan = 'starter',
}: { 
  type: SectionType; 
  onAdd: () => void;
  currentPlan?: string;
}) {
  const info = sectionRegistry[type];
  if (!info) return null;
  const Icon = sectionIcons[info.icon] || Layers;
  
  // Check if section is available for current plan
  const planOrder = ['starter', 'grow', 'business', 'enterprise'];
  const minPlanIndex = info.minPlan ? planOrder.indexOf(info.minPlan) : 0;
  const currentPlanIndex = planOrder.indexOf(currentPlan);
  const isLocked = currentPlanIndex < minPlanIndex;
  const requiresUpgrade = info.minPlan && info.minPlan !== 'starter';

  return (
    <button
      onClick={isLocked ? undefined : onAdd}
      disabled={isLocked}
      className={cn(
        "flex items-center gap-2.5 p-2.5 w-full text-left rounded-lg",
        "transition-all duration-200",
        isLocked 
          ? "opacity-50 cursor-not-allowed bg-muted/30" 
          : "hover:bg-muted hover:scale-[1.01] active:scale-[0.99]"
      )}
    >
      <div className="p-1.5 rounded bg-primary/10">
        <Icon className="h-3.5 w-3.5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="font-medium text-sm">{info.name}</p>
          {isLocked && info.minPlan && (
            <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 capitalize">
              {info.minPlan}+
            </Badge>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground truncate">{info.description}</p>
      </div>
      {isLocked ? (
        <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
      ) : (
        <Plus className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
      )}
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

// Main PageBuilder Component
export default function PageBuilder() {
  const navigate = useNavigate();
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Subscription check
  const subscription = useSubscription(store);
  const planGating = usePlanGating(store);
  
  const [sections, setSections] = useState<SectionConfig[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('sections');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [iframeReady, setIframeReady] = useState(false);
  
  // Templates state (section templates)
  const [templates, setTemplates] = useState<SectionTemplate[]>([]);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [sectionToSave, setSectionToSave] = useState<SectionConfig | null>(null);
  
  // Homepage templates state
  const [homepageTemplates, setHomepageTemplates] = useState<HomepageTemplate[]>([]);
  
  // Theme colors state
  const [themeColors, setThemeColors] = useState<Record<string, string>>({
    primary: '0 0% 9%',
    secondary: '0 0% 96%',
    accent: '0 0% 96%',
    background: '0 0% 100%',
    foreground: '0 0% 4%',
    muted: '0 0% 96%',
  });
  
  // Typography state
  const [fonts, setFonts] = useState({
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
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
  const sendToPreview = useCallback((newSections: SectionConfig[], colors?: Record<string, string>, newFonts?: { heading: string; body: string }) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'PAGEBUILDER_UPDATE',
        payload: {
          sections: newSections,
          themeColors: colors || themeColors,
          fonts: newFonts || fonts,
        },
      }, '*');
    }
  }, [themeColors, fonts]);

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
      
      // Load saved fonts
      const savedFonts = storeSettings?.fonts as { heading: string; body: string } | undefined;
      if (savedFonts) {
        setFonts(savedFonts);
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

  // Switch page - Fixed to properly handle state transitions
  const handleSelectPage = useCallback((pageId: string) => {
    if (pageId === currentPageId) return; // Skip if same page
    
    // Save current sections to pagesSections using functional update
    setPagesSections(prev => {
      const updated = { ...prev, [currentPageId]: sections };
      
      // Load sections for new page (using the updated state)
      const newPageSections = updated[pageId] || getDefaultSections(themeId);
      
      // Update sections state
      setSections(newPageSections);
      setCurrentPageId(pageId);
      setSelectedSection(null);
      
      // Send to preview
      setTimeout(() => sendToPreview(newPageSections), 0);
      
      return updated;
    });
  }, [currentPageId, sections, themeId, sendToPreview]);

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

  // Populate all available sections for current plan with AI-generated content
  const [populatingProgress, setPopulatingProgress] = useState<{ current: number; total: number; currentSection: string } | null>(null);
  
  const handlePopulateAllSections = async () => {
    const planOrder = ['starter', 'grow', 'business', 'enterprise'];
    const currentPlanIndex = planOrder.indexOf(subscription.plan);
    
    // Gather all available sections for current plan
    const availableSectionTypes: { type: SectionType; info: typeof sectionRegistry[SectionType] }[] = [];
    (Object.entries(sectionRegistry) as [SectionType, typeof sectionRegistry[SectionType]][]).forEach(([type, info]) => {
      if (!info) return;
      const minPlanIndex = info.minPlan ? planOrder.indexOf(info.minPlan) : 0;
      if (currentPlanIndex >= minPlanIndex) {
        availableSectionTypes.push({ type, info });
      }
    });
    
    // Default settings for sections that don't support AI generation
    const sectionDefaults: Record<string, Record<string, unknown>> = {
      'marquee-banner': { text: 'FREE SHIPPING ON ORDERS $75+ ★ LUXURY FRAGRANCES ★ GIFT WRAPPING AVAILABLE' },
      'hero-slider': { autoPlay: true, interval: 5000 },
      'category-carousel': { title: 'Browse Categories' },
      'product-carousel': { limit: 12, title: 'Trending Fragrances' },
      'trending-products': { limit: 6, title: 'Trending Now' },
      'new-arrivals': { limit: 6, title: 'New Arrivals' },
      'featured-collection': { title: 'Summer Essentials' },
      'collection-tabs': { title: 'Shop Collections' },
      'promo-cards': { title: 'Special Offers' },
      'reviews-grid': { title: 'Customer Reviews' },
      'before-after': { title: 'The Transformation' },
      'brand-logos': { title: 'Featured Brands' },
      'instagram-feed': { title: 'Follow Us @OleumPerfumes' },
      'text-block': { content: 'Our fragrances are crafted with the finest natural ingredients from around the world.' },
      'rich-content': { title: 'Our Story' },
      'image-gallery': { title: 'Gallery', columns: 3 },
      'video-showcase': { title: 'Behind the Scenes' },
      'announcement-bar': { text: 'New customers get 15% off with code WELCOME15' },
      'faq-accordion': { title: 'Frequently Asked Questions' },
      'team-members': { title: 'Our Master Perfumers' },
      'stats-counter': { title: 'Our Achievements' },
      'features-grid': { title: 'Why Oleum Perfumes' },
      'contact-form': { title: 'Get in Touch' },
      'map-location': { title: 'Visit Our Boutique' },
      'icon-boxes': { title: 'Our Promise' },
    };
    
    // Section types that support AI content generation
    const AI_SUPPORTED_SECTIONS: Record<string, string> = {
      'hero': 'hero-banner',
      'hero-split': 'hero-banner',
      'hero-video': 'hero-banner',
      'product-grid': 'featured-products',
      'featured-products': 'featured-products',
      'testimonials': 'testimonials',
      'newsletter': 'newsletter',
      'category-grid': 'category-grid',
      'trust-badges': 'trust-badges',
      'banner-full': 'promo-banner',
      'banner-split': 'promo-banner',
      'countdown': 'countdown-deal',
      'cta-banner': 'promo-banner',
    };
    
    // Map AI response to section settings format
    const mapAIResponseToSettings = (type: string, response: Record<string, unknown>): Record<string, unknown> => {
      switch (type) {
        case 'hero':
        case 'hero-split':
          return {
            headline: response.headline || '',
            subheadline: response.subheadline || '',
            buttonText: response.ctaText || response.buttonText || 'Shop Now',
            buttonLink: '/products',
          };
        case 'hero-video':
          return {
            title: response.headline || response.title || '',
            subtitle: response.subheadline || response.subtitle || '',
            ctaText: response.ctaText || 'Explore Now',
          };
        case 'testimonials':
          return {
            sectionTitle: response.title || 'What Our Customers Say',
            testimonials: response.items || response.testimonials || [],
          };
        case 'newsletter':
          return {
            headline: response.headline || '',
            description: response.subtitle || '',
            buttonText: response.buttonText || 'Subscribe',
          };
        case 'trust-badges':
          return {
            badges: response.badges || [],
          };
        case 'countdown':
          return {
            title: response.title || '',
            subtitle: response.subtitle || '',
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          };
        case 'banner-full':
        case 'banner-split':
        case 'cta-banner':
          return {
            title: response.headline || '',
            subtitle: response.subtext || response.subtitle || '',
            buttonText: response.ctaText || 'Shop Now',
            buttonLink: '/products',
          };
        case 'category-grid':
          return {
            title: response.title || 'Shop by Category',
            subtitle: response.subtitle || '',
            columns: 4,
          };
        case 'product-grid':
        case 'featured-products':
          return {
            title: response.title || 'Featured Products',
            subtitle: response.subtitle || '',
            limit: 8,
            columns: 4,
          };
        default:
          return response;
      }
    };
    
    const allAvailableSections: SectionConfig[] = [];
    const businessType = store?.theme || 'fashion';
    const storeId = store?.id;
    
    let aiCreditsUsed = 0;
    let aiErrors: string[] = [];
    
    // Show initial progress
    setPopulatingProgress({ current: 0, total: availableSectionTypes.length, currentSection: 'Starting...' });
    
    toast({
      title: 'Populating Sections with AI',
      description: `Generating content for ${availableSectionTypes.length} sections...`,
    });
    
    // Process sections sequentially to avoid rate limits
    for (let i = 0; i < availableSectionTypes.length; i++) {
      const { type, info } = availableSectionTypes[i];
      
      setPopulatingProgress({ 
        current: i + 1, 
        total: availableSectionTypes.length, 
        currentSection: info.name 
      });
      
      const sectionId = `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      let settings: Record<string, unknown> = sectionDefaults[type] || {};
      
      // Check if this section type supports AI generation
      if (AI_SUPPORTED_SECTIONS[type] && storeId) {
        try {
          const { data, error } = await supabase.functions.invoke('generate-section-content', {
            body: {
              sectionType: AI_SUPPORTED_SECTIONS[type],
              businessType,
              brandTone: 'luxury',
              storeId,
            },
          });
          
          if (error) {
            console.error(`AI generation error for ${type}:`, error);
            aiErrors.push(`${info.name}: ${error.message}`);
          } else if (data && !data.error) {
            settings = { ...settings, ...mapAIResponseToSettings(type, data) };
            aiCreditsUsed++;
          } else if (data?.error) {
            // Handle rate limit or credit exhaustion
            if (data.error.includes('Rate limit') || data.error.includes('credits exhausted')) {
              console.warn(`AI rate limited at ${type}, using defaults for remaining sections`);
              aiErrors.push(`Rate limited after ${aiCreditsUsed} AI generations`);
              // Continue with defaults for this and remaining AI sections
            } else {
              aiErrors.push(`${info.name}: ${data.error}`);
            }
          }
          
          // Small delay between AI calls to avoid rate limiting
          if (i < availableSectionTypes.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        } catch (err) {
          console.error(`AI generation failed for ${type}:`, err);
          aiErrors.push(`${info.name}: Generation failed`);
        }
      }
      
      allAvailableSections.push({
        id: sectionId,
        type,
        title: info.name,
        enabled: true,
        settings,
      });
    }
    
    // Clear progress
    setPopulatingProgress(null);
    
    setSections(allAvailableSections);
    pushToHistory(allAvailableSections);
    sendToPreview(allAvailableSections);
    setActiveTab('sections');
    
    // Summary toast
    if (aiErrors.length > 0) {
      toast({ 
        title: `Added ${allAvailableSections.length} Sections`,
        description: `AI generated content for ${aiCreditsUsed} sections. ${aiErrors.length} used defaults.`,
        variant: aiCreditsUsed === 0 ? 'destructive' : 'default',
      });
    } else {
      toast({ 
        title: 'All Sections Added with AI Content', 
        description: `Added ${allAvailableSections.length} sections. Used ${aiCreditsUsed} AI credits.`
      });
    }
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
    sendToPreview(sections, colors, fonts);
  };
  
  const handleUpdateFonts = (newFonts: { heading: string; body: string }) => {
    setFonts(newFonts);
    setHasChanges(true);
    sendToPreview(sections, themeColors, newFonts);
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
      fonts: fonts,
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
        <aside className="w-12 bg-background border-r flex flex-col items-center py-4 gap-1 flex-shrink-0">
          <Button
            variant={leftPanelTab === 'pages' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setLeftPanelTab('pages')}
            title="Pages"
            className="h-9 w-9"
          >
            <Globe className="h-4 w-4" />
          </Button>
          <Button
            variant={leftPanelTab === 'editor' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setLeftPanelTab('editor')}
            title="Editor"
            className="h-9 w-9"
          >
            <Layers className="h-4 w-4" />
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
          
          {leftPanelTab === 'editor' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Editor Header */}
              <div className="px-4 py-3 border-b bg-muted/30">
                <h2 className="font-semibold text-sm">Page Editor</h2>
                <p className="text-xs text-muted-foreground">Drag to reorder, click to edit</p>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                <div className="px-3 py-2 border-b">
                  <TabsList className="w-full grid grid-cols-4 h-9">
                    <TabsTrigger value="sections" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1">
                      <Layers className="h-3 w-3" />
                      Sections
                    </TabsTrigger>
                    <TabsTrigger value="add" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1">
                      <Plus className="h-3 w-3" />
                      Add
                    </TabsTrigger>
                    <TabsTrigger value="templates" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1">
                      <BookMarked className="h-3 w-3" />
                      Saved
                    </TabsTrigger>
                    <TabsTrigger value="style" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1">
                      <Palette className="h-3 w-3" />
                      Style
                    </TabsTrigger>
                  </TabsList>
                </div>

              <TabsContent value="sections" className="flex-1 overflow-hidden mt-0 px-3 py-2">
                <ScrollArea className="h-full">
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-1.5">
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
                      <Layers className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-sm font-medium text-muted-foreground">No sections yet</p>
                      <p className="text-xs text-muted-foreground mt-1">Add sections from the Add tab</p>
                    </div>
                  )}

                  {/* Populate All Button */}
                  <div className="mt-4 pt-4 border-t">
                    {populatingProgress ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          <span className="font-medium">Generating with AI...</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(populatingProgress.current / populatingProgress.total) * 100}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-muted-foreground text-center">
                          {populatingProgress.current}/{populatingProgress.total}: {populatingProgress.currentSection}
                        </p>
                      </div>
                    ) : (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={handlePopulateAllSections}
                        >
                          <Sparkles className="h-4 w-4 mr-2" />
                          Populate All {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Sections
                        </Button>
                        <p className="text-[10px] text-muted-foreground text-center mt-2">
                          Add all {Object.entries(sectionRegistry).filter(([, info]) => {
                            const planOrder = ['starter', 'grow', 'business', 'enterprise'];
                            const minPlanIndex = info?.minPlan ? planOrder.indexOf(info.minPlan) : 0;
                            return planOrder.indexOf(subscription.plan) >= minPlanIndex;
                          }).length} sections with AI-generated content
                        </p>
                      </>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

            <TabsContent value="add" className="flex-1 overflow-hidden mt-0 px-3 py-2">
              <ScrollArea className="h-full">
                <div className="space-y-4">
                  {(['hero', 'products', 'content', 'marketing', 'advanced'] as const).map((category) => (
                    <div key={category}>
                      <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2 px-1">
                        {category}
                      </h3>
                      <div className="space-y-0.5">
                        {(Object.entries(sectionRegistry) as [SectionType, typeof sectionRegistry[SectionType]][])
                          .filter(([, info]) => info?.category === category)
                          .map(([type]) => (
                            <SectionPaletteItem
                              key={type}
                              type={type}
                              onAdd={() => handleAddSection(type)}
                              currentPlan={subscription.plan}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="templates" className="flex-1 overflow-hidden mt-0 px-3 py-2">
              <ScrollArea className="h-full">
                {templates.length === 0 ? (
                  <div className="text-center py-8">
                    <FolderOpen className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">No saved templates</p>
                    <p className="text-xs text-muted-foreground mt-1">Save sections to reuse them later</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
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

            <TabsContent value="style" className="flex-1 overflow-hidden mt-0 px-3 py-2">
              <ScrollArea className="h-full">
                <div className="space-y-8">
                  <TypographyPanel fonts={fonts} onUpdate={handleUpdateFonts} />
                  <Separator />
                  <ThemeColorsPanel colors={themeColors} onUpdate={handleUpdateColors} />
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
            </div>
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
                    src={`/store/${store?.slug}${currentPageId !== 'homepage' ? `/${currentPageId}` : ''}?preview=true`}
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
          <aside className="w-96 bg-background border-l flex-shrink-0 overflow-hidden">
            <SectionEditor
              section={selectedSectionData}
              onUpdate={(updates) => handleUpdateSection(selectedSectionData.id, updates)}
              onClose={() => setSelectedSection(null)}
              onOpenMediaPicker={openMediaPicker}
              storeId={store?.id}
              plan={subscription.plan}
              businessType={store?.theme ?? 'fashion'}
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
