// AI Product Recommendations - Uses centralized logging
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const { currentProduct, recentlyViewed, allProducts, storeId } = await req.json();
    
    console.log('AI Recommendations request:', { 
      currentProduct: currentProduct?.name, 
      recentlyViewedCount: recentlyViewed?.length,
      allProductsCount: allProducts?.length 
    });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context for AI
    const recentlyViewedNames = recentlyViewed?.map((p: { name: string }) => p.name).join(', ') || 'None';
    const availableProducts = allProducts?.map((p: { id: string; name: string; price: number; category_id: string }) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category_id
    })) || [];

    const prompt = `You are a smart e-commerce recommendation engine. Based on the user's browsing history, suggest the best products for them.

Current product being viewed: "${currentProduct?.name}" (Price: $${currentProduct?.price})

Recently viewed products: ${recentlyViewedNames}

Available products in the store:
${JSON.stringify(availableProducts, null, 2)}

Based on this browsing pattern, recommend exactly 4 products that would interest this customer. Consider:
1. Similar products to what they're viewing
2. Complementary products that go well together
3. Products in similar price ranges
4. Trending or popular items they might like

Return ONLY a JSON array of product IDs (strings) that you recommend, in order of relevance. Example: ["id1", "id2", "id3", "id4"]

Do not include the current product in recommendations. If there aren't enough products, return fewer.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a product recommendation AI. Always respond with valid JSON arrays only." },
          { role: "user", content: prompt }
        ],
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      // Log failed execution
      if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase.from('ai_execution_log').insert({
          store_id: storeId,
          function_name: 'ai-recommendations',
          model: 'google/gemini-2.5-flash',
          execution_time_ms: executionTime,
          response_valid: false,
          validation_errors: [`API Error: ${response.status}`],
        });
      }

      if (response.status === 429) {
        console.error("Rate limit exceeded");
        return new Response(JSON.stringify({ error: "Rate limit exceeded", recommendations: [] }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        console.error("Payment required");
        return new Response(JSON.stringify({ error: "Payment required", recommendations: [] }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "[]";
    const inputTokens = data.usage?.prompt_tokens || 0;
    const outputTokens = data.usage?.completion_tokens || 0;
    const totalTokens = inputTokens + outputTokens;
    
    console.log("AI response:", content);

    // Parse the JSON array from the response
    let recommendedIds: string[] = [];
    try {
      // Extract JSON array from response (handle markdown code blocks)
      const jsonMatch = content.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        recommendedIds = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      recommendedIds = [];
    }

    // Filter to only valid product IDs
    const validIds = recommendedIds.filter((id: string) => 
      allProducts?.some((p: { id: string }) => p.id === id) && id !== currentProduct?.id
    );

    console.log("Recommended product IDs:", validIds);

    // Log successful execution
    if (storeId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        function_name: 'ai-recommendations',
        model: 'google/gemini-2.5-flash',
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        total_tokens: totalTokens,
        execution_time_ms: executionTime,
        response_valid: validIds.length > 0,
        response_content: JSON.stringify(validIds),
        cost_estimate: totalTokens * 0.00001,
      });

      // Increment usage counter
      const monthYear = new Date().toISOString().slice(0, 7);
      await supabase.rpc('increment_ai_usage', { 
        p_store_id: storeId, 
        p_month_year: monthYear 
      });
    }

    return new Response(JSON.stringify({ recommendations: validIds }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in ai-recommendations:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error",
      recommendations: [] 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
