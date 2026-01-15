import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/hooks/useStore';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, Trash2, GripVertical, Settings2, Eye, Sparkles, Loader2, 
  ExternalLink, Save, LayoutGrid, Layers, 
  Type, ChevronRight, RefreshCw, Lock
} from 'lucide-react';
import { PageSection, SectionType, getSectionLabel, defaultSections, sectionIcons } from '@/lib/pageBuilder';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ImageDropzone, MultiImageDropzone } from './ImageDropzone';
import { cn } from '@/lib/utils';
import { UpgradePrompt } from './UpgradePrompt';

// Section thumbnails for visual reference
const sectionThumbnails: Record<SectionType, string> = {
  'hero': '🖼️',
  'featured-products': '⭐',
  'product-carousel': '🎠',
  'category-carousel': '📁',
  'promo-banner': '📢',
  'promo-banners-grid': '🎴',
  'sub-banner': '📋',
  'info-bar': '🏷️',
  'marquee-banner': '📜',
  'category-grid': '📦',
  'product-grid': '🛍️',
  'flash-deals': '⚡',
  'testimonials': '💬',
  'newsletter': '📧',
  'trust-badges': '🛡️',
  'image-gallery': '🖼️',
  'video-embed': '🎬',
  'countdown-timer': '⏰',
  'custom-html': '💻',
  'instagram-feed': '📸',
  'related-products': '🔗',
  'upsells': '📈',
};

const sectionDescriptions: Record<SectionType, string> = {
  'hero': 'Main banner with image, text & CTA',
  'featured-products': 'Showcase your best products',
  'product-carousel': 'Scrollable product slider',
  'category-carousel': 'Browse categories carousel',
  'promo-banner': 'Promotional announcement',
  'promo-banners-grid': '3-column promotional banners',
  'sub-banner': 'Info bar with highlights',
  'info-bar': 'Info bar with highlights',
  'marquee-banner': 'Scrolling text banner',
  'category-grid': 'Category tiles grid',
  'product-grid': 'Full product listing',
  'flash-deals': 'Countdown with sale urgency',
  'testimonials': 'Customer reviews',
  'newsletter': 'Email subscription form',
  'trust-badges': 'Trust & security badges',
  'image-gallery': 'Photo gallery grid',
  'video-embed': 'Embed YouTube or Vimeo video',
  'countdown-timer': 'Sale countdown with urgency',
  'custom-html': 'Add custom HTML content',
  'instagram-feed': 'Instagram gallery with posts',
  'related-products': 'Product recommendations',
  'upsells': 'Cross-sell recommendations',
};

interface SortableSectionCardProps {
  section: PageSection;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function SortableSectionCard({ section, onToggle, onEdit, onDelete }: SortableSectionCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`group flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
        section.enabled 
          ? 'bg-card border-border hover:border-primary/30 hover:shadow-md' 
          : 'bg-muted/20 border-dashed border-muted-foreground/20'
      }`}
    >
      {/* Drag Handle */}
      <button 
        {...attributes} 
        {...listeners} 
        className="cursor-grab active:cursor-grabbing p-1.5 rounded-lg hover:bg-muted transition-colors touch-none"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </button>

      {/* Section Icon & Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">{sectionThumbnails[section.type]}</span>
          <div className="min-w-0">
            <p className={`font-medium text-sm truncate ${section.enabled ? 'text-foreground' : 'text-muted-foreground'}`}>
              {getSectionLabel(section.type)}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {sectionDescriptions[section.type]}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Switch 
          checked={section.enabled} 
          onCheckedChange={onToggle}
          className="data-[state=checked]:bg-primary"
        />
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onEdit}
        >
          <Settings2 className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface SectionEditorProps {
  section: PageSection;
  onSave: (section: PageSection) => void;
  onClose: () => void;
  onGenerateAI: (type: string) => Promise<void>;
  onImageUpload: (file: File) => Promise<string | null>;
  generatingAI: boolean;
  uploading: boolean;
  canUseAI: boolean;
}

function SectionEditor({ section, onSave, onClose, onGenerateAI, onImageUpload, generatingAI, uploading, canUseAI }: SectionEditorProps) {
  const [settings, setSettings] = useState(section.settings);

  useEffect(() => {
    setSettings(section.settings);
  }, [section.settings]);

  const updateSetting = (key: string, value: string | number | boolean | string[]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave({ ...section, settings });
    onClose();
  };

  return (
    <div className="space-y-6">
      {/* Title Field */}
      {section.type !== 'trust-badges' && section.type !== 'sub-banner' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Section Title</Label>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onGenerateAI('headline')}
              disabled={generatingAI || !canUseAI}
              className={cn("h-7 text-xs gap-1", !canUseAI && "opacity-60")}
              title={!canUseAI ? "Upgrade to Grow plan to unlock AI generation" : "Generate with AI"}
            >
              {generatingAI ? <Loader2 className="h-3 w-3 animate-spin" /> : !canUseAI ? <Lock className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              {!canUseAI ? 'Locked' : 'Generate'}
            </Button>
          </div>
          <Input 
            value={settings.title as string || ''} 
            onChange={(e) => updateSetting('title', e.target.value)}
            placeholder="Enter section title..."
            className="h-10"
          />
        </div>
      )}

      {/* Subtitle Field */}
      {['hero', 'featured-products', 'newsletter', 'promo-banner'].includes(section.type) && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Subtitle</Label>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onGenerateAI('tagline')}
              disabled={generatingAI || !canUseAI}
              className={cn("h-7 text-xs gap-1", !canUseAI && "opacity-60")}
              title={!canUseAI ? "Upgrade to Grow plan to unlock AI generation" : "Generate with AI"}
            >
              {generatingAI ? <Loader2 className="h-3 w-3 animate-spin" /> : !canUseAI ? <Lock className="h-3 w-3" /> : <Type className="h-3 w-3" />}
              {!canUseAI ? 'Locked' : 'Generate'}
            </Button>
          </div>
          <Input 
            value={settings.subtitle as string || ''} 
            onChange={(e) => updateSetting('subtitle', e.target.value)}
            placeholder="Enter subtitle..."
            className="h-10"
          />
        </div>
      )}

      {/* Banner Image */}
      {['hero', 'promo-banner'].includes(section.type) && (
        <div className="space-y-3">
          <Label className="text-sm font-medium">Banner Image</Label>
          <ImageDropzone
            value={settings.bannerUrl as string}
            onChange={(url) => updateSetting('bannerUrl', url)}
            onUpload={onImageUpload}
            uploading={uploading}
            placeholder="Drag & drop a banner image"
            aspectRatio="banner"
          />
        </div>
      )}

      {/* CTA Text */}
      {['hero', 'promo-banner', 'newsletter'].includes(section.type) && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Button Text</Label>
          <Input 
            value={settings.ctaText as string || settings.buttonText as string || ''} 
            onChange={(e) => updateSetting(section.type === 'newsletter' ? 'buttonText' : 'ctaText', e.target.value)}
            placeholder="Shop Now"
            className="h-10"
          />
        </div>
      )}

      {/* Hero Settings */}
      {section.type === 'hero' && (
        <>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Banner Height</Label>
            <Select value={settings.height as string || 'large'} onValueChange={(v) => updateSetting('height', v)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
                <SelectItem value="full">Full Screen</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium">Text Alignment</Label>
            <Select value={settings.textAlign as string || 'center'} onValueChange={(v) => updateSetting('textAlign', v)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="center">Center</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium">Overlay Darkness: {settings.overlayOpacity || 50}%</Label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={(settings.overlayOpacity as number) || 50}
              onChange={(e) => updateSetting('overlayOpacity', parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          <div className="flex items-center justify-between py-2">
            <Label className="text-sm font-medium">Show CTA Button</Label>
            <Switch 
              checked={(settings.showCta as boolean) !== false} 
              onCheckedChange={(v) => updateSetting('showCta', v)} 
            />
          </div>
        </>
      )}

      {/* Columns */}
      {['featured-products', 'product-grid', 'category-grid'].includes(section.type) && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Grid Columns</Label>
          <Select value={String(settings.columns || 4)} onValueChange={(v) => updateSetting('columns', parseInt(v))}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 Columns</SelectItem>
              <SelectItem value="3">3 Columns</SelectItem>
              <SelectItem value="4">4 Columns</SelectItem>
              <SelectItem value="5">5 Columns</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Product Limit */}
      {['featured-products', 'product-grid', 'product-carousel'].includes(section.type) && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Products to Show</Label>
          <Select value={String(settings.limit || 8)} onValueChange={(v) => updateSetting('limit', parseInt(v))}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="4">4 products</SelectItem>
              <SelectItem value="6">6 products</SelectItem>
              <SelectItem value="8">8 products</SelectItem>
              <SelectItem value="12">12 products</SelectItem>
              <SelectItem value="16">16 products</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Auto Play */}
      {['product-carousel', 'category-carousel', 'testimonials'].includes(section.type) && (
        <div className="flex items-center justify-between py-2">
          <Label className="text-sm font-medium">Auto Play</Label>
          <Switch 
            checked={settings.autoPlay as boolean ?? true} 
            onCheckedChange={(v) => updateSetting('autoPlay', v)} 
          />
        </div>
      )}

      {/* Sub-banner Items */}
      {section.type === 'sub-banner' && (
        <div className="space-y-3">
          <Label className="text-sm font-medium">Info Bar Items</Label>
          {((settings.items as string[]) || ['Free Shipping', '30-Day Returns', '24/7 Support']).map((item, idx) => (
            <div key={idx} className="flex gap-2">
              <Input 
                value={item}
                onChange={(e) => {
                  const items = [...((settings.items as string[]) || [])];
                  items[idx] = e.target.value;
                  updateSetting('items', items);
                }}
                placeholder={`Item ${idx + 1}`}
                className="h-10"
              />
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-10 w-10 shrink-0"
                onClick={() => {
                  const items = ((settings.items as string[]) || []).filter((_, i) => i !== idx);
                  updateSetting('items', items);
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => updateSetting('items', [...((settings.items as string[]) || []), ''])}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Item
          </Button>
        </div>
      )}

      {/* Video Embed Settings */}
      {section.type === 'video-embed' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Video URL</Label>
            <Input 
              value={settings.videoUrl as string || ''} 
              onChange={(e) => updateSetting('videoUrl', e.target.value)}
              placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
              className="h-10"
            />
            <p className="text-xs text-muted-foreground">Supports YouTube, Vimeo, and direct video URLs</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Aspect Ratio</Label>
            <Select value={settings.aspectRatio as string || '16:9'} onValueChange={(v) => updateSetting('aspectRatio', v)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="16:9">16:9 (Widescreen)</SelectItem>
                <SelectItem value="4:3">4:3 (Standard)</SelectItem>
                <SelectItem value="1:1">1:1 (Square)</SelectItem>
                <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between py-2">
            <Label className="text-sm font-medium">Autoplay</Label>
            <Switch 
              checked={settings.autoPlay as boolean ?? false} 
              onCheckedChange={(v) => updateSetting('autoPlay', v)} 
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <Label className="text-sm font-medium">Muted</Label>
            <Switch 
              checked={settings.muted as boolean ?? true} 
              onCheckedChange={(v) => updateSetting('muted', v)} 
            />
          </div>
        </div>
      )}

      {/* Countdown Timer Settings */}
      {section.type === 'countdown-timer' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">End Date & Time</Label>
            <Input 
              type="datetime-local"
              value={settings.endDate as string || ''} 
              onChange={(e) => updateSetting('endDate', e.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">CTA Button Text</Label>
            <Input 
              value={settings.ctaText as string || 'Shop Now'} 
              onChange={(e) => updateSetting('ctaText', e.target.value)}
              placeholder="Shop Now"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">CTA Link URL</Label>
            <Input 
              value={settings.ctaUrl as string || ''} 
              onChange={(e) => updateSetting('ctaUrl', e.target.value)}
              placeholder="/products or external URL"
              className="h-10"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Background Color</Label>
              <Input 
                type="color"
                value={settings.backgroundColor as string || '#000000'} 
                onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                className="h-10 cursor-pointer"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Text Color</Label>
              <Input 
                type="color"
                value={settings.textColor as string || '#ffffff'} 
                onChange={(e) => updateSetting('textColor', e.target.value)}
                className="h-10 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Custom HTML Settings */}
      {section.type === 'custom-html' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">HTML Content</Label>
            <textarea 
              value={settings.htmlContent as string || ''} 
              onChange={(e) => updateSetting('htmlContent', e.target.value)}
              placeholder="<div>Your custom HTML here...</div>"
              className="w-full h-48 px-3 py-2 text-sm rounded-lg border bg-background font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground">Use HTML and inline styles. Scripts are not supported for security.</p>
          </div>
        </div>
      )}

      {/* Image Gallery Settings */}
      {section.type === 'image-gallery' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Grid Columns</Label>
            <Select value={String(settings.columns || 4)} onValueChange={(v) => updateSetting('columns', parseInt(v))}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Columns</SelectItem>
                <SelectItem value="3">3 Columns</SelectItem>
                <SelectItem value="4">4 Columns</SelectItem>
                <SelectItem value="5">5 Columns</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Aspect Ratio</Label>
            <Select value={settings.aspectRatio as string || 'square'} onValueChange={(v) => updateSetting('aspectRatio', v)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="square">Square (1:1)</SelectItem>
                <SelectItem value="portrait">Portrait (3:4)</SelectItem>
                <SelectItem value="landscape">Landscape (4:3)</SelectItem>
                <SelectItem value="wide">Wide (16:9)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            <Label className="text-sm font-medium">Gallery Images</Label>
            <MultiImageDropzone
              images={(settings.images as string[]) || []}
              onChange={(images) => updateSetting('images', images)}
              onUpload={onImageUpload}
              uploading={uploading}
              maxImages={20}
            />
          </div>
        </div>
      )}

      {/* Flash Deals Settings */}
      {section.type === 'flash-deals' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">End Date & Time</Label>
            <Input 
              type="datetime-local"
              value={settings.endDate as string || ''} 
              onChange={(e) => updateSetting('endDate', e.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">CTA Button Text</Label>
            <Input 
              value={settings.ctaText as string || 'Shop Now'} 
              onChange={(e) => updateSetting('ctaText', e.target.value)}
              placeholder="Shop Now"
              className="h-10"
            />
          </div>
        </div>
      )}

      {/* Marquee Banner Settings */}
      {section.type === 'marquee-banner' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Scrolling Text</Label>
            <Input 
              value={settings.text as string || ''} 
              onChange={(e) => updateSetting('text', e.target.value)}
              placeholder="Since 1995 • High Quality Certified • Free Shipping"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Scroll Speed: {settings.speed || 30}s</Label>
            <input 
              type="range" 
              min="10" 
              max="60" 
              value={(settings.speed as number) || 30}
              onChange={(e) => updateSetting('speed', parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-xs text-muted-foreground">Lower = faster scroll</p>
          </div>
        </div>
      )}

      {/* Promo Banners Grid Settings */}
      {section.type === 'promo-banners-grid' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Number of Banners</Label>
            <Select value={String(settings.columns || 3)} onValueChange={(v) => updateSetting('columns', parseInt(v))}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Banners</SelectItem>
                <SelectItem value="3">3 Banners</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">Configure individual banners in Promo Banners section of your dashboard.</p>
        </div>
      )}

      {/* Instagram Feed Settings */}
      {section.type === 'instagram-feed' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Section Title</Label>
            <Input 
              value={settings.title as string || 'Our Instagram'} 
              onChange={(e) => updateSetting('title', e.target.value)}
              placeholder="Our Instagram"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Subtitle</Label>
            <Input 
              value={settings.subtitle as string || ''} 
              onChange={(e) => updateSetting('subtitle', e.target.value)}
              placeholder="Follow us for the latest updates"
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Instagram Username</Label>
            <Input 
              value={settings.username as string || '@yourstore'} 
              onChange={(e) => updateSetting('username', e.target.value)}
              placeholder="@yourstore"
              className="h-10"
            />
          </div>
          <p className="text-xs text-muted-foreground">Images are auto-generated demos. For live Instagram integration, contact support.</p>
        </div>
      )}

      {/* Animation Settings - Available for all sections except hero */}
      {section.type !== 'hero' && (
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-medium text-foreground">Animation Settings</h4>
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Entrance Animation</Label>
            <Select 
              value={(settings.animation as string) || 'fade-up'} 
              onValueChange={(v) => updateSetting('animation', v)}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fade-up">Fade Up</SelectItem>
                <SelectItem value="fade-in">Fade In</SelectItem>
                <SelectItem value="slide-left">Slide from Left</SelectItem>
                <SelectItem value="slide-right">Slide from Right</SelectItem>
                <SelectItem value="scale">Scale Up</SelectItem>
                <SelectItem value="none">No Animation</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onClose} className="flex-1">
          Cancel
        </Button>
        <Button onClick={handleSave} className="flex-1">
          Save Changes
        </Button>
      </div>
    </div>
  );
}

export function PageBuilder() {
  const { store, setStore } = useStore();
  const { toast } = useToast();
  const [sections, setSections] = useState<PageSection[]>([]);
  const [editingSection, setEditingSection] = useState<PageSection | null>(null);
  const [saving, setSaving] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [previewKey, setPreviewKey] = useState(() => Date.now());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (store) {
      const settings = store.settings as { pageLayout?: { sections: PageSection[] } } | null;
      if (settings?.pageLayout?.sections && settings.pageLayout.sections.length > 0) {
        setSections(settings.pageLayout.sections);
      } else {
        // Default: Only hero section - merchant adds more via page builder
        setSections([
          { id: 'hero-1', type: 'hero', enabled: true, settings: { title: '', subtitle: '', ctaText: 'Shop Now', height: 'large', bannerUrl: '', animation: 'fade-up' }, order: 0 },
        ]);
      }
    }
  }, [store?.id]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex).map((s, idx) => ({ ...s, order: idx }));
      });
      setHasUnsavedChanges(true);
    }
  };

  const toggleSection = (id: string) => {
    setSections(sections.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
    setHasUnsavedChanges(true);
  };

  const addSection = (type: SectionType) => {
    const newSection: PageSection = {
      id: `${type}-${Date.now()}`,
      type,
      enabled: true,
      settings: { ...defaultSections[type].settings },
      order: sections.length,
    };
    setSections([...sections, newSection]);
    setShowAddSection(false);
    setHasUnsavedChanges(true);
    toast({ title: 'Section added', description: `${getSectionLabel(type)} has been added to your page.` });
  };

  const deleteSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
    setHasUnsavedChanges(true);
    toast({ title: 'Section removed' });
  };

  const updateSection = (updatedSection: PageSection) => {
    setSections(sections.map(s => s.id === updatedSection.id ? updatedSection : s));
    setHasUnsavedChanges(true);
  };

  const handleImageUpload = async (file: File): Promise<string | null> => {
    if (!store) return null;
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${store.id}/uploads/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      toast({ title: 'Image uploaded successfully' });
      return urlData.publicUrl;
    } catch {
      toast({ variant: 'destructive', title: 'Upload failed' });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const subscription = useSubscription(store);
  const canUseAI = subscription.canAccessFeature('aiFeatures');

  const generateAIContent = async (contentType: string) => {
    if (!store || !editingSection) return;
    
    if (!canUseAI) {
      toast({ 
        variant: 'destructive', 
        title: 'AI Features Locked',
        description: 'Upgrade to Grow plan to unlock AI content generation.'
      });
      return;
    }
    
    setGeneratingAI(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-content', {
        body: { type: contentType, theme: store.theme, storeName: store.name },
      });

      if (error) throw error;

      const updateSettings = (prevSettings: PageSection['settings']) => {
        const newSettings = { ...prevSettings };
        if (contentType === 'headline') newSettings.title = data.content;
        else if (contentType === 'tagline') newSettings.subtitle = data.content;
        return newSettings;
      };

      setEditingSection(prev => prev ? { ...prev, settings: updateSettings(prev.settings) } : null);
      setSections(sections.map(s => 
        s.id === editingSection.id 
          ? { ...s, settings: updateSettings(s.settings) }
          : s
      ));

      toast({ title: 'Content generated' });
    } catch {
      toast({ variant: 'destructive', title: 'Generation failed' });
    } finally {
      setGeneratingAI(false);
    }
  };

  const refreshPreview = useCallback(() => {
    setPreviewKey(Date.now());
  }, []);

  const saveLayout = useCallback(async () => {
    if (!store) return;
    setSaving(true);

    try {
      const sectionsData = sections.map((s, idx) => ({
        id: s.id,
        type: s.type,
        enabled: s.enabled,
        settings: { ...s.settings },
        order: idx,
      }));
      
      const currentSettings = (store.settings as Record<string, unknown>) || {};
      const newSettings = {
        ...currentSettings,
        pageLayout: { sections: sectionsData, lastUpdated: new Date().toISOString() },
      };

      const { error } = await supabase
        .from('stores')
        .update({ settings: newSettings })
        .eq('id', store.id);

      if (error) throw error;

      setStore({ ...store, settings: newSettings });
      setHasUnsavedChanges(false);
      
      toast({ title: 'Layout saved successfully!' });
      
      // Auto-refresh preview after save
      setTimeout(refreshPreview, 500);
    } catch {
      toast({ variant: 'destructive', title: 'Save failed' });
    } finally {
      setSaving(false);
    }
  }, [store, sections, setStore, toast, refreshPreview]);

  if (!store) return null;

  const enabledCount = sections.filter(s => s.enabled).length;

  return (
    <div className="min-h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <LayoutGrid className="h-6 w-6 text-primary" />
            Page Builder
          </h1>
          <p className="text-muted-foreground mt-1">
            {enabledCount} of {sections.length} sections active
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer">
              <Eye className="h-4 w-4 mr-2" />
              Preview
              <ExternalLink className="h-3 w-3 ml-2" />
            </a>
          </Button>
          <Button 
            onClick={saveLayout} 
            disabled={saving || !hasUnsavedChanges}
            className={hasUnsavedChanges ? '' : 'opacity-50'}
          >
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            {saving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes' : 'Saved'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sections List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Sections Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-muted-foreground" />
              <h2 className="font-semibold">Page Sections</h2>
            </div>
            <Button 
              size="sm" 
              onClick={() => setShowAddSection(true)}
              className="gap-1"
            >
              <Plus className="h-4 w-4" />
              Add Section
            </Button>
          </div>

          {/* Sortable Sections */}
          <div className="bg-muted/30 rounded-xl p-4 border">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {sections.map((section) => (
                    <SortableSectionCard
                      key={section.id}
                      section={section}
                      onToggle={() => toggleSection(section.id)}
                      onEdit={() => setEditingSection(section)}
                      onDelete={() => deleteSection(section.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {sections.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <LayoutGrid className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">No sections yet</p>
                <p className="text-sm">Click "Add Section" to start building your page</p>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <h3 className="font-medium text-sm text-primary mb-2">💡 Quick Tips</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Drag sections to reorder them</li>
              <li>• Toggle the switch to show/hide sections</li>
              <li>• Click the gear icon to customize each section</li>
            </ul>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-muted-foreground" />
              <h2 className="font-semibold">Live Preview</h2>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setPreviewKey(Date.now())}
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
          
          <div className="bg-card border rounded-xl overflow-hidden">
            {/* Browser Chrome */}
            <div className="bg-muted/50 px-3 py-2 border-b flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 mx-2">
                <div className="bg-background rounded px-2 py-1 text-xs text-muted-foreground truncate">
                  {window.location.origin}/store/{store.slug}
                </div>
              </div>
            </div>
            
            {/* Preview */}
            <div className="h-[500px] bg-muted/10">
              <iframe
                key={previewKey}
                id="preview-iframe"
                src={`/store/${store.slug}?preview=true`}
                className="w-full h-full border-0"
                title="Store Preview"
              />
            </div>
          </div>

          {hasUnsavedChanges && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-sm text-amber-600 dark:text-amber-400">
              💡 Save your changes to see them in the preview
            </div>
          )}

          <Button variant="outline" asChild className="w-full">
            <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer">
              Open Full Preview
              <ChevronRight className="h-4 w-4 ml-1" />
            </a>
          </Button>
        </div>
      </div>

      {/* Add Section Sheet */}
      <Sheet open={showAddSection} onOpenChange={setShowAddSection}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Section
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-3">
            {(Object.keys(defaultSections) as SectionType[]).map((type) => (
              <button
                key={type}
                onClick={() => addSection(type)}
                className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border hover:border-primary/50 hover:bg-muted/30 transition-all text-left group"
              >
                <span className="text-2xl">{sectionThumbnails[type]}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                    {getSectionLabel(type)}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {sectionDescriptions[type]}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      {/* Edit Section Sheet */}
      <Sheet open={!!editingSection} onOpenChange={(open) => !open && setEditingSection(null)}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              {editingSection && (
                <>
                  <span>{sectionThumbnails[editingSection.type]}</span>
                  {getSectionLabel(editingSection.type)}
                </>
              )}
            </SheetTitle>
          </SheetHeader>
          {editingSection && (
            <div className="mt-6">
              <SectionEditor
                section={editingSection}
                onSave={updateSection}
                onClose={() => setEditingSection(null)}
                onGenerateAI={generateAIContent}
                onImageUpload={handleImageUpload}
                generatingAI={generatingAI}
                uploading={uploading}
                canUseAI={canUseAI}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
