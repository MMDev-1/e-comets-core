// AI Auto-Reply for Support Chat when live support is offline
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatRequest {
  storeId: string;
  message: string;
  conversationHistory?: { role: string; content: string }[];
}

// Platform-specific knowledge base
const PLATFORM_KNOWLEDGE = `
You are the AI support assistant for ECOMETS, a powerful e-commerce platform.

PLATFORM FEATURES:
- Store Creation: Merchants can create unlimited online stores with custom domains
- Themes: Fashion, Electronics, Beauty, Food, Home, Kids, Jewelry themes available
- Page Builder: Drag-and-drop visual editor with AI-powered content generation
- Products: Full catalog management with variants, inventory tracking, and bulk import
- Orders: Order management, invoicing, shipping labels, and fulfillment tracking
- Payments: Manual payment verification via OMT and Whish transfers
- Subscriptions: Starter ($29/mo), Grow ($79/mo), Business ($299/mo), Enterprise (custom)
- AI Features: AI product descriptions, homepage generation, and content suggestions

SUBSCRIPTION PLANS:
- Starter: 50 products, basic analytics, email support
- Grow: 500 products, advanced analytics, priority support, AI features
- Business: 5000 products, all features, dedicated support
- Enterprise: Unlimited, custom features, SLA

COMMON QUESTIONS:
- How to add products: Dashboard > Products > Add Product
- How to customize store: Dashboard > Page Builder
- How to connect domain: Dashboard > Settings > Domain
- Payment methods: OMT and Whish transfers, submit reference number
- Trial period: 7 days free trial on all plans

SUPPORT GUIDELINES:
- Be helpful, friendly, and professional
- If you don't know something specific, suggest contacting live support
- Guide users step-by-step when explaining features
- Mention upgrade options when features require higher plans
`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { storeId, message, conversationHistory = [] } = await req.json() as ChatRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build conversation context
    const messages = [
      { role: 'system', content: PLATFORM_KNOWLEDGE },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: message },
    ];

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          reply: "I'm experiencing high demand. Please try again in a moment or wait for live support.",
          isAI: true 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 
      "I apologize, I couldn't process that. Please wait for live support.";

    return new Response(JSON.stringify({ reply, isAI: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('AI chat reply error:', error);
    return new Response(JSON.stringify({ 
      reply: "I'm having trouble connecting. A support agent will assist you shortly.",
      isAI: true,
      error: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 200, // Return 200 with fallback message
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
