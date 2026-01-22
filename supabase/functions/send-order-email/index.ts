import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OrderEmailRequest {
  orderId: string;
  type: 'confirmation' | 'status_update' | 'refund' | 'shipping_label';
  newStatus?: string;
  refundAmount?: number;
  refundReason?: string;
  trackingNumber?: string;
  carrier?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, type, newStatus, refundAmount, refundReason, trackingNumber, carrier }: OrderEmailRequest = await req.json();
    
    console.log(`Processing ${type} email for order ${orderId}`);

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    const appBaseUrl = Deno.env.get("PUBLIC_APP_URL") || "https://e-comets.com";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        customers (
          email,
          first_name,
          last_name
        ),
        stores (
          name,
          slug
        )
      `)
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error("Order not found:", orderError);
      throw new Error('Order not found');
    }

    const { data: orderItems } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);

    const customer = order.customers;
    const store = order.stores;

    if (!customer?.email) {
      console.error("Customer email not found");
      throw new Error('Customer email not found');
    }

    let subject: string;
    let html: string;

    const itemsHtml = (orderItems || []).map((item: any) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">$${item.total.toFixed(2)}</td>
      </tr>
    `).join('');

    const baseHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #333; margin: 0;">${store.name}</h1>
        </div>
        
        {{CONTENT}}
        
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Order Summary</h3>
          <p style="margin: 5px 0;"><strong>Order #:</strong> ${order.order_number}</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="background: #eee;">
                <th style="padding: 12px; text-align: left;">Item</th>
                <th style="padding: 12px; text-align: center;">Qty</th>
                <th style="padding: 12px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding: 12px; text-align: right;"><strong>Total:</strong></td>
                <td style="padding: 12px; text-align: right;"><strong>$${order.total.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 14px;">Thank you for shopping with ${store.name}!</p>
          <p style="color: #999; font-size: 12px;">Powered by E-COMETS</p>
        </div>
      </div>
    `;

    if (type === 'confirmation') {
      subject = `Order Confirmed - ${order.order_number}`;
      html = baseHtml.replace('{{CONTENT}}', `
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="width: 60px; height: 60px; background: #22c55e; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
            <span style="color: white; font-size: 30px;">✓</span>
          </div>
          <h2 style="color: #333; margin: 0;">Thank you for your order!</h2>
          <p style="color: #666;">Hi ${customer.first_name}, we've received your order and it's being processed.</p>
          ${order.payment_method ? `<p style="color: #666; margin-top: 10px;"><strong>Payment Method:</strong> ${order.payment_method.replace(/_/g, ' ')}</p>` : ''}
          <p style="margin-top: 20px;">
            <a href="${appBaseUrl}/track-order" style="background: #3b82f6; color: white; padding: 12px 24px; border-radius: 5px; text-decoration: none; display: inline-block;">Track Your Order</a>
          </p>
          <p style="color: #888; font-size: 12px; margin-top: 10px;">Use order number: <strong>${order.order_number}</strong></p>
        </div>
      `);
    } else if (type === 'refund') {
      subject = `Refund Processed - ${order.order_number}`;
      html = baseHtml.replace('{{CONTENT}}', `
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="width: 60px; height: 60px; background: #f59e0b; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
            <span style="color: white; font-size: 30px;">↩</span>
          </div>
          <h2 style="color: #333; margin: 0;">Refund Processed</h2>
          <p style="color: #666;">Hi ${customer.first_name}, a refund has been processed for your order.</p>
          <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin-top: 20px; text-align: left;">
            <p style="margin: 5px 0;"><strong>Refund Amount:</strong> $${(refundAmount || 0).toFixed(2)}</p>
            ${refundReason ? `<p style="margin: 5px 0;"><strong>Reason:</strong> ${refundReason}</p>` : ''}
          </div>
          <p style="color: #666; margin-top: 15px; font-size: 14px;">Please allow 5-10 business days for the refund to appear in your account.</p>
        </div>
      `);
    } else if (type === 'shipping_label') {
      subject = `Your Order Has Shipped - ${order.order_number}`;
      html = baseHtml.replace('{{CONTENT}}', `
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="width: 60px; height: 60px; background: #3b82f6; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
            <span style="color: white; font-size: 30px;">📦</span>
          </div>
          <h2 style="color: #333; margin: 0;">Your Order Has Shipped!</h2>
          <p style="color: #666;">Hi ${customer.first_name}, great news! Your order is on its way.</p>
          <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin-top: 20px;">
            ${carrier ? `<p style="margin: 5px 0;"><strong>Carrier:</strong> ${carrier.toUpperCase()}</p>` : ''}
            ${trackingNumber ? `<p style="margin: 5px 0;"><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
          </div>
          ${trackingNumber && carrier ? `
            <p style="margin-top: 15px;">
              <a href="${getTrackingUrl(carrier, trackingNumber)}" style="background: #3b82f6; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; display: inline-block;">Track Your Package</a>
            </p>
          ` : ''}
        </div>
      `);
    } else {
      const statusLabels: Record<string, string> = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'processing': 'Processing',
        'shipped': 'Shipped',
        'delivered': 'Delivered',
        'canceled': 'Canceled',
        'refunded': 'Refunded',
      };
      const statusLabel = statusLabels[newStatus || order.status] || order.status;
      
      subject = `Order ${statusLabel} - ${order.order_number}`;
      html = baseHtml.replace('{{CONTENT}}', `
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #333; margin: 0;">Order Status Update</h2>
          <p style="color: #666;">Hi ${customer.first_name}, your order status has been updated:</p>
          <div style="background: #00b4ff; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin-top: 10px; font-weight: bold;">
            ${statusLabel}
          </div>
        </div>
      `);
    }

    console.log(`Sending email to ${customer.email}`);

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${store.name} <onboarding@resend.dev>`,
        to: [customer.email],
        subject,
        html,
      }),
    });

    const emailResult = await emailResponse.json();

    if (!emailResponse.ok) {
      console.warn("Email send failed (non-blocking):", emailResult);
      return new Response(JSON.stringify({ 
        success: true, 
        emailSent: false, 
        warning: emailResult.message || 'Email could not be sent. Verify your domain at resend.com/domains to send emails to customers.' 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Email sent successfully:", emailResult);

    return new Response(JSON.stringify({ success: true, emailSent: true, emailResult }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-order-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

function getTrackingUrl(carrier: string, trackingNumber: string): string {
  const urls: Record<string, string> = {
    fedex: `https://www.fedex.com/apps/fedextrack/?tracknumbers=${trackingNumber}`,
    ups: `https://www.ups.com/track?tracknum=${trackingNumber}`,
    usps: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
    dhl: `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`,
    aramex: `https://www.aramex.com/track/results?ShipmentNumber=${trackingNumber}`,
  };
  return urls[carrier.toLowerCase()] || '#';
}

serve(handler);
