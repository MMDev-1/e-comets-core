import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type ContentType = "headline" | "tagline" | "banner" | "sub-banner" | "testimonials" | "newsletter" | "product-carousel" | "category-carousel" | "banner-image";

interface ContentRequest {
  type: ContentType;
  theme: string;
  storeName: string;
  context?: string;
}

const themePrompts: Record<string, string> = {
  cosmetics: "luxury beauty, elegant, feminine, rose gold aesthetics, self-care, glamour",
  electronics: "cutting-edge tech, innovation, futuristic, smart devices, digital lifestyle",
  fashion: "haute couture, runway trends, timeless elegance, style statement",
  food: "farm-fresh, artisanal, delicious flavors, gourmet, wholesome",
  home: "cozy living, interior design, home comfort, sustainable living",
  health: "wellness journey, vitality, mindfulness, natural healing",
  toys: "magical playtime, imagination, adventure, learning through play"
};

const themeImageStyles: Record<string, string> = {
  cosmetics: "Elegant beauty products photography, soft pink and rose gold tones, luxurious cosmetics display, professional product photography, soft lighting, minimalist background",
  electronics: "Modern tech gadgets, sleek futuristic design, electric blue neon accents, dark background with glowing elements, professional product photography",
  fashion: "High-end fashion photography, elegant models wearing stylish clothes, monochrome with gold accents, studio lighting, minimalist backdrop",
  food: "Appetizing food photography, fresh organic ingredients, warm terracotta tones, rustic wooden table, natural lighting, professional culinary photography",
  home: "Modern home interior design, sage green and earthy tones, cozy living spaces, natural materials, professional interior photography",
  health: "Wellness and fitness lifestyle, serene teal colors, mindfulness and calm, natural supplements, peaceful atmosphere",
  toys: "Colorful playful toys, vibrant purple and rainbow colors, fun and imaginative, children's products photography, bright cheerful lighting"
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, theme, storeName, context } = await req.json() as ContentRequest;
    // Note: API key name kept as LOVABLE_API_KEY for compatibility with existing environment variables
    // Update your environment variable name if you switch to a different AI service
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const themeContext = themePrompts[theme] || themePrompts.fashion;
    
    // Handle image generation separately
    if (type === "banner-image") {
      const imageStyle = themeImageStyles[theme] || themeImageStyles.fashion;
      const imagePrompt = `Create a professional e-commerce hero banner image for a ${theme} store called "${storeName}". Style: ${imageStyle}. ${context || "Wide aspect ratio, suitable for website hero banner, 16:9 aspect ratio, ultra high resolution, professional commercial photography."}`;
      
      console.log("Generating banner image with prompt:", imagePrompt);
      
      // Note: Update this endpoint if you switch to a different AI service provider
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image-preview",
          messages: [{ role: "user", content: imagePrompt }],
          modalities: ["image", "text"]
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Image generation error:", response.status, errorText);
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Credits exhausted" }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`Image generation failed: ${response.status}`);
      }

      const data = await response.json();
      console.log("Image generation response received");
      
      const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!imageUrl) {
        throw new Error("No image URL in response");
      }

      return new Response(JSON.stringify({ 
        content: imageUrl,
        type: "image"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Text content generation
    let prompt = "";
    switch (type) {
      case "headline":
        prompt = `Generate a catchy hero headline for "${storeName}" store. Theme: ${themeContext}. Max 8 words, emotionally engaging. Return only the text.`;
        break;
      case "tagline":
        prompt = `Generate a memorable tagline for "${storeName}". Theme: ${themeContext}. Max 12 words. Return only the text.`;
        break;
      case "banner":
        prompt = `Generate promo banner content for "${storeName}". Theme: ${themeContext}. Return JSON: {"headline":"max 6 words","subheadline":"max 15 words","ctaText":"2-3 words"}`;
        break;
      case "sub-banner":
        prompt = `Generate 3 trust/promo messages for "${storeName}". Theme: ${themeContext}. Return JSON array: ["message1","message2","message3"]. Each max 5 words.`;
        break;
      case "testimonials":
        prompt = `Generate 3 customer testimonials for "${storeName}". Theme: ${themeContext}. Return JSON: [{"name":"Customer Name","text":"testimonial max 20 words","rating":5}]`;
        break;
      case "newsletter":
        prompt = `Generate newsletter signup content for "${storeName}". Theme: ${themeContext}. Return JSON: {"title":"max 5 words","subtitle":"max 15 words","buttonText":"max 3 words"}`;
        break;
      case "product-carousel":
        prompt = `Generate product carousel section for "${storeName}". Theme: ${themeContext}. Return JSON: {"title":"max 5 words","subtitle":"max 12 words"}`;
        break;
      case "category-carousel":
        prompt = `Generate category section content for "${storeName}". Theme: ${themeContext}. Return JSON: {"title":"max 5 words","categories":["Cat1","Cat2","Cat3","Cat4"]}`;
        break;
      default:
        prompt = `Generate marketing content for "${storeName}". Theme: ${themeContext}. ${context || ""}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are an e-commerce copywriter. Generate concise, compelling content. For JSON requests, return valid JSON only." },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Credits exhausted" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({ content: content.trim() }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("generate-content error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});