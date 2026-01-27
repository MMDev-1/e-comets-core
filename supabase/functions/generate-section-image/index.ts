// Generate Section Image - Uses centralized logging
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ImageGenerationRequest {
  businessType: string;
  imageType: 'hero' | 'product' | 'lifestyle' | 'banner' | 'category';
  context?: string;
  aspectRatio?: '16:9' | '1:1' | '4:3' | '3:4';
  storeId?: string;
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

  const startTime = Date.now();

  try {
    const { businessType, imageType, context, aspectRatio = '16:9', storeId } = await req.json() as ImageGenerationRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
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

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image',
        messages: [
          { role: 'user', content: prompt },
        ],
        modalities: ['image', 'text'],
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      // Log failed execution
      if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase.from('ai_execution_log').insert({
          store_id: storeId,
          function_name: 'generate-section-image',
          model: 'google/gemini-2.5-flash-image',
          execution_time_ms: executionTime,
          response_valid: false,
          validation_errors: [`API Error: ${response.status}`],
        });
      }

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
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!imageUrl) {
      throw new Error('No image in AI response');
    }

    console.log('Generated image successfully');

    // Log successful execution
    if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        function_name: 'generate-section-image',
        model: 'google/gemini-2.5-flash-image',
        execution_time_ms: executionTime,
        response_valid: true,
        response_content: imageUrl.slice(0, 500),
        cost_estimate: 0.01, // Image generation estimate
      });

      // Increment usage counter
      const monthYear = new Date().toISOString().slice(0, 7);
      await supabase.rpc('increment_ai_usage', { 
        p_store_id: storeId, 
        p_month_year: monthYear 
      });
    }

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
