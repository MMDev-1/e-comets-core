// Centralized AI Execution Function
// ALL AI calls MUST go through this function for governance, logging, and validation
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AIExecuteRequest {
  templateSlug?: string; // Use predefined template
  prompt?: string; // Or provide custom prompt (admin only)
  variables?: Record<string, string>;
  storeId?: string;
  maxTokens?: number;
  model?: string;
}

interface AIContext {
  brand_name: string | null;
  brand_tone: string;
  industry: string | null;
  target_audience: string | null;
  keywords: string[];
  forbidden_words: string[];
  language: string;
  seo_guidelines: string | null;
  custom_instructions: string | null;
}

interface PromptTemplate {
  id: string;
  prompt_template: string;
  model: string;
  max_tokens: number;
  temperature: number;
  variables: string[];
}

interface Validator {
  validator_type: string;
  config: Record<string, unknown>;
  error_message: string | null;
}

// Validate AI output based on configured validators
function validateOutput(content: string, validators: Validator[], context: AIContext | null): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const validator of validators) {
    if (!validator.config) continue;

    switch (validator.validator_type) {
      case 'length': {
        const config = validator.config as { min_length?: number; max_length?: number };
        if (config.min_length && content.length < config.min_length) {
          errors.push(validator.error_message || `Content too short (min: ${config.min_length})`);
        }
        if (config.max_length && content.length > config.max_length) {
          errors.push(validator.error_message || `Content too long (max: ${config.max_length})`);
        }
        break;
      }
      case 'forbidden_words': {
        const forbiddenWords = context?.forbidden_words || [];
        const foundForbidden = forbiddenWords.filter(word => 
          content.toLowerCase().includes(word.toLowerCase())
        );
        if (foundForbidden.length > 0) {
          errors.push(validator.error_message || `Contains forbidden words: ${foundForbidden.join(', ')}`);
        }
        break;
      }
      case 'json': {
        try {
          JSON.parse(content);
        } catch {
          errors.push(validator.error_message || 'Invalid JSON format');
        }
        break;
      }
      case 'html': {
        // Basic HTML validation - check for unclosed tags
        const openTags = content.match(/<[a-z][^>]*(?<!\/)>/gi) || [];
        const closeTags = content.match(/<\/[a-z][^>]*>/gi) || [];
        if (openTags.length !== closeTags.length) {
          errors.push(validator.error_message || 'Potentially malformed HTML');
        }
        break;
      }
      case 'regex': {
        const config = validator.config as { pattern?: string };
        if (config.pattern) {
          const regex = new RegExp(config.pattern);
          if (!regex.test(content)) {
            errors.push(validator.error_message || 'Content does not match required pattern');
          }
        }
        break;
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

// Build prompt from template with variable substitution
function buildPrompt(template: string, variables: Record<string, string>, context: AIContext | null): string {
  let prompt = template;

  // Replace variables
  for (const [key, value] of Object.entries(variables)) {
    prompt = prompt.replace(new RegExp(`\\{${key}\\}`, 'g'), value || '');
  }

  // Inject context variables if available
  if (context) {
    prompt = prompt.replace(/{brand_context}/g, `
Brand: ${context.brand_name || 'N/A'}
Tone: ${context.brand_tone}
Industry: ${context.industry || 'General'}
Target Audience: ${context.target_audience || 'General consumers'}
${context.custom_instructions ? `Special Instructions: ${context.custom_instructions}` : ''}
    `.trim());
    prompt = prompt.replace(/{language}/g, context.language || 'en');
    prompt = prompt.replace(/{brand_tone}/g, context.brand_tone || 'professional');
    prompt = prompt.replace(/{keywords}/g, (context.keywords || []).join(', ') || 'none');
    prompt = prompt.replace(/{forbidden_words}/g, (context.forbidden_words || []).join(', ') || 'none');
  }

  return prompt;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    const body = await req.json() as AIExecuteRequest;
    const { templateSlug, prompt: customPrompt, variables = {}, storeId, maxTokens, model: customModel } = body;

    // Get user from auth header (if authenticated)
    let userId: string | null = null;
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    // Check AI usage limits for the store
    if (storeId) {
      const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM
      const { data: usage } = await supabase
        .from('ai_usage')
        .select('requests_used, requests_limit')
        .eq('store_id', storeId)
        .eq('month_year', monthYear)
        .single();

      if (usage && usage.requests_limit > 0 && usage.requests_used >= usage.requests_limit) {
        return new Response(JSON.stringify({ 
          error: 'AI usage limit exceeded for this month',
          code: 'AI_LIMIT_EXCEEDED'
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Get store's AI context
    let context: AIContext | null = null;
    if (storeId) {
      const { data: contextData } = await supabase
        .from('ai_contexts')
        .select('*')
        .eq('store_id', storeId)
        .single();
      context = contextData;
    }

    // Get prompt template if using templateSlug
    let template: PromptTemplate | null = null;
    let validators: Validator[] = [];
    let finalPrompt: string;
    let finalModel: string;
    let finalMaxTokens: number;

    if (templateSlug) {
      const { data: templateData } = await supabase
        .from('ai_prompt_templates')
        .select('*')
        .eq('slug', templateSlug)
        .eq('is_active', true)
        .single();

      if (!templateData) {
        throw new Error(`Prompt template '${templateSlug}' not found or inactive`);
      }
      template = templateData as PromptTemplate;

      // Get validators for this template
      const { data: validatorData } = await supabase
        .from('ai_output_validators')
        .select('*')
        .eq('prompt_template_id', template!.id)
        .eq('is_active', true);
      validators = validatorData || [];

      finalPrompt = buildPrompt(template.prompt_template, variables, context);
      finalModel = customModel || template.model;
      finalMaxTokens = maxTokens || template.max_tokens;
    } else if (customPrompt) {
      // Custom prompts are allowed but should be used sparingly
      finalPrompt = buildPrompt(customPrompt, variables, context);
      finalModel = customModel || 'google/gemini-2.5-flash';
      finalMaxTokens = maxTokens || 500;
    } else {
      throw new Error('Either templateSlug or prompt must be provided');
    }

    // Call AI gateway
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: finalModel,
        messages: [
          { role: 'user', content: finalPrompt },
        ],
        max_tokens: finalMaxTokens,
      }),
    });

    const executionTime = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);

      // Log failed execution
      await supabase.from('ai_execution_log').insert({
        store_id: storeId,
        user_id: userId,
        prompt_template_id: template?.id,
        function_name: templateSlug || 'custom',
        model: finalModel,
        request_payload: { prompt: finalPrompt.slice(0, 500), variables },
        response_valid: false,
        validation_errors: [`API Error: ${response.status}`],
        execution_time_ms: executionTime,
      });

      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'AI rate limit exceeded. Please try again later.',
          code: 'RATE_LIMIT'
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const inputTokens = data.usage?.prompt_tokens || 0;
    const outputTokens = data.usage?.completion_tokens || 0;
    const totalTokens = data.usage?.total_tokens || inputTokens + outputTokens;

    // Validate output
    const validation = validateOutput(content, validators, context);

    // Log execution
    await supabase.from('ai_execution_log').insert({
      store_id: storeId,
      user_id: userId,
      prompt_template_id: template?.id,
      function_name: templateSlug || 'custom',
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
      model: finalModel,
      request_payload: { prompt: finalPrompt.slice(0, 500), variables },
      response_content: content.slice(0, 5000),
      response_valid: validation.valid,
      validation_errors: validation.errors.length > 0 ? validation.errors : null,
      execution_time_ms: executionTime,
      cost_estimate: totalTokens * 0.00001, // Rough estimate
    });

    // Update usage counter
    if (storeId) {
      const monthYear = new Date().toISOString().slice(0, 7);
      try {
        await supabase.rpc('increment_ai_usage', { 
          p_store_id: storeId, 
          p_month_year: monthYear 
        });
      } catch {
        // If function doesn't exist, do manual upsert
        await supabase
          .from('ai_usage')
          .upsert({
            store_id: storeId,
            month_year: monthYear,
            requests_used: 1,
          }, {
            onConflict: 'store_id,month_year',
          });
      }
    }

    return new Response(JSON.stringify({ 
      content,
      valid: validation.valid,
      validationErrors: validation.errors,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens,
      },
      executionTimeMs: executionTime,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('AI execute error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      code: 'EXECUTION_ERROR'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
