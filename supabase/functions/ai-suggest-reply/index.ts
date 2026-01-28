// AI Reply Suggestions for Admin Support Chat - Uses centralized logging
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SuggestRequest {
  lastMessage: string;
  conversationHistory?: { role: string; content: string }[];
  isLateReply?: boolean;
  storeId?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const { lastMessage, conversationHistory = [], isLateReply = false, storeId } = await req.json() as SuggestRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are a support agent assistant. Generate 3 concise, helpful reply suggestions.
${isLateReply ? 'IMPORTANT: The merchant has been waiting. Start with an apology for the delay.' : ''}

Rules:
- Each suggestion should be 1-2 sentences max
- Be professional and friendly
- Provide actionable help
- Format as JSON array of strings

Example output: ["Thanks for reaching out! Let me help you with that.", "I can guide you through that process step by step.", "That's a great question - here's what you need to do..."]`;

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
          ...conversationHistory.slice(-5),
          { role: 'user', content: `Generate 3 reply suggestions for this message: "${lastMessage}"` },
        ],
        max_tokens: 300,
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      // Log failed execution
      if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase.from('ai_execution_log').insert({
          store_id: storeId || null,
          function_name: 'ai-suggest-reply',
          model: 'google/gemini-2.5-flash',
          execution_time_ms: executionTime,
          response_valid: false,
          validation_errors: [`API Error: ${response.status}`],
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '[]';
    const inputTokens = data.usage?.prompt_tokens || 0;
    const outputTokens = data.usage?.completion_tokens || 0;
    const totalTokens = inputTokens + outputTokens;
    
    // Parse suggestions
    let suggestions: string[] = [];
    try {
      const parsed = JSON.parse(content);
      suggestions = Array.isArray(parsed) ? parsed : [];
    } catch {
      // Try to extract from text
      const matches = content.match(/"([^"]+)"/g);
      suggestions = matches ? matches.map((m: string) => m.replace(/"/g, '')) : [];
    }

    // Fallback suggestions
    if (suggestions.length === 0) {
      suggestions = isLateReply 
        ? [
            "Sorry for the delay! How can I help you today?",
            "Apologies for the wait. Let me assist you right away.",
            "Thank you for your patience. I'm here to help now."
          ]
        : [
            "Thanks for reaching out! How can I help?",
            "I'd be happy to assist you with that.",
            "Let me look into that for you."
          ];
    }

    // Log successful execution and increment usage
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      await supabase.from('ai_execution_log').insert({
        store_id: storeId || null,
        function_name: 'ai-suggest-reply',
        model: 'google/gemini-2.5-flash',
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        total_tokens: totalTokens,
        execution_time_ms: executionTime,
        response_valid: true,
        response_content: JSON.stringify(suggestions.slice(0, 3)),
        cost_estimate: totalTokens * 0.00001,
      });

      // Increment usage counter if storeId provided
      if (storeId) {
        const monthYear = new Date().toISOString().slice(0, 7);
        await supabase.rpc('increment_ai_usage', { 
          p_store_id: storeId, 
          p_month_year: monthYear 
        });
      }
    }

    return new Response(JSON.stringify({ suggestions: suggestions.slice(0, 3) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('AI suggest reply error:', error);
    return new Response(JSON.stringify({ 
      suggestions: [
        "Thanks for your message! How can I help?",
        "I'd be happy to assist you.",
        "Let me help you with that."
      ]
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
