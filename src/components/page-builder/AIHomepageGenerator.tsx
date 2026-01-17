// AI Homepage Generator Modal
// Generate complete homepage with AI

import React, { useState } from 'react';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  BusinessType,
  SectionInstance,
  getBusinessType,
  createDefaultHomepageSections,
} from '@/lib/business-types';
import { BrandTone, brandTones, generateHomepagePrompt } from '@/lib/business-types/ai/prompts';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { DynamicIcon } from './DynamicIcon';

interface AIHomepageGeneratorProps {
  businessType: BusinessType;
  storeName: string;
  onGenerate: (sections: SectionInstance[]) => void;
  onClose: () => void;
}

const toneOptions: { id: BrandTone; label: string; icon: string; description: string }[] = [
  { id: 'luxury', label: 'Luxury', icon: 'Crown', description: 'Sophisticated & exclusive' },
  { id: 'playful', label: 'Playful', icon: 'Smile', description: 'Fun & energetic' },
  { id: 'minimal', label: 'Minimal', icon: 'Minus', description: 'Clean & simple' },
  { id: 'bold', label: 'Bold', icon: 'Zap', description: 'Confident & striking' },
  { id: 'warm', label: 'Warm', icon: 'Heart', description: 'Inviting & personal' },
];

export function AIHomepageGenerator({
  businessType,
  storeName,
  onGenerate,
  onClose,
}: AIHomepageGeneratorProps) {
  const [selectedTone, setSelectedTone] = useState<BrandTone>('minimal');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const businessConfig = getBusinessType(businessType);

  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      // Call the AI edge function
      const { data, error } = await supabase.functions.invoke('generate-homepage', {
        body: { 
          businessType, 
          brandTone: selectedTone, 
          storeName,
          storeDescription: description || undefined,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      // Create sections with AI-generated content
      const sections = createDefaultHomepageSections(businessType);
      
      // Apply AI-generated content to sections
      const enhancedSections = sections.map(section => {
        if (section.type === 'hero-banner' && data.hero) {
          return {
            ...section,
            settings: {
              ...section.settings,
              headline: data.hero.headline,
              subheadline: data.hero.subheadline,
              ctaText: data.hero.ctaText,
            },
          };
        }
        if ((section.type === 'featured-products' || section.type === 'product-grid') && data.featured) {
          return {
            ...section,
            settings: {
              ...section.settings,
              title: data.featured.title,
              subtitle: data.featured.subtitle,
            },
          };
        }
        if (section.type === 'category-grid' && data.categories) {
          return {
            ...section,
            settings: {
              ...section.settings,
              title: data.categories.title,
              subtitle: data.categories.subtitle,
            },
          };
        }
        if (section.type === 'newsletter' && data.newsletter) {
          return {
            ...section,
            settings: {
              ...section.settings,
              headline: data.newsletter.title,
              subtitle: data.newsletter.subtitle,
              buttonText: data.newsletter.buttonText,
            },
          };
        }
        if (section.type === 'testimonials' && data.testimonials) {
          return {
            ...section,
            settings: {
              ...section.settings,
              title: data.testimonials.title,
              items: data.testimonials.items,
            },
          };
        }
        if (section.type === 'trust-badges' && data.trustBadges) {
          return {
            ...section,
            settings: {
              ...section.settings,
              badges: data.trustBadges,
            },
          };
        }
        return section;
      });

      onGenerate(enhancedSections);
      toast.success('Homepage generated with AI!');
    } catch (error) {
      console.error('AI generation error:', error);
      // Fallback to default sections if AI fails
      const sections = createDefaultHomepageSections(businessType);
      const enhancedSections = sections.map(section => {
        if (section.type === 'hero-banner') {
          return {
            ...section,
            settings: {
              ...section.settings,
              headline: getAIHeadline(businessType, selectedTone),
              subheadline: getAISubheadline(businessType, selectedTone),
            },
          };
        }
        return section;
      });
      onGenerate(enhancedSections);
      toast.error('AI generation failed, using default content');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl">Generate Homepage with AI</DialogTitle>
              <DialogDescription>
                Let AI create a complete homepage tailored to your {businessConfig?.name} store
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Store Name */}
          <div className="space-y-2">
            <Label>Store Name</Label>
            <Input value={storeName} disabled className="bg-muted" />
          </div>

          {/* Brand Tone */}
          <div className="space-y-3">
            <Label>Brand Tone</Label>
            <p className="text-sm text-muted-foreground">
              How should your store feel to customers?
            </p>
            <div className="grid grid-cols-5 gap-2">
              {toneOptions.map((tone) => (
                <button
                  key={tone.id}
                  onClick={() => setSelectedTone(tone.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all',
                    selectedTone === tone.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <DynamicIcon name={tone.icon} className="h-5 w-5" />
                  <span className="text-sm font-medium">{tone.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Description */}
          <div className="space-y-2">
            <Label>Additional Context (Optional)</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us more about your brand, target audience, or any specific preferences..."
              rows={3}
            />
          </div>

          {/* What will be generated */}
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              What AI will generate
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Hero section with compelling headline</li>
              <li>• Category navigation layout</li>
              <li>• Featured products section</li>
              <li>• Customer testimonials</li>
              <li>• Newsletter signup with incentive</li>
              <li>• Trust badges and guarantees</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Homepage
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helper functions for demo AI content
function getAIHeadline(businessType: BusinessType, tone: BrandTone): string {
  const headlines: Record<BusinessType, Record<BrandTone, string>> = {
    fashion: {
      luxury: 'Elevate Your Style',
      playful: 'Express Yourself',
      minimal: 'Less Is More',
      bold: 'Make a Statement',
      warm: 'Feel Beautiful Every Day',
    },
    beauty: {
      luxury: 'Reveal Your Radiance',
      playful: 'Glow Different',
      minimal: 'Pure Beauty',
      bold: 'Unleash Your Glow',
      warm: 'Embrace Your Natural Beauty',
    },
    electronics: {
      luxury: 'Premium Technology',
      playful: 'Tech Made Fun',
      minimal: 'Designed for Life',
      bold: 'The Future is Here',
      warm: 'Technology That Connects',
    },
    food: {
      luxury: 'Culinary Excellence',
      playful: 'Taste the Joy',
      minimal: 'Simply Delicious',
      bold: 'Bold Flavors Await',
      warm: 'Made With Love',
    },
    jewelry: {
      luxury: 'Timeless Elegance',
      playful: 'Sparkle Every Day',
      minimal: 'Refined Beauty',
      bold: 'Make Them Look',
      warm: 'Treasures to Cherish',
    },
    home: {
      luxury: 'Curated Living',
      playful: 'Love Your Space',
      minimal: 'Modern Simplicity',
      bold: 'Transform Your Home',
      warm: 'Welcome Home',
    },
    kids: {
      luxury: 'Premium Play',
      playful: 'Adventure Awaits',
      minimal: 'Simple Joys',
      bold: 'Big Fun for Little Ones',
      warm: 'Made for Memories',
    },
  };

  return headlines[businessType]?.[tone] || 'Welcome to Our Store';
}

function getAISubheadline(businessType: BusinessType, tone: BrandTone): string {
  const subheadlines: Record<BusinessType, Record<BrandTone, string>> = {
    fashion: {
      luxury: 'Discover the new collection of timeless pieces',
      playful: 'Find your next favorite outfit and show it off',
      minimal: 'Thoughtfully designed essentials for modern life',
      bold: 'Stand out from the crowd with our latest styles',
      warm: 'Clothes that feel as good as they look',
    },
    beauty: {
      luxury: 'Premium skincare crafted for extraordinary results',
      playful: 'Fun formulas for your best skin ever',
      minimal: 'Clean ingredients, clear results',
      bold: 'Transform your routine, transform your life',
      warm: 'Gentle care for your unique beauty',
    },
    electronics: {
      luxury: 'Experience innovation at its finest',
      playful: 'Gadgets that make life more fun',
      minimal: 'Technology that just works',
      bold: 'Next-gen tech for next-level living',
      warm: 'Connected devices for closer connections',
    },
    food: {
      luxury: 'Exceptional ingredients, unforgettable flavors',
      playful: 'Delicious discoveries for every craving',
      minimal: 'Fresh, honest, flavorful',
      bold: 'Taste that makes an impression',
      warm: 'Home-style goodness, delivered fresh',
    },
    jewelry: {
      luxury: 'Handcrafted pieces for life\'s precious moments',
      playful: 'Jewelry that celebrates your unique sparkle',
      minimal: 'Understated elegance for everyday',
      bold: 'Statement pieces that command attention',
      warm: 'Treasures that tell your story',
    },
    home: {
      luxury: 'Elevate every room with curated design',
      playful: 'Create a space you\'ll love to live in',
      minimal: 'Essential pieces for intentional living',
      bold: 'Design that makes a difference',
      warm: 'Create your perfect sanctuary',
    },
    kids: {
      luxury: 'Premium toys for curious minds',
      playful: 'Where imagination comes to play',
      minimal: 'Thoughtful toys for growing minds',
      bold: 'Epic adventures start here',
      warm: 'Safe, joyful play for every child',
    },
  };

  return subheadlines[businessType]?.[tone] || 'Discover our amazing products';
}

export default AIHomepageGenerator;
