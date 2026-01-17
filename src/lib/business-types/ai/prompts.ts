// AI Prompt Templates
// Structured prompts for AI content generation

import { BusinessType, AIPromptContext, SectionType } from '../types';
import { getBusinessType } from '../index';

// Brand tone descriptions
export const brandTones = {
  luxury: 'sophisticated, exclusive, refined, aspirational, timeless',
  playful: 'fun, energetic, friendly, whimsical, approachable',
  minimal: 'clean, simple, understated, modern, focused',
  bold: 'confident, striking, powerful, dynamic, memorable',
  warm: 'inviting, comfortable, authentic, personal, welcoming',
};

export type BrandTone = keyof typeof brandTones;

// Generate homepage prompt
export function generateHomepagePrompt(
  businessType: BusinessType,
  brandTone: BrandTone,
  storeName: string,
  storeDescription?: string
): string {
  const config = getBusinessType(businessType);
  if (!config) return '';

  const context = config.aiPromptContext;
  const toneDescription = brandTones[brandTone];

  return `
You are an expert e-commerce copywriter and UX designer specializing in ${context.industry}.

Generate compelling homepage content for an online store called "${storeName}".
${storeDescription ? `Store description: ${storeDescription}` : ''}

BRAND VOICE:
- Tone: ${toneDescription}
- Keywords to use: ${context.keywords.join(', ')}
- Words to avoid: ${context.avoidWords.join(', ')}
- Content style: ${context.contentStyle}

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

OUTPUT FORMAT: Return as JSON with the following structure:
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
}
`.trim();
}

// Generate section content prompt
export function generateSectionPrompt(
  businessType: BusinessType,
  sectionType: SectionType,
  brandTone: BrandTone,
  context?: Record<string, unknown>
): string {
  const config = getBusinessType(businessType);
  if (!config) return '';

  const aiContext = config.aiPromptContext;
  const toneDescription = brandTones[brandTone];

  const sectionPrompts: Record<string, string> = {
    'hero-banner': `
Generate hero banner content:
- Headline: Powerful, max 6 words
- Subheadline: Supporting message, max 15 words
- CTA: Action-oriented, 2-3 words
`,
    'featured-products': `
Generate featured products section content:
- Title: Compelling, max 4 words
- Subtitle: Value proposition, max 12 words
`,
    'testimonials': `
Generate 3 authentic customer testimonials:
- Customer name (realistic)
- Review text (2-3 sentences, specific benefits)
- Star rating (4-5)
`,
    'newsletter': `
Generate newsletter signup content:
- Headline: Compelling, max 5 words
- Subtitle: Include incentive (e.g., discount), max 15 words
- Button text: Action-oriented, 2 words
`,
    'category-grid': `
Generate category section content:
- Title: Navigational, max 4 words
- Subtitle: Encouraging exploration, max 10 words
`,
    'trust-badges': `
Generate 4 trust badges:
- Each with title (2-3 words) and subtitle (4-6 words)
- Cover: shipping, returns, security, support
`,
  };

  const sectionSpecificPrompt = sectionPrompts[sectionType] || `Generate content for ${sectionType} section.`;

  return `
You are an expert e-commerce copywriter for ${aiContext.industry}.

BRAND VOICE:
- Tone: ${toneDescription}
- Keywords: ${aiContext.keywords.join(', ')}
- Avoid: ${aiContext.avoidWords.join(', ')}

${sectionSpecificPrompt}

${context ? `Additional context: ${JSON.stringify(context)}` : ''}

Return as JSON with appropriate fields for the section type.
`.trim();
}

// Generate image prompt
export function generateImagePrompt(
  businessType: BusinessType,
  imageType: 'hero' | 'product' | 'lifestyle' | 'banner',
  context?: string
): string {
  const config = getBusinessType(businessType);
  if (!config) return '';

  const aiContext = config.aiPromptContext;

  const imageTypeDescriptions: Record<string, string> = {
    hero: 'Full-width hero banner image, high impact, editorial quality',
    product: 'Clean product photography, professional lighting, minimal background',
    lifestyle: 'Lifestyle scene showing product in use, aspirational, relatable',
    banner: 'Promotional banner, bold typography space, call-to-action friendly',
  };

  return `
${aiContext.imageStyle}

Image type: ${imageTypeDescriptions[imageType]}
Industry: ${aiContext.industry}
${context ? `Specific request: ${context}` : ''}

Style guidelines:
- High resolution, professional quality
- Color palette consistent with brand
- Modern, premium aesthetic
- Suitable for e-commerce use
`.trim();
}

// AI generation configuration
export interface AIGenerationConfig {
  model: string;
  temperature: number;
  maxTokens: number;
}

export const defaultAIConfig: AIGenerationConfig = {
  model: 'google/gemini-3-flash-preview',
  temperature: 0.7,
  maxTokens: 2000,
};
