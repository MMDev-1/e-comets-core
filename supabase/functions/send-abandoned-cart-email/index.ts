import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface AbandonedCart {
  id: string;
  store_id: string;
  customer_email: string;
  customer_name: string | null;
  cart_items: CartItem[];
  cart_total: number;
  currency: string;
  reminder_count: number;
}

interface Store {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  abandoned_cart_email_subject: string | null;
  abandoned_cart_email_content: string | null;
  abandoned_cart_max_reminders: number;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { cart_id, store_id, process_all } = await req.json();

    // If processing all pending carts for a store
    if (process_all && store_id) {
      const result = await processAllPendingCarts(supabase, store_id);
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Process single cart
    if (!cart_id) {
      return new Response(JSON.stringify({ error: "cart_id required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get abandoned cart details
    const { data: cart, error: cartError } = await supabase
      .from("abandoned_carts")
      .select("*")
      .eq("id", cart_id)
      .single();

    if (cartError || !cart) {
      return new Response(JSON.stringify({ error: "Cart not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get store details
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("id, name, slug, logo_url, abandoned_cart_email_subject, abandoned_cart_email_content, abandoned_cart_max_reminders")
      .eq("id", cart.store_id)
      .single();

    if (storeError || !store) {
      return new Response(JSON.stringify({ error: "Store not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Check if max reminders reached
    if (cart.reminder_count >= (store.abandoned_cart_max_reminders || 3)) {
      return new Response(JSON.stringify({ skipped: true, reason: "Max reminders reached" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Send email
    const emailResult = await sendRecoveryEmail(cart, store);

    // Update cart reminder count
    await supabase
      .from("abandoned_carts")
      .update({
        reminder_count: cart.reminder_count + 1,
        reminder_sent_at: new Date().toISOString(),
      })
      .eq("id", cart_id);

    return new Response(JSON.stringify({ success: true, emailResult }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-abandoned-cart-email:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

async function processAllPendingCarts(supabase: any, storeId: string) {
  // Get store settings
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*, abandoned_cart_delay_hours, abandoned_cart_max_reminders, abandoned_cart_enabled")
    .eq("id", storeId)
    .single();

  if (storeError || !store || !store.abandoned_cart_enabled) {
    return { processed: 0, skipped: 0, reason: "Feature disabled or store not found" };
  }

  const delayHours = store.abandoned_cart_delay_hours || 1;
  const cutoffTime = new Date(Date.now() - delayHours * 60 * 60 * 1000).toISOString();

  // Get carts that are eligible for reminder
  const { data: carts, error: cartsError } = await supabase
    .from("abandoned_carts")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .is("recovered_at", null)
    .lt("created_at", cutoffTime)
    .lt("reminder_count", store.abandoned_cart_max_reminders || 3)
    .or(`reminder_sent_at.is.null,reminder_sent_at.lt.${cutoffTime}`);

  if (cartsError || !carts?.length) {
    return { processed: 0, skipped: 0 };
  }

  let processed = 0;
  let skipped = 0;

  for (const cart of carts) {
    try {
      await sendRecoveryEmail(cart, store);
      await supabase
        .from("abandoned_carts")
        .update({
          reminder_count: cart.reminder_count + 1,
          reminder_sent_at: new Date().toISOString(),
        })
        .eq("id", cart.id);
      processed++;
    } catch (e) {
      console.error(`Failed to send email for cart ${cart.id}:`, e);
      skipped++;
    }
  }

  return { processed, skipped };
}

async function sendRecoveryEmail(cart: AbandonedCart, store: Store) {
  const customerName = cart.customer_name || "there";
  const currencySymbol = cart.currency === "USD" ? "$" : cart.currency === "EUR" ? "€" : cart.currency + " ";
  
  const subject = (store.abandoned_cart_email_subject || "You left something behind!")
    .replace("{{customer_name}}", customerName)
    .replace("{{store_name}}", store.name);

  const cartItemsHtml = cart.cart_items.map((item: CartItem) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">
        <div style="display: flex; align-items: center; gap: 12px;">
          ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;" />` : ''}
          <div>
            <p style="margin: 0; font-weight: 600;">${item.name}</p>
            <p style="margin: 4px 0 0; color: #666; font-size: 14px;">Qty: ${item.quantity}</p>
          </div>
        </div>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: 600;">
        ${currencySymbol}${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join('');

  const storeUrl = `https://lovable.dev/store/${store.slug}`;
  const checkoutUrl = `${storeUrl}/checkout`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 32px; text-align: center;">
            ${store.logo_url ? `<img src="${store.logo_url}" alt="${store.name}" style="max-height: 50px; margin-bottom: 16px;" />` : ''}
            <h1 style="color: white; margin: 0; font-size: 24px;">Don't forget your items!</h1>
          </div>
          
          <!-- Content -->
          <div style="padding: 32px;">
            <p style="font-size: 16px; color: #333; margin: 0 0 24px;">
              Hi ${customerName},<br><br>
              ${store.abandoned_cart_email_content?.replace("{{customer_name}}", customerName).replace("{{store_name}}", store.name) || 
                `You left some great items in your cart at ${store.name}. We saved them for you!`}
            </p>
            
            <!-- Cart Items -->
            <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
              <thead>
                <tr>
                  <th style="text-align: left; padding: 12px; border-bottom: 2px solid #eee; color: #666; font-size: 12px; text-transform: uppercase;">Item</th>
                  <th style="text-align: right; padding: 12px; border-bottom: 2px solid #eee; color: #666; font-size: 12px; text-transform: uppercase;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${cartItemsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td style="padding: 16px 12px; font-weight: 700; font-size: 18px;">Total</td>
                  <td style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 18px; color: #667eea;">${currencySymbol}${cart.cart_total.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
            
            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0;">
              <a href="${checkoutUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Complete Your Purchase
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; text-align: center; margin: 24px 0 0;">
              Questions? Just reply to this email.
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background: #f9f9f9; padding: 24px; text-align: center; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} ${store.name}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const emailResponse = await resend.emails.send({
    from: `${store.name} <onboarding@resend.dev>`,
    to: [cart.customer_email],
    subject: subject,
    html: html,
  });

  console.log("Abandoned cart email sent:", emailResponse);
  return emailResponse;
}

serve(handler);
