import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface LowStockProduct {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  store_id: string;
}

interface StoreInfo {
  id: string;
  name: string;
  owner_email: string;
  low_stock_threshold: number;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request body for optional store_id filter
    let storeIdFilter: string | null = null;
    let threshold = 5; // Default threshold
    
    try {
      const body = await req.json();
      storeIdFilter = body.store_id || null;
      threshold = body.threshold || 5;
    } catch {
      // No body or invalid JSON, use defaults
    }

    console.log(`Checking low stock with threshold: ${threshold}, store filter: ${storeIdFilter || 'all stores'}`);

    // Build query for low stock products
    let query = supabase
      .from('products')
      .select(`
        id, name, sku, quantity, store_id,
        stores!inner(id, name, owner_id, settings)
      `)
      .eq('is_active', true)
      .eq('track_quantity', true)
      .lte('quantity', threshold);

    if (storeIdFilter) {
      query = query.eq('store_id', storeIdFilter);
    }

    const { data: products, error: productsError } = await query;

    if (productsError) {
      console.error("Error fetching products:", productsError);
      throw productsError;
    }

    console.log(`Found ${products?.length || 0} low stock products`);

    if (!products || products.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No low stock products found", products: [] }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Group products by store
    const productsByStore: Record<string, { store: any; products: LowStockProduct[] }> = {};
    
    for (const product of products) {
      const storeId = product.store_id;
      if (!productsByStore[storeId]) {
        productsByStore[storeId] = {
          store: product.stores,
          products: []
        };
      }
      productsByStore[storeId].products.push({
        id: product.id,
        name: product.name,
        sku: product.sku,
        quantity: product.quantity,
        store_id: product.store_id
      });
    }

    // Send email notifications if Resend is configured
    const emailResults: { storeId: string; success: boolean; error?: string }[] = [];

    if (resendApiKey) {
      const resend = new Resend(resendApiKey);

      for (const [storeId, { store, products: storeProducts }] of Object.entries(productsByStore)) {
        // Get store owner email
        const { data: profile } = await supabase
          .from('profiles')
          .select('email')
          .eq('user_id', store.owner_id)
          .single();

        if (!profile?.email) {
          console.log(`No email found for store ${storeId}`);
          emailResults.push({ storeId, success: false, error: "No owner email found" });
          continue;
        }

        // Build product list HTML
        const productListHtml = storeProducts
          .map(p => `
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #eee;">${p.name}</td>
              <td style="padding: 12px; border-bottom: 1px solid #eee;">${p.sku || '-'}</td>
              <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center; color: ${p.quantity === 0 ? '#dc2626' : '#f59e0b'}; font-weight: 600;">
                ${p.quantity === 0 ? 'OUT OF STOCK' : p.quantity}
              </td>
            </tr>
          `)
          .join('');

        const outOfStockCount = storeProducts.filter(p => p.quantity === 0).length;
        const lowStockCount = storeProducts.filter(p => p.quantity > 0).length;

        try {
          const emailResponse = await resend.emails.send({
            from: "E-COMETS <onboarding@resend.dev>",
            to: [profile.email],
            subject: `⚠️ Low Stock Alert - ${store.name}`,
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f5;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #f59e0b 0%, #dc2626 100%); border-radius: 12px 12px 0 0; padding: 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">⚠️ Low Stock Alert</h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">${store.name}</p>
                  </div>
                  
                  <div style="background: white; border-radius: 0 0 12px 12px; padding: 30px;">
                    <div style="display: flex; gap: 20px; margin-bottom: 25px;">
                      ${outOfStockCount > 0 ? `
                        <div style="flex: 1; background: #fef2f2; border-radius: 8px; padding: 15px; text-align: center;">
                          <div style="font-size: 28px; font-weight: bold; color: #dc2626;">${outOfStockCount}</div>
                          <div style="font-size: 12px; color: #991b1b;">Out of Stock</div>
                        </div>
                      ` : ''}
                      ${lowStockCount > 0 ? `
                        <div style="flex: 1; background: #fffbeb; border-radius: 8px; padding: 15px; text-align: center;">
                          <div style="font-size: 28px; font-weight: bold; color: #f59e0b;">${lowStockCount}</div>
                          <div style="font-size: 12px; color: #92400e;">Low Stock</div>
                        </div>
                      ` : ''}
                    </div>

                    <p style="color: #71717a; margin-bottom: 20px;">
                      The following products need attention:
                    </p>

                    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                      <thead>
                        <tr style="background: #f4f4f5;">
                          <th style="padding: 12px; text-align: left;">Product</th>
                          <th style="padding: 12px; text-align: left;">SKU</th>
                          <th style="padding: 12px; text-align: center;">Stock</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${productListHtml}
                      </tbody>
                    </table>

                    <div style="margin-top: 25px; text-align: center;">
                      <a href="${supabaseUrl.replace('.supabase.co', '')}/dashboard/inventory" 
                         style="display: inline-block; background: #18181b; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
                        Manage Inventory
                      </a>
                    </div>

                    <p style="color: #a1a1aa; font-size: 12px; margin-top: 30px; text-align: center;">
                      This is an automated notification from E-COMETS.<br>
                      You can configure low stock alerts in your dashboard settings.
                    </p>
                  </div>
                </div>
              </body>
              </html>
            `,
          });

          console.log(`Email sent to ${profile.email} for store ${store.name}:`, emailResponse);
          emailResults.push({ storeId, success: true });
        } catch (emailError: any) {
          console.error(`Error sending email to ${profile.email}:`, emailError);
          emailResults.push({ storeId, success: false, error: emailError.message });
        }
      }
    } else {
      console.log("Resend API key not configured, skipping email notifications");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Found ${products.length} low stock products`,
        products: products.map(p => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          quantity: p.quantity,
          store_id: p.store_id,
          store_name: (p.stores as any)?.name || 'Unknown'
        })),
        emailResults
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in check-low-stock function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
