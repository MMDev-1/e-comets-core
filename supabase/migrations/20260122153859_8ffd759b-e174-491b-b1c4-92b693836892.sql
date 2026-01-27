-- ========================================
-- PHASE 2: AI GOVERNANCE INFRASTRUCTURE
-- ========================================

-- 1. AI CONTEXTS TABLE - Store brand/business context for AI
CREATE TABLE IF NOT EXISTS public.ai_contexts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE UNIQUE,
  brand_name text,
  brand_tone text DEFAULT 'professional', -- professional, casual, luxury, playful, etc.
  industry text,
  target_audience text,
  keywords text[] DEFAULT '{}',
  forbidden_words text[] DEFAULT '{}',
  language text DEFAULT 'en',
  seo_guidelines text,
  color_palette jsonb,
  custom_instructions text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_contexts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Store owners can view their AI context"
  ON public.ai_contexts FOR SELECT
  USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create their AI context"
  ON public.ai_contexts FOR INSERT
  WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update their AI context"
  ON public.ai_contexts FOR UPDATE
  USING (is_store_owner(store_id));

CREATE POLICY "Admins can view all AI contexts"
  ON public.ai_contexts FOR SELECT
  USING (has_role('admin'::app_role, auth.uid()));

-- 2. AI PROMPT TEMPLATES TABLE - Versioned prompt management
CREATE TABLE IF NOT EXISTS public.ai_prompt_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  version integer NOT NULL DEFAULT 1,
  prompt_template text NOT NULL,
  variables text[] DEFAULT '{}', -- Expected variables like {product_name}, {category}
  model text DEFAULT 'google/gemini-2.5-flash',
  max_tokens integer DEFAULT 500,
  temperature numeric DEFAULT 0.7,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_prompt_templates ENABLE ROW LEVEL SECURITY;

-- Only admins can manage prompt templates
CREATE POLICY "Admins can manage prompt templates"
  ON public.ai_prompt_templates FOR ALL
  USING (has_role('admin'::app_role, auth.uid()))
  WITH CHECK (has_role('admin'::app_role, auth.uid()));

-- Service role can read templates for edge functions
CREATE POLICY "Service role can read prompt templates"
  ON public.ai_prompt_templates FOR SELECT
  USING (auth.role() = 'service_role');

-- 3. AI EXECUTION LOG TABLE - Track all AI calls
CREATE TABLE IF NOT EXISTS public.ai_execution_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  prompt_template_id uuid REFERENCES public.ai_prompt_templates(id),
  function_name text NOT NULL,
  input_tokens integer,
  output_tokens integer,
  total_tokens integer,
  model text NOT NULL,
  request_payload jsonb,
  response_content text,
  response_valid boolean DEFAULT true,
  validation_errors text[],
  execution_time_ms integer,
  cost_estimate numeric,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_execution_log ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Store owners can view their AI logs"
  ON public.ai_execution_log FOR SELECT
  USING (is_store_owner(store_id));

CREATE POLICY "Admins can view all AI logs"
  ON public.ai_execution_log FOR SELECT
  USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Service role can insert AI logs"
  ON public.ai_execution_log FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ai_execution_log_store ON public.ai_execution_log(store_id);
CREATE INDEX IF NOT EXISTS idx_ai_execution_log_created ON public.ai_execution_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_execution_log_function ON public.ai_execution_log(function_name);

-- 4. AI OUTPUT VALIDATORS TABLE - Define validation rules
CREATE TABLE IF NOT EXISTS public.ai_output_validators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_template_id uuid REFERENCES public.ai_prompt_templates(id) ON DELETE CASCADE,
  validator_type text NOT NULL, -- length, html, json, forbidden_words, regex
  config jsonb NOT NULL, -- { min_length: 50, max_length: 500 } or { pattern: "..." }
  error_message text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_output_validators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage validators"
  ON public.ai_output_validators FOR ALL
  USING (has_role('admin'::app_role, auth.uid()))
  WITH CHECK (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Service role can read validators"
  ON public.ai_output_validators FOR SELECT
  USING (auth.role() = 'service_role');

-- 5. FEATURE FLAGS TABLE (for Phase 4 but create now)
CREATE TABLE IF NOT EXISTS public.feature_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  is_enabled boolean DEFAULT false,
  min_plan subscription_plan, -- Minimum plan required
  config jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read feature flags"
  ON public.feature_flags FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage feature flags"
  ON public.feature_flags FOR ALL
  USING (has_role('admin'::app_role, auth.uid()))
  WITH CHECK (has_role('admin'::app_role, auth.uid()));

-- 6. Insert default prompt templates
INSERT INTO public.ai_prompt_templates (name, slug, description, prompt_template, variables, model, max_tokens) VALUES
(
  'Product Description Generator',
  'product-description',
  'Generates SEO-optimized product descriptions',
  'You are an expert e-commerce copywriter. Generate a compelling product description for:

Product: {product_name}
Category: {category}
Price: {price}
Features: {features}

Brand Context:
{brand_context}

Requirements:
- Write in {language}
- Use {brand_tone} tone
- Include SEO keywords: {keywords}
- Avoid words: {forbidden_words}
- Length: 150-300 words
- Include a compelling hook, key benefits, and call to action',
  ARRAY['product_name', 'category', 'price', 'features', 'brand_context', 'language', 'brand_tone', 'keywords', 'forbidden_words'],
  'google/gemini-2.5-flash',
  500
),
(
  'Homepage Hero Generator',
  'homepage-hero',
  'Generates hero section content',
  'Generate compelling hero section content for an e-commerce store:

Store: {store_name}
Industry: {industry}
Target Audience: {target_audience}

Brand Context:
{brand_context}

Return JSON with:
- headline (max 10 words)
- subheadline (max 20 words)
- cta_text (max 4 words)',
  ARRAY['store_name', 'industry', 'target_audience', 'brand_context'],
  'google/gemini-2.5-flash',
  200
),
(
  'Support Reply Suggestions',
  'support-suggestions',
  'Generates helpful reply suggestions for support chat',
  'You are a support agent assistant. Generate 3 concise, helpful reply suggestions.
{late_reply_instruction}

Last message: {last_message}
Conversation context: {context}

Rules:
- Each suggestion should be 1-2 sentences max
- Be professional and friendly
- Provide actionable help
- Format as JSON array of strings',
  ARRAY['last_message', 'context', 'late_reply_instruction'],
  'google/gemini-2.5-flash',
  300
)
ON CONFLICT (slug) DO NOTHING;

-- 7. Insert default feature flags
INSERT INTO public.feature_flags (name, description, is_enabled, min_plan) VALUES
('ai_product_descriptions', 'AI-powered product description generation', true, 'grow'),
('ai_homepage_generator', 'AI-powered homepage content generation', true, 'grow'),
('ai_recommendations', 'AI-powered product recommendations', true, 'business'),
('ai_support_chat', 'AI-powered customer support chat', true, 'grow'),
('advanced_analytics', 'Advanced analytics dashboard', true, 'business'),
('custom_domain', 'Custom domain support', true, 'grow'),
('staff_accounts', 'Multiple staff accounts', true, 'business'),
('api_access', 'API access for integrations', true, 'enterprise'),
('priority_support', 'Priority customer support', true, 'business')
ON CONFLICT (name) DO NOTHING;

-- 8. Update updated_at trigger for new tables
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_ai_contexts_updated_at
  BEFORE UPDATE ON public.ai_contexts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ai_prompt_templates_updated_at
  BEFORE UPDATE ON public.ai_prompt_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();