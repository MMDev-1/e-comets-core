// AI Content Generator for PageBuilder Sections
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Sparkles, Wand2, Loader2, RefreshCw, Check, Lock, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SectionType } from '@/lib/pageBuilderConfig';
import { useAIUsage } from '@/hooks/useAIUsage';
import { PlanId, PLANS } from '@/lib/planConfig';

interface AIContentGeneratorProps {
  sectionType: SectionType;
  currentSettings: Record<string, unknown>;
  onGenerate: (newSettings: Record<string, unknown>) => void;
  storeId?: string;
  businessType?: string;
  plan?: PlanId;
}

const TONE_OPTIONS = [
  { value: 'minimal', label: 'Clean & Minimal' },
  { value: 'luxury', label: 'Luxury & Premium' },
  { value: 'playful', label: 'Fun & Playful' },
  { value: 'bold', label: 'Bold & Striking' },
  { value: 'warm', label: 'Warm & Inviting' },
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
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState('minimal');
  const [context, setContext] = useState('');
  const [generatedContent, setGeneratedContent] = useState<Record<string, unknown> | null>(null);
  const { toast } = useToast();
  const { usage, refreshUsage } = useAIUsage(storeId, plan);

  const isSupported = SUPPORTED_SECTIONS.includes(sectionType);
  const mappedType = SECTION_TYPE_MAP[sectionType] || sectionType;
  
  // Check if AI is available for this plan
  const hasAIAccess = PLANS[plan]?.features.aiFeatures ?? false;
  const canUseAI = usage.canUseAI;

  const generateContent = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-section-content', {
        body: {
          sectionType: mappedType,
          businessType,
          brandTone: tone,
          context: context ? { additionalInfo: context } : undefined,
        },
      });

      if (error) throw error;

      if (data && !data.error) {
        // Map the response back to our settings format
        const mappedContent = mapAIResponseToSettings(sectionType, data);
        setGeneratedContent(mappedContent);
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
        <Button variant="outline" size="sm" className="gap-1.5" disabled={!canUseAI}>
          <Sparkles className="h-3.5 w-3.5" />
          AI Generate
          {usage.remainingRequests !== 'unlimited' && (
            <Badge variant="secondary" className="ml-1 text-[10px] px-1 py-0 h-4">
              {usage.remainingRequests}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            AI Content Generator
          </DialogTitle>
          <DialogDescription>
            Generate professional content for your {sectionType.replace(/-/g, ' ')} section using AI.
          </DialogDescription>
        </DialogHeader>
        
        {!canUseAI && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You've used all your AI credits for this month. Credits reset at the start of next month.
            </AlertDescription>
          </Alert>
        )}
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Content Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TONE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Additional Context (Optional)</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="E.g., 'We're having a summer sale' or 'Focus on eco-friendly materials'"
              rows={3}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-muted-foreground">Will generate:</span>
            {getGeneratedFieldsList().map((field) => (
              <Badge key={field} variant="secondary" className="text-xs">
                {field}
              </Badge>
            ))}
          </div>

          {generatedContent && (
            <div className="mt-4 p-4 bg-muted/50 rounded-lg border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-600 flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Content Generated
                </span>
                <Button variant="ghost" size="sm" onClick={generateContent} disabled={loading}>
                  <RefreshCw className={`h-3.5 w-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
                  Regenerate
                </Button>
              </div>
              <div className="text-xs space-y-2 max-h-40 overflow-y-auto">
                {Object.entries(generatedContent).map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <span className="font-medium text-muted-foreground min-w-20">{key}:</span>
                    <span className="text-foreground truncate">
                      {typeof value === 'string' ? value : Array.isArray(value) ? `${value.length} items` : JSON.stringify(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          {generatedContent ? (
            <Button onClick={applyContent}>
              <Check className="h-4 w-4 mr-1.5" />
              Apply Content
            </Button>
          ) : (
            <Button onClick={generateContent} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-1.5" />
                  Generate Content
                </>
              )}
            </Button>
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
