// Generate Product Content - Uses centralized logging and AI governance
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GenerateRequest {
  storeId: string;
  productName: string;
  shortDescription?: string;
  category?: string;
  type: 'seo' | 'description' | 'all';
}

interface AILimits {
  starter: number;
  grow: number;
  business: number;
  enterprise: number;
}

const AI_LIMITS: AILimits = {
  starter: 0,      // No AI for starter
  grow: 50,        // 50 requests/month
  business: 200,   // 200 requests/month
  enterprise: -1,  // Unlimited
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing required environment variables");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { storeId, productName, shortDescription, category, type } = await req.json() as GenerateRequest;

    if (!storeId || !productName) {
      return new Response(
        JSON.stringify({ error: "Store ID and product name are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get store subscription plan and AI context
    const [storeResult, contextResult] = await Promise.all([
      supabase
        .from('stores')
        .select('subscription_plan, name')
        .eq('id', storeId)
        .single(),
      supabase
        .from('ai_contexts')
        .select('*')
        .eq('store_id', storeId)
        .maybeSingle(),
    ]);

    if (storeResult.error || !storeResult.data) {
      return new Response(
        JSON.stringify({ error: "Store not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const store = storeResult.data;
    const context = contextResult.data;
    const plan = store.subscription_plan as keyof AILimits;
    const limit = AI_LIMITS[plan] ?? 0;

    // Check AI usage
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    const { data: usage } = await supabase
      .from('ai_usage')
      .select('*')
      .eq('store_id', storeId)
      .eq('month_year', currentMonth)
      .maybeSingle();

    const currentUsage = usage?.requests_used ?? 0;

    // Check limits (unless enterprise with -1 = unlimited)
    if (limit !== -1 && currentUsage >= limit) {
      return new Response(
        JSON.stringify({ 
          error: "AI limit reached",
          usage: { used: currentUsage, limit, plan }
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (limit === 0) {
      return new Response(
        JSON.stringify({ 
          error: "AI features not available on your plan",
          usage: { used: 0, limit: 0, plan }
        }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build context-aware prompt
    let systemPrompt = `You are an expert e-commerce SEO and product content specialist.`;
    
    // Inject store-specific AI context if available
    if (context) {
      systemPrompt += `\n\nBrand Context:
- Brand Name: ${context.brand_name || store.name}
- Brand Tone: ${context.brand_tone || 'professional'}
- Industry: ${context.industry || 'General'}
- Target Audience: ${context.target_audience || 'General consumers'}
- Keywords to use: ${(context.keywords || []).join(', ') || 'none specified'}
- Words to avoid: ${(context.forbidden_words || []).join(', ') || 'none'}
${context.custom_instructions ? `- Special Instructions: ${context.custom_instructions}` : ''}`;
    }
    
    systemPrompt += `\n\nGenerate compelling, SEO-optimized content for products. Always respond in valid JSON format.`;
    
    let userPrompt = '';
    
    if (type === 'seo' || type === 'all') {
      userPrompt = `Generate SEO-optimized content for this product:

Product Name: ${productName}
${shortDescription ? `Short Description: ${shortDescription}` : ''}
${category ? `Category: ${category}` : ''}
Store: ${store.name}

Return a JSON object with:
{
  "meta_title": "SEO title under 60 chars with main keyword",
  "meta_description": "Compelling meta description under 160 chars",
  "seo_keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "short_description": "Engaging 1-2 sentence product summary",
  "description": "Detailed product description with benefits, 2-3 paragraphs"
}`;
    } else if (type === 'description') {
      userPrompt = `Improve this product description:

Product Name: ${productName}
${shortDescription ? `Current Description: ${shortDescription}` : ''}
${category ? `Category: ${category}` : ''}

Return a JSON object with:
{
  "short_description": "Engaging 1-2 sentence product summary",
  "description": "Detailed product description with benefits and features, 2-3 paragraphs"
}`;
    }

    // Call AI
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      // Log failed execution
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        function_name: 'generate-product-content',
        model: 'google/gemini-2.5-flash',
        execution_time_ms: executionTime,
        response_valid: false,
        validation_errors: [`API Error: ${response.status}`],
      });

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "AI rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI generation failed");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    const inputTokens = aiResponse.usage?.prompt_tokens || 0;
    const outputTokens = aiResponse.usage?.completion_tokens || 0;
    const totalTokens = inputTokens + outputTokens;

    if (!content) {
      throw new Error("No content generated");
    }

    // Parse the JSON response
    let generatedContent;
    let validationErrors: string[] = [];
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : content;
      generatedContent = JSON.parse(jsonStr.trim());
      
      // Validate forbidden words if context exists
      if (context?.forbidden_words && context.forbidden_words.length > 0) {
        const allText = JSON.stringify(generatedContent).toLowerCase();
        const foundForbidden = context.forbidden_words.filter((word: string) => 
          allText.includes(word.toLowerCase())
        );
        if (foundForbidden.length > 0) {
          validationErrors.push(`Contains forbidden words: ${foundForbidden.join(', ')}`);
        }
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      validationErrors.push("Failed to parse AI response as JSON");
      throw new Error("Failed to parse AI response");
    }

    // Log successful execution
    await supabase.from('ai_execution_log').insert({
      store_id: storeId,
      function_name: 'generate-product-content',
      model: 'google/gemini-2.5-flash',
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
      execution_time_ms: executionTime,
      response_valid: validationErrors.length === 0,
      validation_errors: validationErrors.length > 0 ? validationErrors : null,
      response_content: content.slice(0, 5000),
      cost_estimate: totalTokens * 0.00001,
    });

    // Update AI usage
    await supabase.rpc('increment_ai_usage', { 
      p_store_id: storeId, 
      p_month_year: currentMonth 
    });

    return new Response(
      JSON.stringify({
        content: generatedContent,
        usage: {
          used: currentUsage + 1,
          limit: limit === -1 ? 'unlimited' : limit,
          plan,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("generate-product-content error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
