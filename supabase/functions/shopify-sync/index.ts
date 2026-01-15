import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ShopifyProduct {
  id: number;
  title: string;
  body_html: string;
  vendor: string;
  product_type: string;
  handle: string;
  status: string;
  tags: string;
  images: ShopifyImage[];
  variants: ShopifyVariant[];
  options: ShopifyOption[];
}

interface ShopifyImage {
  id: number;
  src: string;
  alt: string;
  position: number;
  variant_ids: number[];
}

interface ShopifyVariant {
  id: number;
  title: string;
  price: string;
  compare_at_price: string | null;
  sku: string;
  inventory_quantity: number;
  weight: number;
  option1: string;
  option2: string | null;
  option3: string | null;
  image_id: number | null;
}

interface ShopifyOption {
  id: number;
  name: string;
  values: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const { action, storeId, credentials } = body;

    // Validate store domain format
    const cleanDomain = credentials.shopDomain
      .replace(/^https?:\/\//, '')
      .replace(/\/$/, '')
      .replace('.myshopify.com', '');
    
    const shopifyDomain = `${cleanDomain}.myshopify.com`;

    switch (action) {
      case "verify": {
        // Verify store ownership by fetching shop info
        const verifyResponse = await fetch(
          `https://${shopifyDomain}/admin/api/2024-01/shop.json`,
          {
            headers: {
              "X-Shopify-Access-Token": credentials.accessToken,
              "Content-Type": "application/json",
            },
          }
        );

        if (!verifyResponse.ok) {
          return new Response(
            JSON.stringify({ success: false, error: "Invalid credentials or store not found" }),
            { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const shopData = await verifyResponse.json();
        const shop = shopData.shop;
        return new Response(
          JSON.stringify({ 
            success: true, 
            shop: {
              name: shop.name,
              email: shop.email,
              domain: shop.domain,
              myshopifyDomain: shop.myshopify_domain,
              currency: shop.currency,
              productsCount: shop.product_count || 0,
            }
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "fetch-products": {
        // Fetch all products with pagination
        const allProducts: ShopifyProduct[] = [];
        let pageUrl: string | null = `https://${shopifyDomain}/admin/api/2024-01/products.json?limit=250`;

        while (pageUrl) {
          const productsResponse: Response = await fetch(pageUrl, {
            headers: {
              "X-Shopify-Access-Token": credentials.accessToken,
              "Content-Type": "application/json",
            },
          });

          if (!productsResponse.ok) {
            throw new Error("Failed to fetch products");
          }

          const productsData = await productsResponse.json();
          allProducts.push(...productsData.products);

          // Check for pagination
          const linkHeader: string | null = productsResponse.headers.get("link");
          if (linkHeader) {
            const nextMatch: RegExpMatchArray | null = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
            pageUrl = nextMatch ? nextMatch[1] : null;
          } else {
            pageUrl = null;
          }
        }

        return new Response(
          JSON.stringify({ success: true, products: allProducts, count: allProducts.length }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "sync-products": {
        const syncOptions = body.options || {};
        
        // Fetch products from Shopify
        const fetchResponse = await fetch(
          `https://${shopifyDomain}/admin/api/2024-01/products.json?limit=250`,
          {
            headers: {
              "X-Shopify-Access-Token": credentials.accessToken,
              "Content-Type": "application/json",
            },
          }
        );

        if (!fetchResponse.ok) {
          throw new Error("Failed to fetch products from Shopify");
        }

        const fetchData = await fetchResponse.json();
        const shopifyProducts: ShopifyProduct[] = fetchData.products;
        
        const results = {
          products: 0,
          variants: 0,
          categories: 0,
          images: 0,
          errors: [] as string[],
        };

        // Get existing categories
        const { data: existingCategories } = await supabase
          .from("categories")
          .select("id, name, slug")
          .eq("store_id", storeId);

        const categoryCache = new Map<string, string>();
        existingCategories?.forEach((cat: { id: string; name: string; slug: string }) => {
          categoryCache.set(cat.name.toLowerCase(), cat.id);
          categoryCache.set(cat.slug.toLowerCase(), cat.id);
        });

        for (const product of shopifyProducts) {
          try {
            // Handle category
            let categoryId: string | null = null;
            if (product.product_type) {
              const catKey = product.product_type.toLowerCase();
              if (categoryCache.has(catKey)) {
                categoryId = categoryCache.get(catKey)!;
              } else {
                const slug = product.product_type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                const { data: newCat } = await supabase
                  .from("categories")
                  .insert({
                    store_id: storeId,
                    name: product.product_type,
                    slug: slug + '-' + Date.now().toString(36),
                    is_active: true,
                  })
                  .select("id")
                  .single();

                if (newCat) {
                  categoryId = newCat.id;
                  categoryCache.set(catKey, newCat.id);
                  results.categories++;
                }
              }
            }

            // Download and upload images to storage
            const imageUrls: string[] = [];
            if (syncOptions.uploadImages !== false) {
              for (const image of product.images) {
                try {
                  const imageResponse = await fetch(image.src);
                  if (imageResponse.ok) {
                    const imageBlob = await imageResponse.blob();
                    const ext = image.src.split('.').pop()?.split('?')[0] || 'jpg';
                    const fileName = `${storeId}/${product.handle}-${image.position}.${ext}`;
                    
                    const { data: uploadData, error: uploadError } = await supabase.storage
                      .from("product-images")
                      .upload(fileName, imageBlob, {
                        contentType: imageBlob.type,
                        upsert: true,
                      });

                    if (uploadData && !uploadError) {
                      const { data: publicUrl } = supabase.storage
                        .from("product-images")
                        .getPublicUrl(fileName);
                      imageUrls.push(publicUrl.publicUrl);
                      results.images++;
                    } else {
                      imageUrls.push(image.src);
                    }
                  }
                } catch {
                  imageUrls.push(image.src);
                }
              }
            } else {
              product.images.forEach(img => imageUrls.push(img.src));
            }

            // Get base variant info
            const baseVariant = product.variants[0];
            const tags = product.tags ? product.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [];

            // Create product
            const { data: newProduct, error: productError } = await supabase
              .from("products")
              .insert({
                store_id: storeId,
                name: product.title,
                slug: product.handle + '-' + Date.now().toString(36),
                description: product.body_html || null,
                short_description: (product.body_html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) || null,
                price: parseFloat(baseVariant.price) || 0,
                compare_at_price: baseVariant.compare_at_price ? parseFloat(baseVariant.compare_at_price) : null,
                sku: baseVariant.sku || null,
                quantity: product.variants.reduce((sum: number, v: ShopifyVariant) => sum + (v.inventory_quantity || 0), 0),
                weight: baseVariant.weight || null,
                images: imageUrls,
                tags: tags,
                category_id: categoryId,
                is_active: product.status === 'active',
                meta_title: product.title,
                meta_description: (product.body_html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) || null,
                seo_keywords: tags.slice(0, 5),
              })
              .select("id")
              .single();

            if (productError || !newProduct) {
              throw new Error(productError?.message || "Failed to create product");
            }

            results.products++;

            // Create variants
            if (product.variants.length > 1 || product.options.length > 0) {
              for (const variant of product.variants) {
                const variantImages: string[] = [];
                if (variant.image_id) {
                  const idx = product.images.findIndex((img: ShopifyImage) => img.id === variant.image_id);
                  if (idx >= 0 && imageUrls[idx]) {
                    variantImages.push(imageUrls[idx]);
                  }
                }

                const variantOptions: Record<string, string> = {};
                if (product.options[0] && variant.option1) {
                  variantOptions[product.options[0].name] = variant.option1;
                }
                if (product.options[1] && variant.option2) {
                  variantOptions[product.options[1].name] = variant.option2;
                }
                if (product.options[2] && variant.option3) {
                  variantOptions[product.options[2].name] = variant.option3;
                }

                const { error: variantError } = await supabase
                  .from("product_variants")
                  .insert({
                    product_id: newProduct.id,
                    name: variant.title || "Default",
                    sku: variant.sku || null,
                    price: parseFloat(variant.price) !== parseFloat(baseVariant.price) ? parseFloat(variant.price) : null,
                    compare_at_price: variant.compare_at_price ? parseFloat(variant.compare_at_price) : null,
                    quantity: variant.inventory_quantity || 0,
                    options: variantOptions,
                    images: variantImages,
                    is_active: true,
                  });

                if (!variantError) {
                  results.variants++;
                }
              }
            }

            // Add to multi-category
            if (categoryId) {
              await supabase.from("product_categories").insert({
                product_id: newProduct.id,
                category_id: categoryId,
              });
            }

          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            results.errors.push(`${product.title}: ${errorMessage}`);
          }
        }

        return new Response(
          JSON.stringify({ success: true, results }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("Shopify sync error:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
