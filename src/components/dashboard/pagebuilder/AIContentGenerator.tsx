// AI Content Generator for PageBuilder Sections
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Sparkles, Wand2, Loader2, RefreshCw, Check, Lock, AlertTriangle, 
  Image, Type, Zap, CheckCircle2 
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SectionType } from '@/lib/pageBuilderConfig';
import { useAIUsage } from '@/hooks/useAIUsage';
import { PlanId, PLANS } from '@/lib/planConfig';
import { cn } from '@/lib/utils';

interface AIContentGeneratorProps {
  sectionType: SectionType;
  currentSettings: Record<string, unknown>;
  onGenerate: (newSettings: Record<string, unknown>) => void;
  storeId?: string;
  businessType?: string;
  plan?: PlanId;
}

const TONE_OPTIONS = [
  { value: 'minimal', label: 'Clean & Minimal', icon: '✨' },
  { value: 'luxury', label: 'Luxury & Premium', icon: '💎' },
  { value: 'playful', label: 'Fun & Playful', icon: '🎉' },
  { value: 'bold', label: 'Bold & Striking', icon: '⚡' },
  { value: 'warm', label: 'Warm & Inviting', icon: '🌅' },
];

const IMAGE_TYPES = [
  { value: 'hero', label: 'Hero Banner', desc: 'Full-width hero image' },
  { value: 'product', label: 'Product Shot', desc: 'Clean product photo' },
  { value: 'lifestyle', label: 'Lifestyle', desc: 'Product in context' },
  { value: 'banner', label: 'Promo Banner', desc: 'Promotional graphics' },
];

const ASPECT_RATIOS = [
  { value: '16:9', label: 'Wide (16:9)' },
  { value: '4:3', label: 'Standard (4:3)' },
  { value: '1:1', label: 'Square (1:1)' },
  { value: '3:4', label: 'Portrait (3:4)' },
];

// Map section types to what the edge function expects
const SECTION_TYPE_MAP: Record<string, string> = {
  hero: 'hero-banner',
  'hero-split': 'hero-banner',
  'hero-video': 'hero-banner',
  'product-grid': 'featured-products',
  'product-carousel': 'featured-products',
  'featured-products': 'featured-products',
  testimonials: 'testimonials',
  newsletter: 'newsletter',
  'category-grid': 'category-grid',
  'category-carousel': 'category-grid',
  'trust-badges': 'trust-badges',
  'banner-full': 'promo-banner',
  'banner-split': 'promo-banner',
  countdown: 'countdown-deal',
};

// Sections that support image generation
const IMAGE_SUPPORTED_SECTIONS = ['hero', 'hero-split', 'banner-full', 'banner-split', 'category-grid'];

const SUPPORTED_SECTIONS = Object.keys(SECTION_TYPE_MAP);

export function AIContentGenerator({
  sectionType,
  currentSettings,
  onGenerate,
  storeId,
  businessType = 'fashion',
  plan = 'starter',
}: AIContentGeneratorProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'image'>('content');
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState('minimal');
  const [context, setContext] = useState('');
  const [generatedContent, setGeneratedContent] = useState<Record<string, unknown> | null>(null);
  
  // Image generation state
  const [imageType, setImageType] = useState('hero');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const { toast } = useToast();
  const { usage, refreshUsage } = useAIUsage(storeId, plan);

  const isSupported = SUPPORTED_SECTIONS.includes(sectionType);
  const supportsImage = IMAGE_SUPPORTED_SECTIONS.includes(sectionType);
  const mappedType = SECTION_TYPE_MAP[sectionType] || sectionType;
  
  // Check if AI is available for this plan
  const hasAIAccess = PLANS[plan]?.features.aiFeatures ?? false;
  const canUseAI = usage.canUseAI;

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setGeneratedContent(null);
      setGeneratedImage(null);
      setContext('');
      setImagePrompt('');
    }
  }, [open]);

  const generateContent = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-section-content', {
        body: {
          sectionType: mappedType,
          businessType,
          brandTone: tone,
          context: context ? { additionalInfo: context } : undefined,
          storeId, // Pass storeId for usage tracking
        },
      });

      if (error) throw error;

      if (data && !data.error) {
        const mappedContent = mapAIResponseToSettings(sectionType, data);
        setGeneratedContent(mappedContent);
        refreshUsage();
        toast({
          title: 'Content Generated',
          description: 'Review the generated content and apply it.',
        });
      } else if (data?.error) {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error('AI generation error:', err);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: err instanceof Error ? err.message : 'Could not generate content.',
      });
    }
    setLoading(false);
  };

  const generateImage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-section-image', {
        body: {
          businessType,
          imageType,
          aspectRatio,
          context: imagePrompt || undefined,
          storeId, // Pass storeId for usage tracking
        },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        refreshUsage();
        toast({
          title: 'Image Generated',
          description: 'Review and apply the image to your section.',
        });
      } else if (data?.error) {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error('Image generation error:', err);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: err instanceof Error ? err.message : 'Could not generate image.',
      });
    }
    setLoading(false);
  };

  const uploadAndApplyImage = async () => {
    if (!generatedImage || !storeId) {
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: 'No image or store ID available.',
      });
      return;
    }
    
    setUploadingImage(true);
    try {
      let blob: Blob;
      
      // Handle both base64 data URLs and regular URLs
      if (generatedImage.startsWith('data:')) {
        // Convert base64 to blob
        const base64Data = generatedImage.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        blob = new Blob([byteArray], { type: 'image/png' });
      } else {
        // Fetch the image from URL and convert to blob
        const response = await fetch(generatedImage);
        if (!response.ok) throw new Error('Failed to fetch image');
        blob = await response.blob();
      }

      // Upload to Supabase storage
      const fileName = `${storeId}/ai-generated-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from('store-media')
        .upload(fileName, blob, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('store-media')
        .getPublicUrl(fileName);

      // Apply to section settings - map to correct field based on section type
      const imageField = getImageFieldForSection(sectionType);
      console.log('Applying image to field:', imageField, 'URL:', publicUrl);
      
      if (imageField) {
        const updatedSettings = { ...currentSettings, [imageField]: publicUrl };
        onGenerate(updatedSettings);
        setOpen(false);
        setGeneratedImage(null);
        toast({
          title: 'Image Applied',
          description: `AI-generated image has been set as ${imageField}.`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Field Not Found',
          description: 'Could not determine image field for this section type.',
        });
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: err instanceof Error ? err.message : 'Could not upload the generated image.',
      });
    }
    setUploadingImage(false);
  };

  const getImageFieldForSection = (type: string): string | null => {
    switch (type) {
      case 'hero':
      case 'hero-split':
        return 'backgroundImage';
      case 'banner-full':
      case 'banner-split':
        return 'image';
      default:
        return 'image';
    }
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
        };
      case 'banner-full':
      case 'banner-split':
        return {
          title: response.headline || '',
          subtitle: response.subtext || response.subtitle || '',
          buttonText: response.ctaText || 'Shop Now',
        };
      default:
        return response;
    }
  };

  const getGeneratedFieldsList = (): string[] => {
    switch (sectionType) {
      case 'hero':
      case 'hero-split':
        return ['headline', 'subheadline', 'buttonText'];
      case 'hero-video':
        return ['title', 'subtitle', 'ctaText'];
      case 'testimonials':
        return ['sectionTitle', 'testimonials'];
      case 'newsletter':
        return ['headline', 'description', 'buttonText'];
      case 'trust-badges':
        return ['badges'];
      case 'countdown':
        return ['title', 'subtitle'];
      case 'banner-full':
      case 'banner-split':
        return ['title', 'subtitle', 'buttonText'];
      default:
        return [];
    }
  };

  const applyContent = () => {
    if (generatedContent) {
      onGenerate({ ...currentSettings, ...generatedContent });
      setOpen(false);
      setGeneratedContent(null);
      toast({
        title: 'Content Applied',
        description: 'AI-generated content has been applied to your section.',
      });
    }
  };

  // Show lock if plan doesn't have AI features
  if (!hasAIAccess) {
    return (
      <Button variant="outline" size="sm" disabled className="gap-1.5 opacity-60">
        <Lock className="h-3.5 w-3.5" />
        AI (Upgrade)
      </Button>
    );
  }

  if (!isSupported) return null;

  // Show locked state for non-AI plans
  if (!hasAIAccess) {
    return (
      <Button variant="outline" size="sm" className="gap-1.5 opacity-60" disabled>
        <Lock className="h-3.5 w-3.5" />
        AI (Grow+)
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={cn(
            "gap-1.5 transition-all",
            canUseAI && "hover:border-primary hover:text-primary"
          )} 
          disabled={!canUseAI}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI Generate
          {usage.remainingRequests !== 'unlimited' && (
            <Badge 
              variant={usage.percentage >= 80 ? "destructive" : "secondary"} 
              className="ml-1 text-[10px] px-1.5 py-0 h-4"
            >
              {usage.remainingRequests}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Wand2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg">AI Generator</DialogTitle>
              <DialogDescription className="text-sm">
                Generate content or images for your {sectionType.replace(/-/g, ' ')} section
              </DialogDescription>
            </div>
          </div>
          
          {/* Credits indicator */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">AI Credits</span>
            </div>
            <div className="flex items-center gap-3">
              {usage.limit === 'unlimited' ? (
                <Badge variant="outline" className="gap-1">
                  <Zap className="h-3 w-3" />
                  Unlimited
                </Badge>
              ) : (
                <>
                  <span className="text-sm text-muted-foreground">
                    {usage.used} / {usage.limit}
                  </span>
                  <Progress value={usage.percentage} className="w-20 h-2" />
                </>
              )}
            </div>
          </div>
        </DialogHeader>
        
        {!canUseAI && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You've used all your AI credits this month. Credits reset at the start of next month.
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'content' | 'image')} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="content" className="gap-2">
              <Type className="h-4 w-4" />
              Content
            </TabsTrigger>
            <TabsTrigger value="image" disabled={!supportsImage} className="gap-2">
              <Image className="h-4 w-4" />
              Image
              {!supportsImage && <Lock className="h-3 w-3 ml-1" />}
            </TabsTrigger>
          </TabsList>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Content Tone</Label>
              <div className="grid grid-cols-5 gap-2">
                {TONE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setTone(option.value)}
                    className={cn(
                      "p-3 rounded-lg border text-center transition-all hover:border-primary/50",
                      tone === option.value 
                        ? "border-primary bg-primary/5 ring-1 ring-primary" 
                        : "border-border"
                    )}
                  >
                    <div className="text-lg mb-1">{option.icon}</div>
                    <div className="text-[10px] font-medium leading-tight">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Additional Context</Label>
              <Textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="E.g., 'We're having a summer sale' or 'Focus on eco-friendly materials'"
                rows={3}
                className="resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-muted/50">
              <span className="text-xs text-muted-foreground mr-1">Will generate:</span>
              {getGeneratedFieldsList().map((field) => (
                <Badge key={field} variant="secondary" className="text-xs">
                  {field}
                </Badge>
              ))}
            </div>

            {generatedContent && (
              <div className="p-4 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Content Ready
                  </span>
                  <Button variant="ghost" size="sm" onClick={generateContent} disabled={loading}>
                    <RefreshCw className={cn("h-3.5 w-3.5 mr-1", loading && 'animate-spin')} />
                    Regenerate
                  </Button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {Object.entries(generatedContent).map(([key, value]) => (
                    <div key={key} className="flex gap-2 text-sm">
                      <span className="font-medium text-muted-foreground min-w-24 capitalize">{key}:</span>
                      <span className="text-foreground">
                        {typeof value === 'string' ? value : Array.isArray(value) ? `${value.length} items` : JSON.stringify(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Image Tab */}
          <TabsContent value="image" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Image Type</Label>
                <Select value={imageType} onValueChange={setImageType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {IMAGE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex flex-col">
                          <span>{type.label}</span>
                          <span className="text-xs text-muted-foreground">{type.desc}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Aspect Ratio</Label>
                <Select value={aspectRatio} onValueChange={setAspectRatio}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ASPECT_RATIOS.map((ratio) => (
                      <SelectItem key={ratio.value} value={ratio.value}>
                        {ratio.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Image Description (Optional)</Label>
              <Input
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="E.g., 'Modern living room with natural lighting' or 'Summer fashion on beach'"
              />
            </div>

            {generatedImage && (
              <div className="p-4 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Image Generated
                  </span>
                  <Button variant="ghost" size="sm" onClick={generateImage} disabled={loading}>
                    <RefreshCw className={cn("h-3.5 w-3.5 mr-1", loading && 'animate-spin')} />
                    Regenerate
                  </Button>
                </div>
                <div className="relative rounded-lg overflow-hidden bg-muted aspect-video">
                  <img 
                    src={generatedImage} 
                    alt="Generated" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter className="gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          
          {activeTab === 'content' ? (
            generatedContent ? (
              <Button onClick={applyContent} className="gap-1.5">
                <Check className="h-4 w-4" />
                Apply Content
              </Button>
            ) : (
              <Button onClick={generateContent} disabled={loading || !canUseAI} className="gap-1.5">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Content
                  </>
                )}
              </Button>
            )
          ) : (
            generatedImage ? (
              <Button onClick={uploadAndApplyImage} disabled={uploadingImage} className="gap-1.5">
                {uploadingImage ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Apply Image
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={generateImage} disabled={loading || !canUseAI} className="gap-1.5">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Image className="h-4 w-4" />
                    Generate Image
                  </>
                )}
              </Button>
            )
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Quick AI suggestions for specific fields
export function AIFieldSuggestion({
  fieldName,
  currentValue,
  onSuggest,
  businessType = 'fashion',
}: {
  fieldName: string;
  currentValue: string;
  onSuggest: (value: string) => void;
  businessType?: string;
}) {
  const [loading, setLoading] = useState(false);

  const getSuggestion = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.functions.invoke('generate-content', {
        body: {
          type: 'field_suggestion',
          fieldName,
          currentValue,
          businessType,
        },
      });

      if (data?.suggestion) {
        onSuggest(data.suggestion);
      }
    } catch (err) {
      console.error('Field suggestion error:', err);
    }
    setLoading(false);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7"
      onClick={getSuggestion}
      disabled={loading}
      title="Get AI suggestion"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Sparkles className="h-3.5 w-3.5 text-amber-500" />
      )}
    </Button>
  );
}
