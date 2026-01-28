import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SectionContentRequest {
  businessType: string;
  sectionType: string;
  brandTone: string;
  context?: Record<string, unknown>;
  fieldKey?: string;
  storeId?: string;
}

const brandTones: Record<string, string> = {
  luxury: 'sophisticated, exclusive, refined, aspirational, timeless',
  playful: 'fun, energetic, friendly, whimsical, approachable',
  minimal: 'clean, simple, understated, modern, focused',
  bold: 'confident, striking, powerful, dynamic, memorable',
  warm: 'inviting, comfortable, authentic, personal, welcoming',
};

const sectionPrompts: Record<string, string> = {
  'hero-banner': `Generate compelling hero banner content:
- Headline: Powerful, max 6 words, attention-grabbing
- Subheadline: Supporting message, max 15 words
- CTA: Action-oriented button text, 2-3 words

Return JSON: { "headline": "", "subheadline": "", "ctaText": "" }`,

  'featured-products': `Generate featured products section content:
- Title: Compelling section title, max 4 words
- Subtitle: Value proposition, max 12 words

Return JSON: { "title": "", "subtitle": "" }`,

  'testimonials': `Generate 3 authentic customer testimonials:
- Customer name (realistic first name + last initial)
- Review text (2-3 sentences, specific benefits mentioned)
- Star rating (4-5)

Return JSON: { "title": "", "items": [{ "name": "", "text": "", "rating": 5 }] }`,

  'newsletter': `Generate newsletter signup content:
- Headline: Compelling, max 5 words
- Subtitle: Include incentive (discount/exclusive access), max 15 words
- Button text: Action-oriented, 2 words

Return JSON: { "headline": "", "subtitle": "", "buttonText": "" }`,

  'category-grid': `Generate category section content:
- Title: Navigational, max 4 words
- Subtitle: Encouraging exploration, max 10 words

Return JSON: { "title": "", "subtitle": "" }`,

  'trust-badges': `Generate 4 trust badges:
- Each with title (2-3 words) and subtitle (4-6 words)
- Cover: free shipping, easy returns, secure payment, 24/7 support

Return JSON: { "badges": [{ "title": "", "subtitle": "", "icon": "" }] }`,

  'promo-banner': `Generate promotional banner content:
- Headline: Urgent, compelling, max 5 words
- Subtext: Supporting offer details, max 10 words
- CTA: Action button text, 2-3 words

Return JSON: { "headline": "", "subtext": "", "ctaText": "" }`,

  'countdown-deal': `Generate countdown deal content:
- Title: Urgency-focused, max 4 words
- Subtitle: Deal description, max 10 words
- Discount text: e.g., "Up to 50% Off"

Return JSON: { "title": "", "subtitle": "", "discountText": "" }`,
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const { businessType, sectionType, brandTone, context, fieldKey, storeId } = await req.json() as SectionContentRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const toneDescription = brandTones[brandTone] || brandTones.minimal;
    const sectionPrompt = sectionPrompts[sectionType] || `Generate content for a ${sectionType} section. Return as JSON.`;

    // If generating for a specific field
    let fieldPrompt = '';
    if (fieldKey) {
      fieldPrompt = `\n\nGenerate content specifically for the "${fieldKey}" field only. Return JSON with just that field.`;
    }

    const systemPrompt = `You are an expert e-commerce copywriter.
Write in a ${toneDescription} tone.
Be concise, compelling, and conversion-focused.
Always return valid JSON only, no explanations.`;

    const userPrompt = `${sectionPrompt}${fieldPrompt}
${context ? `\nAdditional context: ${JSON.stringify(context)}` : ''}
Business type: ${businessType}`;

    console.log('Generating section content:', { businessType, sectionType, fieldKey });

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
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
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in AI response');
    }

    // Extract JSON from response
    let jsonContent = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1].trim();
    }

    const sectionContent = JSON.parse(jsonContent);
    const executionTime = Date.now() - startTime;
    console.log('Generated section content successfully');

    // Log successful execution and increment usage counter
    if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        function_name: 'generate-section-content',
        model: 'google/gemini-3-flash-preview',
        execution_time_ms: executionTime,
        response_valid: true,
        response_content: JSON.stringify(sectionContent).slice(0, 500),
        cost_estimate: 0.005,
      });

      // Increment usage counter
      const monthYear = new Date().toISOString().slice(0, 7);
      await supabase.rpc('increment_ai_usage', { 
        p_store_id: storeId, 
        p_month_year: monthYear 
      });
    }

    return new Response(JSON.stringify(sectionContent), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating section content:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to generate section content' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
