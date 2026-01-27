// Generate Homepage - Uses centralized logging and AI governance
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface HomepageRequest {
  businessType: string;
  brandTone: string;
  storeName: string;
  storeId?: string;
  storeDescription?: string;
}

const brandTones: Record<string, string> = {
  luxury: 'sophisticated, exclusive, refined, aspirational, timeless',
  playful: 'fun, energetic, friendly, whimsical, approachable',
  minimal: 'clean, simple, understated, modern, focused',
  bold: 'confident, striking, powerful, dynamic, memorable',
  warm: 'inviting, comfortable, authentic, personal, welcoming',
};

const businessTypeContexts: Record<string, { industry: string; keywords: string[]; avoidWords: string[]; contentStyle: string }> = {
  fashion: {
    industry: 'Fashion & Apparel',
    keywords: ['style', 'trendy', 'curated', 'collection', 'wardrobe', 'essentials'],
    avoidWords: ['cheap', 'discount', 'basic'],
    contentStyle: 'Fashion-forward, trend-aware, style-conscious',
  },
  cosmetics: {
    industry: 'Beauty & Cosmetics',
    keywords: ['glow', 'radiant', 'natural', 'beauty', 'skincare', 'self-care'],
    avoidWords: ['chemicals', 'artificial', 'harsh'],
    contentStyle: 'Empowering, inclusive, science-backed beauty',
  },
  electronics: {
    industry: 'Electronics & Technology',
    keywords: ['innovation', 'performance', 'cutting-edge', 'smart', 'powerful'],
    avoidWords: ['outdated', 'slow', 'complicated'],
    contentStyle: 'Technical yet accessible, feature-focused',
  },
  food: {
    industry: 'Food & Dining',
    keywords: ['fresh', 'delicious', 'homemade', 'artisan', 'flavor', 'quality'],
    avoidWords: ['processed', 'artificial', 'bland'],
    contentStyle: 'Appetizing, sensory, warm and inviting',
  },
  health: {
    industry: 'Health & Wellness',
    keywords: ['exquisite', 'timeless', 'handcrafted', 'precious', 'elegant', 'wellness'],
    avoidWords: ['fake', 'cheap', 'mass-produced'],
    contentStyle: 'Luxurious, wellness-focused, refined',
  },
  home: {
    industry: 'Home & Garden',
    keywords: ['comfort', 'design', 'cozy', 'functional', 'beautiful', 'living'],
    avoidWords: ['cluttered', 'cheap', 'uncomfortable'],
    contentStyle: 'Lifestyle-oriented, aspirational living',
  },
  toys: {
    industry: 'Kids & Toys',
    keywords: ['fun', 'safe', 'educational', 'playful', 'imaginative', 'joy'],
    avoidWords: ['boring', 'unsafe', 'complicated'],
    contentStyle: 'Joyful, parent-reassuring, child-delighting',
  },
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const { businessType, brandTone, storeName, storeId, storeDescription } = await req.json() as HomepageRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const typeContext = businessTypeContexts[businessType] || businessTypeContexts.fashion;
    const toneDescription = brandTones[brandTone] || brandTones.minimal;

    // Try to get store-specific AI context if storeId provided
    let storeContext: { brand_name?: string; custom_instructions?: string; keywords?: string[]; forbidden_words?: string[] } | null = null;
    if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const { data } = await supabase
        .from('ai_contexts')
        .select('*')
        .eq('store_id', storeId)
        .maybeSingle();
      storeContext = data;
    }

    let systemPrompt = `You are an expert e-commerce copywriter and UX designer specializing in ${typeContext.industry}.
Your task is to generate compelling homepage content that converts visitors into customers.
Always write in a ${toneDescription} tone.
Use these keywords naturally: ${typeContext.keywords.join(', ')}.
Avoid these words: ${typeContext.avoidWords.join(', ')}.`;

    // Add store-specific instructions if available
    if (storeContext) {
      if (storeContext.custom_instructions) {
        systemPrompt += `\n\nAdditional brand instructions: ${storeContext.custom_instructions}`;
      }
      if (storeContext.keywords && storeContext.keywords.length > 0) {
        systemPrompt += `\nBrand keywords to include: ${storeContext.keywords.join(', ')}`;
      }
      if (storeContext.forbidden_words && storeContext.forbidden_words.length > 0) {
        systemPrompt += `\nWords to absolutely avoid: ${storeContext.forbidden_words.join(', ')}`;
      }
    }

    const userPrompt = `Generate homepage content for an online store called "${storeName}".
${storeDescription ? `Store description: ${storeDescription}` : ''}

REQUIRED SECTIONS (generate content for each):

1. HERO BANNER
- Headline (max 6 words, impactful)
- Subheadline (max 15 words, supporting message)
- CTA button text (2-3 words)

2. CATEGORY SECTION
- Section title (2-4 words)
- Section subtitle (max 10 words)

3. FEATURED PRODUCTS
- Section title (2-4 words)
- Section subtitle (max 12 words)

4. TESTIMONIALS
- Section title (2-4 words)
- Generate 3 realistic customer testimonials with names

5. NEWSLETTER
- Headline (max 5 words)
- Subtitle (max 15 words, include value proposition)
- Button text (2 words)

6. TRUST BADGES
- 4 trust badges with title (2-3 words each) and subtitle (4-6 words each)
- Focus on: shipping, returns, security, support

Return ONLY valid JSON with this exact structure:
{
  "hero": { "headline": "", "subheadline": "", "ctaText": "" },
  "categories": { "title": "", "subtitle": "" },
  "featured": { "title": "", "subtitle": "" },
  "testimonials": { 
    "title": "",
    "items": [{ "name": "", "text": "", "rating": 5 }]
  },
  "newsletter": { "title": "", "subtitle": "", "buttonText": "" },
  "trustBadges": [{ "title": "", "subtitle": "" }]
}`;

    console.log('Generating homepage content for:', { businessType, brandTone, storeName });

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      // Log failed execution
      if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase.from('ai_execution_log').insert({
          store_id: storeId,
          function_name: 'generate-homepage',
          model: 'google/gemini-2.5-flash',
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
    const content = data.choices?.[0]?.message?.content;
    const inputTokens = data.usage?.prompt_tokens || 0;
    const outputTokens = data.usage?.completion_tokens || 0;
    const totalTokens = inputTokens + outputTokens;
    
    if (!content) {
      throw new Error('No content in AI response');
    }

    // Extract JSON from response (handle markdown code blocks)
    let jsonContent = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1].trim();
    }

    const homepageContent = JSON.parse(jsonContent);
    console.log('Generated homepage content successfully');

    // Log successful execution
    if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        function_name: 'generate-homepage',
        model: 'google/gemini-2.5-flash',
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        total_tokens: totalTokens,
        execution_time_ms: executionTime,
        response_valid: true,
        response_content: JSON.stringify(homepageContent).slice(0, 5000),
        cost_estimate: totalTokens * 0.00001,
      });

      // Increment usage counter
      const monthYear = new Date().toISOString().slice(0, 7);
      await supabase.rpc('increment_ai_usage', { 
        p_store_id: storeId, 
        p_month_year: monthYear 
      });
    }

    return new Response(JSON.stringify(homepageContent), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating homepage:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to generate homepage content' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
