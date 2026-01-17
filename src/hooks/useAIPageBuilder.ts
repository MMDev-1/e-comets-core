// AI PageBuilder Hooks
// Provides AI generation capabilities for the PageBuilder

import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { BusinessType } from '@/lib/business-types/types';
import { BrandTone } from '@/lib/business-types/ai/prompts';
import { toast } from 'sonner';

interface HomepageContent {
  hero: { headline: string; subheadline: string; ctaText: string };
  categories: { title: string; subtitle: string };
  featured: { title: string; subtitle: string };
  testimonials: { 
    title: string;
    items: Array<{ name: string; text: string; rating: number }>;
  };
  newsletter: { title: string; subtitle: string; buttonText: string };
  trustBadges: Array<{ title: string; subtitle: string }>;
}

interface SectionContent {
  [key: string]: unknown;
}

interface GeneratedImage {
  imageUrl: string;
}

export function useAIHomepageGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateHomepage = useCallback(async (
    businessType: BusinessType,
    brandTone: BrandTone,
    storeName: string,
    storeDescription?: string
  ): Promise<HomepageContent | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-homepage', {
        body: { businessType, brandTone, storeName, storeDescription },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success('Homepage content generated successfully!');
      return data as HomepageContent;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate homepage';
      setError(message);
      toast.error(message);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { generateHomepage, isGenerating, error };
}

export function useAISectionGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSectionContent = useCallback(async (
    businessType: BusinessType,
    sectionType: string,
    brandTone: BrandTone,
    context?: Record<string, unknown>,
    fieldKey?: string
  ): Promise<SectionContent | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-section-content', {
        body: { businessType, sectionType, brandTone, context, fieldKey },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success('Section content generated!');
      return data as SectionContent;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate section content';
      setError(message);
      toast.error(message);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { generateSectionContent, isGenerating, error };
}

export function useAIImageGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = useCallback(async (
    businessType: BusinessType,
    imageType: 'hero' | 'product' | 'lifestyle' | 'banner' | 'category',
    context?: string,
    aspectRatio?: '16:9' | '1:1' | '4:3' | '3:4'
  ): Promise<string | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-section-image', {
        body: { businessType, imageType, context, aspectRatio },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success('Image generated successfully!');
      return (data as GeneratedImage).imageUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate image';
      setError(message);
      toast.error(message);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { generateImage, isGenerating, error };
}

// Combined hook for all AI features
export function usePageBuilderAI() {
  const homepage = useAIHomepageGenerator();
  const section = useAISectionGenerator();
  const image = useAIImageGenerator();

  const isAnyGenerating = homepage.isGenerating || section.isGenerating || image.isGenerating;

  return {
    homepage,
    section,
    image,
    isAnyGenerating,
  };
}
