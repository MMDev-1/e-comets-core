// Advanced Section Editor with Full Content Control & Media Uploads
import { useState, useEffect } from 'react';
import { SectionConfig, SectionType, sectionRegistry } from '@/lib/pageBuilderConfig';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { 
  X, Check, Image as ImageIcon, Type, Settings, Layout, 
  Trash2, Plus, GripVertical, Upload, Link2, Sparkles, Wand2
} from 'lucide-react';
import { ProductPicker } from './ProductPicker';
import { CategoryPicker } from './CategoryPicker';
import { SimpleLinkField } from './LinkEditor';
import { AIContentGenerator } from './AIContentGenerator';
import type { PlanId } from '@/lib/planConfig';

interface SectionEditorProps {
  section: SectionConfig;
  onUpdate: (updates: Partial<SectionConfig>) => void;
  onClose: () => void;
  onOpenMediaPicker: (callback: (url: string) => void) => void;
  storeId?: string;
  plan?: PlanId;
  businessType?: string;
}

// Image Upload Field Component
function ImageUploadField({
  label,
  value,
  onChange,
  onPickMedia,
  aspectRatio = 'video',
  description,
}: {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  onPickMedia: () => void;
  aspectRatio?: 'square' | 'video' | 'banner' | 'portrait';
  description?: string;
}) {
  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    banner: 'aspect-[3/1]',
    portrait: 'aspect-[3/4]',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        {value && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs text-destructive hover:text-destructive"
            onClick={() => onChange('')}
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Remove
          </Button>
        )}
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      <div
        onClick={onPickMedia}
        className={cn(
          "relative border-2 border-dashed rounded-lg cursor-pointer transition-all overflow-hidden group",
          "hover:border-primary hover:bg-primary/5",
          aspectClasses[aspectRatio],
          !value && "flex items-center justify-center"
        )}
      >
        {value ? (
          <>
            <img src={value} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white text-sm font-medium">Change Image</span>
            </div>
          </>
        ) : (
          <div className="text-center p-4">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Click to upload</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Slides/Items Editor for carousels and galleries
function ItemsEditor({
  items,
  onChange,
  onOpenMediaPicker,
  itemType = 'slide',
  maxItems = 10,
  fields,
}: {
  items: Array<Record<string, unknown>>;
  onChange: (items: Array<Record<string, unknown>>) => void;
  onOpenMediaPicker: (callback: (url: string) => void) => void;
  itemType?: string;
  maxItems?: number;
  fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'image';
    placeholder?: string;
  }>;
}) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(items.length > 0 ? 0 : null);

  const addItem = () => {
    if (items.length >= maxItems) return;
    const newItem: Record<string, unknown> = {};
    fields.forEach(f => { newItem[f.key] = ''; });
    onChange([...items, newItem]);
    setExpandedIndex(items.length);
  };

  const updateItem = (index: number, key: string, value: unknown) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [key]: value };
    onChange(updated);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
    setExpandedIndex(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{itemType}s ({items.length}/{maxItems})</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={addItem}
          disabled={items.length >= maxItems}
          className="h-7"
        >
          <Plus className="h-3 w-3 mr-1" />
          Add {itemType}
        </Button>
      </div>

      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="border rounded-lg overflow-hidden bg-muted/30"
          >
            <div
              className="flex items-center gap-2 p-3 cursor-pointer hover:bg-muted/50"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              {!!item.image && (
                <img
                  src={item.image as string}
                  alt=""
                  className="w-10 h-10 object-cover rounded"
                />
              )}
              <span className="flex-1 text-sm font-medium truncate">
                {(item.title as string) || (item.headline as string) || `${itemType} ${index + 1}`}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={(e) => { e.stopPropagation(); removeItem(index); }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {expandedIndex === index && (
              <div className="p-3 pt-0 space-y-3 border-t">
                {fields.map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    {field.type === 'image' ? (
                      <ImageUploadField
                        label={field.label}
                        value={item[field.key] as string}
                        onChange={(url) => updateItem(index, field.key, url)}
                        onPickMedia={() => onOpenMediaPicker((url) => updateItem(index, field.key, url))}
                        aspectRatio="video"
                      />
                    ) : field.type === 'textarea' ? (
                      <>
                        <Label className="text-xs">{field.label}</Label>
                        <Textarea
                          value={(item[field.key] as string) || ''}
                          onChange={(e) => updateItem(index, field.key, e.target.value)}
                          placeholder={field.placeholder}
                          rows={2}
                          className="text-sm"
                        />
                      </>
                    ) : (
                      <>
                        <Label className="text-xs">{field.label}</Label>
                        <Input
                          value={(item[field.key] as string) || ''}
                          onChange={(e) => updateItem(index, field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="text-sm h-9"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {items.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">No {itemType}s added yet</p>
            <Button variant="link" size="sm" onClick={addItem}>
              Add your first {itemType}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SectionEditor({ section, onUpdate, onClose, onOpenMediaPicker, storeId, plan, businessType }: SectionEditorProps) {
  const [title, setTitle] = useState(section.title);
  const [settings, setSettings] = useState<Record<string, unknown>>(section.settings);
  const [activeTab, setActiveTab] = useState('content');

  useEffect(() => {
    setTitle(section.title);
    setSettings(section.settings);
  }, [section]);

  const updateSetting = (key: string, value: unknown) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onUpdate({ title, settings: newSettings });
  };

  const updateSettings = (updates: Record<string, unknown>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    onUpdate({ title, settings: newSettings });
  };

  const handlePickImage = (settingKey: string) => {
    onOpenMediaPicker((url) => updateSetting(settingKey, url));
  };

  // Content tab based on section type
  const renderContentTab = () => {
    switch (section.type) {
      case 'hero':
      case 'hero-split':
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Background Image"
              value={settings.imageUrl as string}
              onChange={(url) => updateSetting('imageUrl', url)}
              onPickMedia={() => handlePickImage('imageUrl')}
              aspectRatio="video"
              description="Recommended: 1920x1080px or larger"
            />

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Headline</Label>
                <Input
                  value={(settings.headline as string) || ''}
                  onChange={(e) => updateSetting('headline', e.target.value)}
                  placeholder="New Season Arrivals"
                  className="font-semibold"
                />
              </div>

              <div className="space-y-2">
                <Label>Subheadline</Label>
                <Textarea
                  value={(settings.subheadline as string) || ''}
                  onChange={(e) => updateSetting('subheadline', e.target.value)}
                  placeholder="Discover the latest trends in fashion"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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
              </div>
            </div>
          </div>
        );

      case 'hero-video':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Video File</Label>
              <p className="text-xs text-muted-foreground mb-2">Upload an MP4 video or select from media library</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handlePickImage('videoUrl')}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Video
                </Button>
              </div>
              {!!settings.videoUrl && (
                <div className="mt-2 p-3 bg-muted rounded-lg flex items-center justify-between">
                  <span className="text-sm truncate flex-1">{(settings.videoUrl as string).split('/').pop()}</span>
                  <Button variant="ghost" size="sm" onClick={() => updateSetting('videoUrl', '')}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <ImageUploadField
              label="Poster Image (Fallback)"
              value={settings.posterUrl as string}
              onChange={(url) => updateSetting('posterUrl', url)}
              onPickMedia={() => handlePickImage('posterUrl')}
              aspectRatio="video"
              description="Shown before video loads"
            />

            <Separator />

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
                <Label>Subtitle</Label>
                <Textarea
                  value={(settings.subtitle as string) || ''}
                  onChange={(e) => updateSetting('subtitle', e.target.value)}
                  placeholder="Explore our collection"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input
                    value={(settings.ctaText as string) || ''}
                    onChange={(e) => updateSetting('ctaText', e.target.value)}
                    placeholder="Explore Now"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Link</Label>
                  <Input
                    value={(settings.ctaLink as string) || ''}
                    onChange={(e) => updateSetting('ctaLink', e.target.value)}
                    placeholder="/products"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'banner-full':
      case 'banner-split':
        const bannerSlides = (settings.slides as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <ItemsEditor
              items={bannerSlides}
              onChange={(items) => updateSetting('slides', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Banner"
              maxItems={5}
              fields={[
                { key: 'image', label: 'Banner Image', type: 'image' },
                { key: 'title', label: 'Title', type: 'text', placeholder: 'Banner Title' },
                { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Banner description...' },
                { key: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Shop Now' },
                { key: 'buttonLink', label: 'Button Link', type: 'text', placeholder: '/products' },
              ]}
            />

            {bannerSlides.length === 0 && (
              <>
                <Separator />
                <p className="text-sm text-muted-foreground text-center">
                  Or use a single banner:
                </p>
                <ImageUploadField
                  label="Single Banner Image"
                  value={settings.imageUrl as string}
                  onChange={(url) => updateSetting('imageUrl', url)}
                  onPickMedia={() => handlePickImage('imageUrl')}
                  aspectRatio={section.type === 'banner-full' ? 'banner' : 'video'}
                />
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={(settings.title as string) || ''}
                    onChange={(e) => updateSetting('title', e.target.value)}
                    placeholder="Seasonal Sale"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Subtitle</Label>
                  <Textarea
                    value={(settings.subtitle as string) || ''}
                    onChange={(e) => updateSetting('subtitle', e.target.value)}
                    placeholder="Up to 50% off selected items"
                    rows={2}
                  />
                </div>
              </>
            )}
          </div>
        );

      case 'testimonials':
        const testimonials = (settings.testimonials as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.sectionTitle as string) || ''}
                onChange={(e) => updateSetting('sectionTitle', e.target.value)}
                placeholder="What Our Customers Say"
              />
            </div>

            <Separator />

            <ItemsEditor
              items={testimonials}
              onChange={(items) => updateSetting('testimonials', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Testimonial"
              maxItems={8}
              fields={[
                { key: 'image', label: 'Customer Photo', type: 'image' },
                { key: 'name', label: 'Customer Name', type: 'text', placeholder: 'Jane Doe' },
                { key: 'role', label: 'Role/Location', type: 'text', placeholder: 'Verified Buyer' },
                { key: 'quote', label: 'Testimonial', type: 'textarea', placeholder: 'This product changed my life...' },
              ]}
            />
          </div>
        );

      case 'instagram-feed':
        const instagramImages = (settings.images as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Instagram Username</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">@</span>
                <Input
                  value={(settings.username as string) || ''}
                  onChange={(e) => updateSetting('username', e.target.value)}
                  placeholder="yourstore"
                  className="flex-1"
                />
              </div>
            </div>

            <Separator />

            <ItemsEditor
              items={instagramImages}
              onChange={(items) => updateSetting('images', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Post"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Post Image', type: 'image' },
                { key: 'link', label: 'Post Link (optional)', type: 'text', placeholder: 'https://instagram.com/p/...' },
              ]}
            />
          </div>
        );

      case 'image-gallery':
        const galleryImages = (settings.images as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Gallery Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Room Inspiration"
              />
            </div>

            <Separator />

            <ItemsEditor
              items={galleryImages}
              onChange={(items) => updateSetting('images', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Image"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Image', type: 'image' },
                { key: 'caption', label: 'Caption (optional)', type: 'text', placeholder: 'Image caption...' },
              ]}
            />
          </div>
        );

      case 'brand-logos':
        const logos = (settings.logos as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Our Partners"
              />
            </div>

            <Separator />

            <ItemsEditor
              items={logos}
              onChange={(items) => updateSetting('logos', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Brand"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Logo', type: 'image' },
                { key: 'name', label: 'Brand Name', type: 'text', placeholder: 'Brand Name' },
                { key: 'link', label: 'Link (optional)', type: 'text', placeholder: 'https://...' },
              ]}
            />
          </div>
        );

      case 'before-after':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="See the Difference"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={(settings.description as string) || ''}
                onChange={(e) => updateSetting('description', e.target.value)}
                placeholder="Real results from real customers"
                rows={2}
              />
            </div>

            <Separator />

            <ImageUploadField
              label="Before Image"
              value={settings.beforeImage as string}
              onChange={(url) => updateSetting('beforeImage', url)}
              onPickMedia={() => handlePickImage('beforeImage')}
              aspectRatio="video"
            />

            <ImageUploadField
              label="After Image"
              value={settings.afterImage as string}
              onChange={(url) => updateSetting('afterImage', url)}
              onPickMedia={() => handlePickImage('afterImage')}
              aspectRatio="video"
            />
          </div>
        );

      case 'featured-collection':
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Collection Image"
              value={settings.image as string}
              onChange={(url) => updateSetting('image', url)}
              onPickMedia={() => handlePickImage('image')}
              aspectRatio="video"
            />

            <Separator />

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
                placeholder="Explore our latest arrivals..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Button Text</Label>
                <Input
                  value={(settings.buttonText as string) || ''}
                  onChange={(e) => updateSetting('buttonText', e.target.value)}
                  placeholder="Shop Collection"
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
            </div>
          </div>
        );

      case 'newsletter':
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Background Image (optional)"
              value={settings.backgroundImage as string}
              onChange={(url) => updateSetting('backgroundImage', url)}
              onPickMedia={() => handlePickImage('backgroundImage')}
              aspectRatio="banner"
            />

            <Separator />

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
                placeholder="Subscribe to get exclusive offers and updates"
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
          </div>
        );

      case 'countdown':
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Background Image (optional)"
              value={settings.backgroundImage as string}
              onChange={(url) => updateSetting('backgroundImage', url)}
              onPickMedia={() => handlePickImage('backgroundImage')}
              aspectRatio="banner"
            />

            <Separator />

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
              <Textarea
                value={(settings.subtitle as string) || ''}
                onChange={(e) => updateSetting('subtitle', e.target.value)}
                placeholder="Don't miss out on incredible deals"
                rows={2}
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

      case 'marquee-banner':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Scrolling Text</Label>
              <Textarea
                value={(settings.text as string) || ''}
                onChange={(e) => updateSetting('text', e.target.value)}
                placeholder="FREE SHIPPING ON ORDERS OVER $100 • NEW ARRIVALS WEEKLY •"
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Use • or | to separate items. The text will scroll continuously.
              </p>
            </div>
          </div>
        );

      case 'text-block':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Heading</Label>
              <Input
                value={(settings.heading as string) || ''}
                onChange={(e) => updateSetting('heading', e.target.value)}
                placeholder="About Our Brand"
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                value={(settings.content as string) || ''}
                onChange={(e) => updateSetting('content', e.target.value)}
                placeholder="Tell your brand story here..."
                rows={6}
              />
            </div>
          </div>
        );

      case 'trust-badges':
        const badges = (settings.badges as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title (optional)</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Why Shop With Us"
              />
            </div>

            <Separator />

            <ItemsEditor
              items={badges}
              onChange={(items) => updateSetting('badges', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Badge"
              maxItems={6}
              fields={[
                { key: 'image', label: 'Icon/Image', type: 'image' },
                { key: 'title', label: 'Title', type: 'text', placeholder: 'Free Shipping' },
                { key: 'description', label: 'Description', type: 'text', placeholder: 'On orders over $50' },
              ]}
            />
          </div>
        );

      // Product/Category sections - with advanced selection
      case 'product-grid':
      case 'product-carousel':
      case 'featured-products':
      case 'trending-products':
      case 'new-arrivals':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.sectionTitle as string) || ''}
                onChange={(e) => updateSetting('sectionTitle', e.target.value)}
                placeholder="Featured Products"
              />
            </div>
            <div className="space-y-2">
              <Label>Section Subtitle (optional)</Label>
              <Textarea
                value={(settings.sectionSubtitle as string) || ''}
                onChange={(e) => updateSetting('sectionSubtitle', e.target.value)}
                placeholder="Hand-picked just for you"
                rows={2}
              />
            </div>

            <Separator />

            {/* Product Source Selection */}
            <div className="space-y-3">
              <Label>Product Source</Label>
              <Select
                value={(settings.productSource as string) || 'auto'}
                onValueChange={(value) => updateSetting('productSource', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Automatic (Latest/Featured)</SelectItem>
                  <SelectItem value="manual">Manual Selection</SelectItem>
                  <SelectItem value="category">From Category</SelectItem>
                  <SelectItem value="featured">Featured Only</SelectItem>
                  <SelectItem value="sale">On Sale</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {settings.productSource === 'manual' && storeId && (
              <ProductPicker
                storeId={storeId}
                selectedIds={(settings.selectedProductIds as string[]) || []}
                onChange={(ids) => updateSetting('selectedProductIds', ids)}
                label="Select Specific Products"
              />
            )}

            {settings.productSource === 'category' && storeId && (
              <CategoryPicker
                storeId={storeId}
                selectedIds={(settings.filterCategoryIds as string[]) || []}
                onChange={(ids) => updateSetting('filterCategoryIds', ids)}
                label="Filter by Categories"
              />
            )}

            <SimpleLinkField
              value={(settings.viewAllLink as string) || '/products'}
              onChange={(url) => updateSetting('viewAllLink', url)}
              label="View All Link"
              placeholder="/products"
            />
          </div>
        );

      case 'category-grid':
      case 'category-carousel':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.sectionTitle as string) || ''}
                onChange={(e) => updateSetting('sectionTitle', e.target.value)}
                placeholder="Shop by Category"
              />
            </div>

            <Separator />

            {/* Category Selection */}
            <div className="space-y-3">
              <Label>Category Display</Label>
              <Select
                value={(settings.categorySource as string) || 'auto'}
                onValueChange={(value) => updateSetting('categorySource', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">All Categories</SelectItem>
                  <SelectItem value="root">Root Categories Only</SelectItem>
                  <SelectItem value="manual">Manual Selection</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {settings.categorySource === 'manual' && storeId && (
              <CategoryPicker
                storeId={storeId}
                selectedIds={(settings.selectedCategoryIds as string[]) || []}
                onChange={(ids) => updateSetting('selectedCategoryIds', ids)}
                label="Select Categories to Show"
              />
            )}
          </div>
        );

      // Hero Slider
      case 'hero-slider':
        const heroSlides = (settings.slides as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <ItemsEditor
              items={heroSlides}
              onChange={(items) => updateSetting('slides', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Slide"
              maxItems={8}
              fields={[
                { key: 'image', label: 'Background Image', type: 'image' },
                { key: 'headline', label: 'Headline', type: 'text', placeholder: 'Welcome to our store' },
                { key: 'subheadline', label: 'Subheadline', type: 'textarea', placeholder: 'Discover amazing products...' },
                { key: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Shop Now' },
                { key: 'buttonLink', label: 'Button Link', type: 'text', placeholder: '/products' },
              ]}
            />
          </div>
        );

      // Promo Cards
      case 'promo-cards':
        const promoCards = (settings.cards as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title (optional)</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Special Offers"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={promoCards}
              onChange={(items) => updateSetting('cards', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Card"
              maxItems={6}
              fields={[
                { key: 'image', label: 'Card Image', type: 'image' },
                { key: 'title', label: 'Title', type: 'text', placeholder: '50% Off' },
                { key: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Limited time only' },
                { key: 'link', label: 'Link', type: 'text', placeholder: '/products' },
              ]}
            />
          </div>
        );

      // Collection Tabs
      case 'collection-tabs':
        const tabs = (settings.tabs as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Browse Collections"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={tabs}
              onChange={(items) => updateSetting('tabs', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Tab"
              maxItems={6}
              fields={[
                { key: 'label', label: 'Tab Label', type: 'text', placeholder: 'New Arrivals' },
                { key: 'collection', label: 'Collection Slug', type: 'text', placeholder: 'new-arrivals' },
              ]}
            />
          </div>
        );

      // FAQ Accordion
      case 'faq-accordion':
        const faqs = (settings.faqs as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Frequently Asked Questions"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={faqs}
              onChange={(items) => updateSetting('faqs', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Question"
              maxItems={20}
              fields={[
                { key: 'question', label: 'Question', type: 'text', placeholder: 'How do I track my order?' },
                { key: 'answer', label: 'Answer', type: 'textarea', placeholder: 'You can track your order by...' },
              ]}
            />
          </div>
        );

      // Team Members
      case 'team-members':
        const members = (settings.members as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Meet Our Team"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={members}
              onChange={(items) => updateSetting('members', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Member"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Photo', type: 'image' },
                { key: 'name', label: 'Name', type: 'text', placeholder: 'John Smith' },
                { key: 'role', label: 'Role', type: 'text', placeholder: 'CEO & Founder' },
                { key: 'bio', label: 'Bio', type: 'textarea', placeholder: 'Short bio...' },
              ]}
            />
          </div>
        );

      // Stats Counter
      case 'stats-counter':
        const stats = (settings.stats as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Background Image (optional)"
              value={settings.backgroundImage as string}
              onChange={(url) => updateSetting('backgroundImage', url)}
              onPickMedia={() => handlePickImage('backgroundImage')}
              aspectRatio="banner"
            />
            <Separator />
            <ItemsEditor
              items={stats}
              onChange={(items) => updateSetting('stats', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Stat"
              maxItems={6}
              fields={[
                { key: 'value', label: 'Value', type: 'text', placeholder: '10,000+' },
                { key: 'label', label: 'Label', type: 'text', placeholder: 'Happy Customers' },
                { key: 'prefix', label: 'Prefix (optional)', type: 'text', placeholder: '$' },
                { key: 'suffix', label: 'Suffix (optional)', type: 'text', placeholder: '+' },
              ]}
            />
          </div>
        );

      // Features Grid
      case 'features-grid':
      case 'icon-boxes':
        const features = (settings.features as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Why Choose Us"
              />
            </div>
            <div className="space-y-2">
              <Label>Section Subtitle</Label>
              <Textarea
                value={(settings.subtitle as string) || ''}
                onChange={(e) => updateSetting('subtitle', e.target.value)}
                placeholder="We provide the best service..."
                rows={2}
              />
            </div>
            <Separator />
            <ItemsEditor
              items={features}
              onChange={(items) => updateSetting('features', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Feature"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Icon/Image', type: 'image' },
                { key: 'title', label: 'Title', type: 'text', placeholder: 'Fast Delivery' },
                { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Get your order in 2-3 days...' },
              ]}
            />
          </div>
        );

      // CTA Banner
      case 'cta-banner':
        return (
          <div className="space-y-6">
            <ImageUploadField
              label="Background Image"
              value={settings.backgroundImage as string}
              onChange={(url) => updateSetting('backgroundImage', url)}
              onPickMedia={() => handlePickImage('backgroundImage')}
              aspectRatio="banner"
            />
            <Separator />
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input
                value={(settings.headline as string) || ''}
                onChange={(e) => updateSetting('headline', e.target.value)}
                placeholder="Ready to Get Started?"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={(settings.description as string) || ''}
                onChange={(e) => updateSetting('description', e.target.value)}
                placeholder="Join thousands of happy customers..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Primary Button Text</Label>
                <Input
                  value={(settings.primaryButtonText as string) || ''}
                  onChange={(e) => updateSetting('primaryButtonText', e.target.value)}
                  placeholder="Shop Now"
                />
              </div>
              <div className="space-y-2">
                <Label>Primary Button Link</Label>
                <Input
                  value={(settings.primaryButtonLink as string) || ''}
                  onChange={(e) => updateSetting('primaryButtonLink', e.target.value)}
                  placeholder="/products"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Secondary Button Text</Label>
                <Input
                  value={(settings.secondaryButtonText as string) || ''}
                  onChange={(e) => updateSetting('secondaryButtonText', e.target.value)}
                  placeholder="Learn More"
                />
              </div>
              <div className="space-y-2">
                <Label>Secondary Button Link</Label>
                <Input
                  value={(settings.secondaryButtonLink as string) || ''}
                  onChange={(e) => updateSetting('secondaryButtonLink', e.target.value)}
                  placeholder="/about"
                />
              </div>
            </div>
          </div>
        );

      // Contact Form
      case 'contact-form':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Get in Touch"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={(settings.description as string) || ''}
                onChange={(e) => updateSetting('description', e.target.value)}
                placeholder="We'd love to hear from you..."
                rows={2}
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                value={(settings.email as string) || ''}
                onChange={(e) => updateSetting('email', e.target.value)}
                placeholder="contact@yourstore.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={(settings.phone as string) || ''}
                onChange={(e) => updateSetting('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={(settings.address as string) || ''}
                onChange={(e) => updateSetting('address', e.target.value)}
                placeholder="123 Main St, City, Country"
                rows={2}
              />
            </div>
          </div>
        );

      // Map Location
      case 'map-location':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Visit Our Store"
              />
            </div>
            <div className="space-y-2">
              <Label>Map Embed URL</Label>
              <Textarea
                value={(settings.mapUrl as string) || ''}
                onChange={(e) => updateSetting('mapUrl', e.target.value)}
                placeholder="https://www.google.com/maps/embed?..."
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Paste the Google Maps embed URL from the iframe src attribute
              </p>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={(settings.address as string) || ''}
                onChange={(e) => updateSetting('address', e.target.value)}
                placeholder="123 Main St, City, Country"
                rows={2}
              />
            </div>
          </div>
        );

      // Reviews Grid
      case 'reviews-grid':
        const reviews = (settings.reviews as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Customer Reviews"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={reviews}
              onChange={(items) => updateSetting('reviews', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Review"
              maxItems={12}
              fields={[
                { key: 'image', label: 'Customer Photo', type: 'image' },
                { key: 'name', label: 'Customer Name', type: 'text', placeholder: 'John D.' },
                { key: 'rating', label: 'Rating (1-5)', type: 'text', placeholder: '5' },
                { key: 'text', label: 'Review Text', type: 'textarea', placeholder: 'Great product!' },
                { key: 'date', label: 'Date', type: 'text', placeholder: '2 weeks ago' },
              ]}
            />
          </div>
        );

      // Timeline
      case 'timeline':
        const timelineItems = (settings.items as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Our Journey"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={timelineItems}
              onChange={(items) => updateSetting('items', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Event"
              maxItems={10}
              fields={[
                { key: 'year', label: 'Year/Date', type: 'text', placeholder: '2024' },
                { key: 'title', label: 'Title', type: 'text', placeholder: 'Company Founded' },
                { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Started with a vision...' },
                { key: 'image', label: 'Image (optional)', type: 'image' },
              ]}
            />
          </div>
        );

      // Video Showcase
      case 'video-showcase':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Watch Our Story"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={(settings.description as string) || ''}
                onChange={(e) => updateSetting('description', e.target.value)}
                placeholder="Learn more about us..."
                rows={2}
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Video File</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handlePickImage('videoUrl')}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Video
                </Button>
              </div>
              {!!settings.videoUrl && (
                <div className="mt-2 p-3 bg-muted rounded-lg flex items-center justify-between">
                  <span className="text-sm truncate flex-1">{(settings.videoUrl as string).split('/').pop()}</span>
                  <Button variant="ghost" size="sm" onClick={() => updateSetting('videoUrl', '')}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <ImageUploadField
              label="Video Poster Image"
              value={settings.posterUrl as string}
              onChange={(url) => updateSetting('posterUrl', url)}
              onPickMedia={() => handlePickImage('posterUrl')}
              aspectRatio="video"
            />
          </div>
        );

      // Rich Content
      case 'rich-content':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Heading</Label>
              <Input
                value={(settings.heading as string) || ''}
                onChange={(e) => updateSetting('heading', e.target.value)}
                placeholder="About Our Brand"
              />
            </div>
            <ImageUploadField
              label="Featured Image"
              value={settings.image as string}
              onChange={(url) => updateSetting('image', url)}
              onPickMedia={() => handlePickImage('image')}
              aspectRatio="video"
            />
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                value={(settings.content as string) || ''}
                onChange={(e) => updateSetting('content', e.target.value)}
                placeholder="Tell your brand story here..."
                rows={8}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Button Text (optional)</Label>
                <Input
                  value={(settings.buttonText as string) || ''}
                  onChange={(e) => updateSetting('buttonText', e.target.value)}
                  placeholder="Learn More"
                />
              </div>
              <div className="space-y-2">
                <Label>Button Link</Label>
                <Input
                  value={(settings.buttonLink as string) || ''}
                  onChange={(e) => updateSetting('buttonLink', e.target.value)}
                  placeholder="/about"
                />
              </div>
            </div>
          </div>
        );

      // Blog Posts
      case 'blog-posts':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Latest from Our Blog"
              />
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Blog posts are automatically pulled from your CMS. Use the Layout tab to control how many posts are displayed.
              </p>
            </div>
          </div>
        );

      // Pricing Table
      case 'pricing-table':
        const plans = (settings.plans as Array<Record<string, unknown>>) || [];
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Choose Your Plan"
              />
            </div>
            <Separator />
            <ItemsEditor
              items={plans}
              onChange={(items) => updateSetting('plans', items)}
              onOpenMediaPicker={onOpenMediaPicker}
              itemType="Plan"
              maxItems={4}
              fields={[
                { key: 'name', label: 'Plan Name', type: 'text', placeholder: 'Pro' },
                { key: 'price', label: 'Price', type: 'text', placeholder: '$29/mo' },
                { key: 'description', label: 'Description', type: 'text', placeholder: 'Best for growing businesses' },
                { key: 'features', label: 'Features (one per line)', type: 'textarea', placeholder: 'Feature 1\nFeature 2\nFeature 3' },
                { key: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Get Started' },
                { key: 'buttonLink', label: 'Button Link', type: 'text', placeholder: '/signup' },
              ]}
            />
          </div>
        );

      // Comparison Table
      case 'comparison-table':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={(settings.title as string) || ''}
                onChange={(e) => updateSetting('title', e.target.value)}
                placeholder="Compare Products"
              />
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Select products to compare from your catalog. Use the Layout tab to control display options.
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="py-8 text-center text-muted-foreground">
            <Type className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Content editing not available for this section type.</p>
          </div>
        );
    }
  };

  // Layout/Display settings
  const renderLayoutTab = () => {
    const layoutSettings = [];

    // Common settings for product sections
    if (['product-grid', 'product-carousel', 'featured-products', 'trending-products', 'new-arrivals'].includes(section.type)) {
      layoutSettings.push(
        <div key="limit" className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Products to Show</Label>
            <Badge variant="secondary">{(settings.limit as number) || 8}</Badge>
          </div>
          <Slider
            value={[(settings.limit as number) || 8]}
            min={2}
            max={24}
            step={1}
            onValueChange={([v]) => updateSetting('limit', v)}
          />
        </div>
      );
    }

    if (['product-grid', 'reviews-grid', 'features-grid', 'icon-boxes', 'team-members'].includes(section.type)) {
      layoutSettings.push(
        <div key="columns" className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Grid Columns</Label>
            <Badge variant="secondary">{(settings.columns as number) || 4}</Badge>
          </div>
          <Slider
            value={[(settings.columns as number) || 4]}
            min={2}
            max={6}
            step={1}
            onValueChange={([v]) => updateSetting('columns', v)}
          />
        </div>
      );
    }

    // Category sections
    if (['category-grid', 'category-carousel'].includes(section.type)) {
      layoutSettings.push(
        <div key="cat-limit" className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Categories to Show</Label>
            <Badge variant="secondary">{(settings.limit as number) || 4}</Badge>
          </div>
          <Slider
            value={[(settings.limit as number) || 4]}
            min={2}
            max={8}
            step={1}
            onValueChange={([v]) => updateSetting('limit', v)}
          />
        </div>
      );

      if (section.type === 'category-grid') {
        layoutSettings.push(
          <div key="cat-columns" className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Grid Columns</Label>
              <Badge variant="secondary">{(settings.columns as number) || 4}</Badge>
            </div>
            <Slider
              value={[(settings.columns as number) || 4]}
              min={2}
              max={6}
              step={1}
              onValueChange={([v]) => updateSetting('columns', v)}
            />
          </div>
        );
      }
    }

    // Hero overlay
    if (['hero', 'hero-split', 'hero-video', 'hero-slider'].includes(section.type)) {
      layoutSettings.push(
        <div key="overlay" className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Overlay Darkness</Label>
            <Badge variant="secondary">{(settings.overlayOpacity as number) || 30}%</Badge>
          </div>
          <Slider
            value={[(settings.overlayOpacity as number) || 30]}
            min={0}
            max={80}
            step={5}
            onValueChange={([v]) => updateSetting('overlayOpacity', v)}
          />
        </div>
      );

      layoutSettings.push(
        <div key="text-align" className="space-y-2">
          <Label>Text Alignment</Label>
          <div className="grid grid-cols-3 gap-2">
            {['left', 'center', 'right'].map((align) => (
              <Button
                key={align}
                variant={(settings.textAlign as string) === align ? 'default' : 'outline'}
                size="sm"
                className="capitalize"
                onClick={() => updateSetting('textAlign', align)}
              >
                {align}
              </Button>
            ))}
          </div>
        </div>
      );
    }

    // Marquee speed
    if (section.type === 'marquee-banner') {
      layoutSettings.push(
        <div key="speed" className="space-y-2">
          <Label>Scroll Speed</Label>
          <div className="grid grid-cols-3 gap-2">
            {['slow', 'normal', 'fast'].map((speed) => (
              <Button
                key={speed}
                variant={(settings.speed as string) === speed ? 'default' : 'outline'}
                size="sm"
                className="capitalize"
                onClick={() => updateSetting('speed', speed)}
              >
                {speed}
              </Button>
            ))}
          </div>
        </div>
      );
    }

    // Featured collection alignment
    if (section.type === 'featured-collection') {
      layoutSettings.push(
        <div key="fc-align" className="space-y-2">
          <Label>Image Position</Label>
          <div className="grid grid-cols-2 gap-2">
            {['left', 'right'].map((align) => (
              <Button
                key={align}
                variant={(settings.alignment as string) === align ? 'default' : 'outline'}
                size="sm"
                className="capitalize"
                onClick={() => updateSetting('alignment', align)}
              >
                Image {align}
              </Button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {layoutSettings.length > 0 ? (
          layoutSettings
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            <Layout className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No layout options for this section type.</p>
          </div>
        )}
      </div>
    );
  };

  // Advanced settings
  const renderAdvancedTab = () => {
    return (
      <div className="space-y-6">
        {/* Show/Hide toggles */}
        {['product-grid', 'product-carousel', 'featured-products'].includes(section.type) && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show "View All" Link</Label>
                <p className="text-xs text-muted-foreground">Display link to all products</p>
              </div>
              <Switch
                checked={(settings.showViewAll as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showViewAll', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Quick Add Button</Label>
                <p className="text-xs text-muted-foreground">Add to cart without opening product</p>
              </div>
              <Switch
                checked={(settings.showQuickAdd as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showQuickAdd', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Prices</Label>
                <p className="text-xs text-muted-foreground">Display product prices</p>
              </div>
              <Switch
                checked={(settings.showPrices as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('showPrices', v)}
              />
            </div>
          </>
        )}

        {['category-grid', 'category-carousel'].includes(section.type) && (
          <div className="flex items-center justify-between">
            <div>
              <Label>Show Product Count</Label>
              <p className="text-xs text-muted-foreground">Display number of products in category</p>
            </div>
            <Switch
              checked={(settings.showCount as boolean) ?? true}
              onCheckedChange={(v) => updateSetting('showCount', v)}
            />
          </div>
        )}

        {section.type === 'testimonials' && (
          <div className="flex items-center justify-between">
            <div>
              <Label>Show Star Ratings</Label>
              <p className="text-xs text-muted-foreground">Display rating stars on testimonials</p>
            </div>
            <Switch
              checked={(settings.showRatings as boolean) ?? true}
              onCheckedChange={(v) => updateSetting('showRatings', v)}
            />
          </div>
        )}

        {section.type === 'hero-video' && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <Label>Autoplay Video</Label>
                <p className="text-xs text-muted-foreground">Start playing automatically</p>
              </div>
              <Switch
                checked={(settings.autoplay as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('autoplay', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Loop Video</Label>
                <p className="text-xs text-muted-foreground">Restart when finished</p>
              </div>
              <Switch
                checked={(settings.loop as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('loop', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Mute by Default</Label>
                <p className="text-xs text-muted-foreground">Start muted (required for autoplay)</p>
              </div>
              <Switch
                checked={(settings.muted as boolean) ?? true}
                onCheckedChange={(v) => updateSetting('muted', v)}
              />
            </div>
          </>
        )}

        {/* Spacing controls */}
        <Separator />

        <div className="space-y-3">
          <Label>Section Padding</Label>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground">Top</span>
              <Slider
                value={[(settings.paddingTop as number) || 60]}
                min={0}
                max={120}
                step={10}
                onValueChange={([v]) => updateSetting('paddingTop', v)}
              />
            </div>
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground">Bottom</span>
              <Slider
                value={[(settings.paddingBottom as number) || 60]}
                min={0}
                max={120}
                step={10}
                onValueChange={([v]) => updateSetting('paddingBottom', v)}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label>Full Width</Label>
            <p className="text-xs text-muted-foreground">Remove container constraints</p>
          </div>
          <Switch
            checked={(settings.fullWidth as boolean) ?? false}
            onCheckedChange={(v) => updateSetting('fullWidth', v)}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex-1 min-w-0">
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              onUpdate({ title: e.target.value, settings });
            }}
            className="font-semibold text-base border-0 bg-transparent px-0 focus-visible:ring-0 h-auto py-1"
            placeholder="Section name"
          />
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">
              {sectionRegistry[section.type]?.name}
            </Badge>
            {!section.enabled && (
              <Badge variant="secondary" className="text-xs">Hidden</Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* AI Generator Button */}
          <AIContentGenerator
            sectionType={section.type}
            currentSettings={settings}
            onGenerate={(newSettings) => updateSettings(newSettings)}
            storeId={storeId}
            plan={plan}
            businessType={businessType}
          />
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-4 mt-3 grid grid-cols-3 h-9">
          <TabsTrigger value="content" className="text-xs gap-1.5">
            <Type className="h-3.5 w-3.5" />
            Content
          </TabsTrigger>
          <TabsTrigger value="layout" className="text-xs gap-1.5">
            <Layout className="h-3.5 w-3.5" />
            Layout
          </TabsTrigger>
          <TabsTrigger value="advanced" className="text-xs gap-1.5">
            <Settings className="h-3.5 w-3.5" />
            Advanced
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="content" className="mt-0 p-4">
            {renderContentTab()}
          </TabsContent>

          <TabsContent value="layout" className="mt-0 p-4">
            {renderLayoutTab()}
          </TabsContent>

          <TabsContent value="advanced" className="mt-0 p-4">
            {renderAdvancedTab()}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
