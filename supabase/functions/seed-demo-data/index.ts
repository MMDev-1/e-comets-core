import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Parse body once at the beginning
    const body = await req.json();
    const { action, merchantUserId, storeId, customerUserId, staffUserId, accessLevel = "edit" } = body;

    if (action === "create_demo_store") {
      if (!merchantUserId) {
        throw new Error("merchantUserId is required");
      }

      // Create demo store
      const { data: store, error: storeError } = await supabaseAdmin
        .from("stores")
        .insert({
          name: "Demo Fashion Store",
          slug: `demo-fashion-${Date.now()}`,
          owner_id: merchantUserId,
          subscription_plan: "business",
          subscription_status: "active",
          theme: "fashion",
          description: "A demo fashion store for testing all features",
          settings: {
            currency: "USD",
            contactEmail: "demo@ecomets.test",
            contactPhone: "+1234567890",
            socialLinks: {
              instagram: "https://instagram.com/demo",
              facebook: "https://facebook.com/demo"
            }
          }
        })
        .select()
        .single();

      if (storeError) throw storeError;

      // Create categories
      const categories = [
        { name: "Women's Fashion", slug: "womens-fashion", description: "Trendy women's clothing", sort_order: 1, icon: "👗" },
        { name: "Men's Fashion", slug: "mens-fashion", description: "Stylish men's apparel", sort_order: 2, icon: "👔" },
        { name: "Accessories", slug: "accessories", description: "Bags, jewelry, and more", sort_order: 3, icon: "👜" },
        { name: "Footwear", slug: "footwear", description: "Shoes for every occasion", sort_order: 4, icon: "👟" },
        { name: "Sale", slug: "sale", description: "Discounted items", sort_order: 5, icon: "🏷️" }
      ];

      const { data: insertedCategories, error: catError } = await supabaseAdmin
        .from("categories")
        .insert(categories.map(c => ({ ...c, store_id: store.id, is_active: true, show_in_mega_menu: true })))
        .select();

      if (catError) throw catError;

      // Create products
      const products = [
        {
          name: "Classic White T-Shirt",
          slug: "classic-white-tshirt",
          price: 29.99,
          compare_at_price: 39.99,
          description: "Premium cotton t-shirt with a relaxed fit. Perfect for everyday wear.",
          short_description: "Soft, breathable cotton tee",
          quantity: 100,
          is_featured: true,
          images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800"],
          tags: ["bestseller", "basics"],
          category_id: insertedCategories?.find(c => c.slug === "mens-fashion")?.id
        },
        {
          name: "Vintage Denim Jacket",
          slug: "vintage-denim-jacket",
          price: 89.99,
          compare_at_price: 120.00,
          description: "Timeless denim jacket with vintage wash. Features classic button closure.",
          short_description: "Timeless denim style",
          quantity: 50,
          is_featured: true,
          images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800"],
          tags: ["trending", "outerwear"],
          category_id: insertedCategories?.find(c => c.slug === "womens-fashion")?.id
        },
        {
          name: "Floral Summer Dress",
          slug: "floral-summer-dress",
          price: 59.99,
          compare_at_price: null,
          description: "Light and breezy summer dress with beautiful floral print.",
          short_description: "Perfect for warm days",
          quantity: 75,
          is_featured: false,
          images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800"],
          tags: ["summer", "dresses"],
          category_id: insertedCategories?.find(c => c.slug === "womens-fashion")?.id
        },
        {
          name: "Premium Leather Handbag",
          slug: "premium-leather-handbag",
          price: 149.99,
          compare_at_price: 199.99,
          description: "Genuine leather handbag with multiple compartments. Elegant and practical.",
          short_description: "Elegant everyday bag",
          quantity: 30,
          is_featured: true,
          images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800"],
          tags: ["luxury", "bags"],
          category_id: insertedCategories?.find(c => c.slug === "accessories")?.id
        },
        {
          name: "Running Sneakers",
          slug: "running-sneakers",
          price: 79.99,
          compare_at_price: 99.99,
          description: "Lightweight running sneakers with cushioned sole for maximum comfort.",
          short_description: "Comfort meets style",
          quantity: 60,
          is_featured: false,
          images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"],
          tags: ["sports", "sneakers"],
          category_id: insertedCategories?.find(c => c.slug === "footwear")?.id
        },
        {
          name: "Silk Scarf",
          slug: "silk-scarf",
          price: 45.99,
          compare_at_price: null,
          description: "Luxurious silk scarf with elegant pattern. Perfect accessory for any outfit.",
          short_description: "Luxurious silk accessory",
          quantity: 40,
          is_featured: false,
          images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800"],
          tags: ["accessories", "silk"],
          category_id: insertedCategories?.find(c => c.slug === "accessories")?.id
        }
      ];

      const { data: insertedProducts, error: prodError } = await supabaseAdmin
        .from("products")
        .insert(products.map(p => ({ ...p, store_id: store.id, is_active: true, track_quantity: true })))
        .select();

      if (prodError) throw prodError;

      // Create product variants for the t-shirt
      const tshirt = insertedProducts?.find(p => p.slug === "classic-white-tshirt");
      if (tshirt) {
        const variants = [
          { name: "Small - White", sku: "CWT-S-W", options: { size: "S", color: "White" }, quantity: 25, price: 29.99 },
          { name: "Medium - White", sku: "CWT-M-W", options: { size: "M", color: "White" }, quantity: 30, price: 29.99 },
          { name: "Large - White", sku: "CWT-L-W", options: { size: "L", color: "White" }, quantity: 25, price: 29.99 },
          { name: "Medium - Black", sku: "CWT-M-B", options: { size: "M", color: "Black" }, quantity: 20, price: 29.99 }
        ];

        await supabaseAdmin
          .from("product_variants")
          .insert(variants.map(v => ({ ...v, product_id: tshirt.id, is_active: true })));
      }

      // Create discount codes
      const discounts = [
        { code: "DEMO20", discount_type: "percentage", discount_value: 20, minimum_order: 50, description: "20% off orders over $50" },
        { code: "FLAT10", discount_type: "fixed", discount_value: 10, minimum_order: 30, description: "$10 off orders over $30" },
        { code: "FREESHIP", discount_type: "fixed", discount_value: 10, minimum_order: 75, description: "Free shipping on orders over $75" }
      ];

      await supabaseAdmin
        .from("discount_codes")
        .insert(discounts.map(d => ({
          ...d,
          store_id: store.id,
          is_active: true,
          starts_at: new Date().toISOString(),
          ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        })));

      // Create shipping methods
      const shippingMethods = [
        { name: "Standard Shipping", price: 5.99, estimated_days_min: 5, estimated_days_max: 7, description: "5-7 business days" },
        { name: "Express Shipping", price: 12.99, estimated_days_min: 2, estimated_days_max: 3, description: "2-3 business days" },
        { name: "Free Shipping", price: 0, estimated_days_min: 7, estimated_days_max: 10, description: "7-10 business days (orders over $100)" }
      ];

      await supabaseAdmin
        .from("shipping_methods")
        .insert(shippingMethods.map((m, i) => ({ ...m, store_id: store.id, is_active: true, sort_order: i + 1 })));

      // Create payment methods
      const paymentMethods = [
        { name: "Cash on Delivery", type: "cod", instructions: "Pay when you receive your order" },
        { name: "Bank Transfer", type: "bank", instructions: "Transfer to: Bank ABC, Account: 1234567890" }
      ];

      await supabaseAdmin
        .from("payment_methods")
        .insert(paymentMethods.map((m, i) => ({ ...m, store_id: store.id, is_active: true, sort_order: i + 1 })));

      // Create AI context for the store
      await supabaseAdmin
        .from("ai_contexts")
        .insert({
          store_id: store.id,
          brand_name: "Demo Fashion Store",
          brand_tone: "professional, trendy, approachable",
          industry: "fashion",
          target_audience: "Fashion-conscious adults aged 25-45",
          keywords: ["fashion", "style", "trendy", "affordable", "quality"],
          seo_guidelines: "Focus on product benefits, use action words, include size/fit information"
        });

      // Create AI usage record
      const monthYear = new Date().toISOString().slice(0, 7);
      await supabaseAdmin
        .from("ai_usage")
        .insert({
          store_id: store.id,
          month_year: monthYear,
          requests_used: 5,
          requests_limit: 500
        });

      // Log activity
      await supabaseAdmin.rpc("log_activity", {
        p_store_id: store.id,
        p_entity_type: "store",
        p_entity_id: store.id,
        p_action: "demo_data_created",
        p_actor_id: merchantUserId,
        p_actor_role: "merchant",
        p_metadata: { products_count: insertedProducts?.length, categories_count: insertedCategories?.length }
      });

      return new Response(
        JSON.stringify({
          success: true,
          store,
          stats: {
            categories: insertedCategories?.length || 0,
            products: insertedProducts?.length || 0,
            discounts: discounts.length,
            shippingMethods: shippingMethods.length
          }
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "create_demo_customer") {
      if (!storeId || !customerUserId) {
        throw new Error("storeId and customerUserId are required");
      }

      // Get user email
      const { data: userData } = await supabaseAdmin.auth.admin.getUserById(customerUserId);
      const email = userData?.user?.email || "customer@demo.test";

      // Create customer record
      const { data: customer, error: custError } = await supabaseAdmin
        .from("customers")
        .insert({
          store_id: storeId,
          user_id: customerUserId,
          email,
          first_name: "Demo",
          last_name: "Customer",
          phone: "+1987654321",
          accepts_marketing: true,
          tags: ["demo", "vip"]
        })
        .select()
        .single();

      if (custError) throw custError;

      // Create address
      await supabaseAdmin
        .from("customer_addresses")
        .insert({
          customer_id: customer.id,
          first_name: "Demo",
          last_name: "Customer",
          address_line1: "123 Demo Street",
          address_line2: "Apt 4B",
          city: "New York",
          state: "NY",
          postal_code: "10001",
          country: "USA",
          phone: "+1987654321",
          is_default: true,
          label: "Home"
        });

      // Create sample orders
      const orderStatuses = ["pending", "confirmed", "shipped", "delivered"];
      const orders = [];

      for (const status of orderStatuses) {
        const subtotal = Math.floor(Math.random() * 150) + 30;
        const shipping = 5.99;
        const total = subtotal + shipping;

        const { data: order } = await supabaseAdmin
          .from("orders")
          .insert({
            store_id: storeId,
            customer_id: customer.id,
            order_number: `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            status,
            subtotal,
            shipping_amount: shipping,
            total,
            payment_method: "cod",
            shipping_address: {
              firstName: "Demo",
              lastName: "Customer",
              address: "123 Demo Street",
              city: "New York",
              postalCode: "10001",
              country: "USA"
            },
            notes: `Demo order with status: ${status}`
          })
          .select()
          .single();

        if (order) {
          orders.push(order);

          // Add order items
          await supabaseAdmin
            .from("order_items")
            .insert({
              order_id: order.id,
              name: "Demo Product",
              quantity: Math.floor(Math.random() * 3) + 1,
              unit_price: subtotal,
              total: subtotal
            });

          // Add status history
          await supabaseAdmin
            .from("order_status_history")
            .insert({
              order_id: order.id,
              status,
              notes: `Order ${status}`
            });
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          customer,
          ordersCreated: orders.length
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "create_demo_staff") {
      if (!storeId || !staffUserId) {
        throw new Error("storeId and staffUserId are required");
      }

      // Get store owner
      const { data: store } = await supabaseAdmin
        .from("stores")
        .select("owner_id")
        .eq("id", storeId)
        .single();

      // Grant store access
      const { data: access, error: accessError } = await supabaseAdmin
        .from("user_store_access")
        .insert({
          user_id: staffUserId,
          store_id: storeId,
          access_level: accessLevel,
          granted_by: store?.owner_id
        })
        .select()
        .single();

      if (accessError) throw accessError;

      return new Response(
        JSON.stringify({ success: true, access }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
