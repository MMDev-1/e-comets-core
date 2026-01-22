import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ImageGenerationRequest {
  businessType: string;
  imageType: 'hero' | 'product' | 'lifestyle' | 'banner' | 'category';
  context?: string;
  aspectRatio?: '16:9' | '1:1' | '4:3' | '3:4';
}

const businessTypeStyles: Record<string, string> = {
  fashion: 'High-fashion editorial photography, runway-inspired, clean backgrounds, professional models, studio lighting',
  beauty: 'Soft, luminous beauty photography, close-up details, dewy skin, pastel or neutral backgrounds',
  electronics: 'Clean product photography, dark or gradient backgrounds, dramatic lighting, tech-focused',
  food: 'Appetizing food photography, natural lighting, rustic or modern settings, steam and texture visible',
  jewelry: 'Luxury product photography, dramatic lighting, reflective surfaces, macro details, elegant backgrounds',
  home: 'Lifestyle interior photography, natural lighting, styled rooms, warm and inviting atmosphere',
  kids: 'Bright, colorful photography, playful settings, happy children, safe and fun environments',
};

const imageTypeDescriptions: Record<string, string> = {
  hero: 'Full-width hero banner image, high impact, editorial quality, plenty of space for text overlay',
  product: 'Clean product photography, professional lighting, minimal background, sharp details',
  lifestyle: 'Lifestyle scene showing product in use, aspirational, relatable, authentic setting',
  banner: 'Promotional banner, bold composition, space for typography, eye-catching',
  category: 'Category representative image, clear subject, professional quality, inviting',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { businessType, imageType, context, aspectRatio = '16:9' } = await req.json() as ImageGenerationRequest;
    
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const style = businessTypeStyles[businessType] || businessTypeStyles.fashion;
    const typeDesc = imageTypeDescriptions[imageType] || imageTypeDescriptions.product;

    const prompt = `Generate a professional e-commerce image.

Style: ${style}
Image type: ${typeDesc}
Aspect ratio: ${aspectRatio}
${context ? `Specific request: ${context}` : ''}

Requirements:
- High resolution, professional quality
- Modern, premium aesthetic
- Suitable for e-commerce use
- Clean composition with visual hierarchy
- No text or watermarks in the image`;

    console.log('Generating image:', { businessType, imageType, aspectRatio });

    const sizeMap: Record<string, string> = {
      '16:9': '1792x1024',
      '1:1': '1024x1024',
      '4:3': '1024x1024',
      '3:4': '1024x1792',
    };
    const size = sizeMap[aspectRatio] || '1024x1024';

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt,
        size,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI image error:', response.status, errorText);
      throw new Error(`AI image error: ${response.status}`);
    }

    const data = await response.json();
    const imageUrl = data.data?.[0]?.url;
    
    if (!imageUrl) {
      throw new Error('No image in AI response');
    }

    console.log('Generated image successfully');

    return new Response(JSON.stringify({ imageUrl }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating image:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to generate image' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
