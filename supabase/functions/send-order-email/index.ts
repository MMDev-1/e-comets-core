import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OrderEmailRequest {
  orderId: string;
  type: 'confirmation' | 'status_update' | 'paid' | 'invoice' | 'refund' | 'partial_refund' | 'shipping_label' | 'return_initiated' | 'return_approved' | 'return_completed' | 'canceled' | 'delivered';
  newStatus?: string;
  refundAmount?: number;
  refundReason?: string;
  trackingNumber?: string;
  carrier?: string;
  returnReason?: string;
  invoiceNumber?: string;
}

// Helper to format currency
function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    'USD': '$', 'EUR': '€', 'GBP': '£', 'AED': 'AED ', 'SAR': 'SAR ', 'KWD': 'KWD ', 'QAR': 'QAR ', 'BHD': 'BHD ', 'OMR': 'OMR '
  };
  return `${symbols[currency] || '$'}${amount.toFixed(2)}`;
}

// Helper for tracking URLs
function getTrackingUrl(carrier: string, trackingNumber: string): string {
  const urls: Record<string, string> = {
    fedex: `https://www.fedex.com/apps/fedextrack/?tracknumbers=${trackingNumber}`,
    ups: `https://www.ups.com/track?tracknum=${trackingNumber}`,
    usps: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
    dhl: `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`,
    aramex: `https://www.aramex.com/track/results?ShipmentNumber=${trackingNumber}`,
    smsa: `https://www.smsaexpress.com/trackingdetails?tracknumbers=${trackingNumber}`,
  };
  return urls[carrier.toLowerCase()] || '#';
}

// Base email template wrapper
function getEmailTemplate(storeName: string, content: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Update</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); padding: 32px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">${storeName}</h1>
            </td>
          </tr>

          ${content}

          <!-- Footer -->
          <tr>
            <td style="background: #f9fafb; padding: 24px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px; color: #6b7280; font-size: 14px;">Thank you for shopping with ${storeName}!</p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">Powered by <strong style="color: #3b82f6;">E-COMETS</strong></p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Icon component helper
function getIconSection(emoji: string, gradient: string): string {
  return `
  <tr>
    <td style="padding: 40px 40px 24px; text-align: center;">
      <div style="width: 72px; height: 72px; background: linear-gradient(135deg, ${gradient}); border-radius: 50%; margin: 0 auto; display: inline-block;">
        <span style="color: white; font-size: 36px; line-height: 72px; display: block;">${emoji}</span>
      </div>`;
}

// CTA Button helper
function getCtaButton(url: string, text: string, gradient: string = '#3b82f6 0%, #2563eb 100%'): string {
  return `
  <tr>
    <td style="padding: 0 40px 40px; text-align: center;">
      <a href="${url}" style="display: inline-block; background: linear-gradient(135deg, ${gradient}); color: #ffffff; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 14px 0 rgba(59, 130, 246, 0.4);">${text}</a>
    </td>
  </tr>`;
}

// Order summary section
function getOrderSummary(order: any, orderItems: any[], currency: string): string {
  const itemsHtml = (orderItems || []).map((item: any) => `
    <tr>
      <td style="padding: 16px 12px; border-bottom: 1px solid #e5e7eb;">
        <p style="margin: 0; font-weight: 600; color: #111827; font-size: 14px;">${item.name}</p>
        ${item.sku ? `<p style="margin: 4px 0 0; font-size: 12px; color: #6b7280;">SKU: ${item.sku}</p>` : ''}
      </td>
      <td style="padding: 16px 12px; border-bottom: 1px solid #e5e7eb; text-align: center; color: #4b5563; font-size: 14px;">×${item.quantity}</td>
      <td style="padding: 16px 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600; color: #111827; font-size: 14px;">${formatCurrency(item.total, currency)}</td>
    </tr>
  `).join('');

  return `
  <tr>
    <td style="padding: 0 40px 24px;">
      <h3 style="margin: 0 0 16px; color: #111827; font-size: 16px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Order Summary</h3>
      <table role="presentation" style="width: 100%; border-collapse: collapse; background: #fafafa; border-radius: 8px; overflow: hidden;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 12px; text-align: left; font-size: 12px; color: #6b7280; font-weight: 600; text-transform: uppercase;">Item</th>
            <th style="padding: 12px; text-align: center; font-size: 12px; color: #6b7280; font-weight: 600; text-transform: uppercase;">Qty</th>
            <th style="padding: 12px; text-align: right; font-size: 12px; color: #6b7280; font-weight: 600; text-transform: uppercase;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding: 0 40px 32px;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Subtotal</td>
          <td style="padding: 8px 0; text-align: right; color: #374151; font-size: 14px;">${formatCurrency(order.subtotal, currency)}</td>
        </tr>
        ${order.shipping_amount ? `
        <tr>
          <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Shipping</td>
          <td style="padding: 8px 0; text-align: right; color: #374151; font-size: 14px;">${formatCurrency(order.shipping_amount, currency)}</td>
        </tr>
        ` : ''}
        ${order.discount_amount ? `
        <tr>
          <td style="padding: 8px 0; color: #059669; font-size: 14px;">Discount</td>
          <td style="padding: 8px 0; text-align: right; color: #059669; font-size: 14px;">-${formatCurrency(order.discount_amount, currency)}</td>
        </tr>
        ` : ''}
        ${order.tax_amount ? `
        <tr>
          <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Tax</td>
          <td style="padding: 8px 0; text-align: right; color: #374151; font-size: 14px;">${formatCurrency(order.tax_amount, currency)}</td>
        </tr>
        ` : ''}
        <tr>
          <td colspan="2" style="padding: 12px 0 0; border-top: 2px solid #e5e7eb;"></td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #111827; font-size: 18px; font-weight: 700;">Total</td>
          <td style="padding: 4px 0; text-align: right; color: #111827; font-size: 18px; font-weight: 700;">${formatCurrency(order.total, currency)}</td>
        </tr>
      </table>
    </td>
  </tr>`;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, type, newStatus, refundAmount, refundReason, trackingNumber, carrier, returnReason, invoiceNumber }: OrderEmailRequest = await req.json();
    
    console.log(`Processing ${type} email for order ${orderId}`);

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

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
    const currency = order.currency || 'USD';

    // Get email from customer record OR from shipping address (for guest checkout)
    let customerEmail: string | null = customer?.email || null;
    let customerFirstName: string = customer?.first_name || 'Customer';
    
    if (!customerEmail && order.shipping_address) {
      const shippingAddr = order.shipping_address as Record<string, unknown>;
      customerEmail = (shippingAddr.email as string) || null;
      customerFirstName = (shippingAddr.first_name as string) || 'Customer';
    }

    if (!customerEmail) {
      console.log("No customer email available - skipping email notification");
      return new Response(JSON.stringify({ 
        success: true, 
        emailSent: false, 
        reason: 'No customer email available' 
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Format shipping address
    const shippingAddr = order.shipping_address as Record<string, unknown> || {};
    const shippingAddressHtml = `
      <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.6;">
        ${shippingAddr.first_name || ''} ${shippingAddr.last_name || ''}<br>
        ${shippingAddr.address || shippingAddr.address_line1 || ''}<br>
        ${shippingAddr.city || ''}${shippingAddr.state ? ', ' + shippingAddr.state : ''} ${shippingAddr.postal_code || ''}<br>
        ${shippingAddr.country || ''}<br>
        ${shippingAddr.phone ? 'Phone: ' + shippingAddr.phone : ''}
      </p>
    `;

    // Payment method labels
    const paymentMethodLabels: Record<string, string> = {
      'cod': 'Cash on Delivery',
      'cash_on_delivery': 'Cash on Delivery',
      'bank_transfer': 'Bank Transfer',
      'credit_card': 'Credit Card',
      'stripe': 'Credit Card (Stripe)',
    };
    const paymentLabel = paymentMethodLabels[order.payment_method || ''] || order.payment_method || 'N/A';

    // Build URLs
    const baseUrl = Deno.env.get("PUBLIC_SITE_URL") || `https://${store.slug}.ecomets.com`;
    const trackingUrl = `${baseUrl}/store/${store.slug}/track-order/${order.order_number}`;

    let subject: string;
    let content: string;

    switch (type) {
      case 'confirmation':
        subject = `Order Confirmed - ${order.order_number}`;
        content = `
          ${getIconSection('✓', '#10b981 0%, #059669 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Order Confirmed!</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, thank you for your order.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <div style="display: inline-block; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 12px 24px;">
              <p style="margin: 0; font-size: 12px; color: #0369a1; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Order Number</p>
              <p style="margin: 4px 0 0; font-size: 18px; color: #0c4a6e; font-weight: 700;">${order.order_number}</p>
            </div>
          </td>
        </tr>
        ${getOrderSummary(order, orderItems || [], currency)}
        <tr>
          <td style="padding: 0 40px 32px;">
            <table role="presentation" style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="width: 50%; vertical-align: top; padding-right: 16px;">
                  <h4 style="margin: 0 0 12px; color: #111827; font-size: 14px; font-weight: 600;">Shipping Address</h4>
                  ${shippingAddressHtml}
                </td>
                <td style="width: 50%; vertical-align: top; padding-left: 16px;">
                  <h4 style="margin: 0 0 12px; color: #111827; font-size: 14px; font-weight: 600;">Payment Method</h4>
                  <p style="margin: 0; color: #4b5563; font-size: 14px;">${paymentLabel}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        ${getCtaButton(trackingUrl, 'Track Your Order →')}
        `;
        break;

      case 'paid':
        subject = `Payment Received - ${order.order_number}`;
        content = `
          ${getIconSection('💳', '#10b981 0%, #059669 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Payment Received!</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, we've received your payment.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 12px; padding: 24px; text-align: center;">
              <p style="margin: 0 0 8px; font-size: 14px; color: #047857;">Amount Paid</p>
              <p style="margin: 0; font-size: 32px; font-weight: 700; color: #065f46;">${formatCurrency(order.total, currency)}</p>
              <p style="margin: 12px 0 0; font-size: 14px; color: #047857;">Order #${order.order_number}</p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Your order is now being prepared and will be shipped soon.</p>
          </td>
        </tr>
        ${getCtaButton(trackingUrl, 'Track Your Order →')}
        `;
        break;

      case 'invoice':
        const invoiceNum = invoiceNumber || `INV-${order.order_number}`;
        subject = `Invoice ${invoiceNum} - ${store.name}`;
        content = `
          ${getIconSection('📄', '#3b82f6 0%, #2563eb 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Your Invoice</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, here's your invoice for order #${order.order_number}.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 24px;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;">
                    <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Invoice Number</p>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #1e293b;">${invoiceNum}</p>
                  </td>
                  <td style="padding: 8px 0; text-align: right;">
                    <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Date</p>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #1e293b;">${new Date(order.paid_at || order.created_at).toLocaleDateString()}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;">
                    <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Payment Method</p>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #1e293b;">${paymentLabel}</p>
                  </td>
                  <td style="padding: 8px 0; text-align: right;">
                    <p style="margin: 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Status</p>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #059669;">Paid</p>
                  </td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
        ${getOrderSummary(order, orderItems || [], currency)}
        <tr>
          <td style="padding: 0 40px 32px;">
            <table role="presentation" style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="width: 50%; vertical-align: top; padding-right: 16px;">
                  <h4 style="margin: 0 0 12px; color: #111827; font-size: 14px; font-weight: 600;">Billed To</h4>
                  ${shippingAddressHtml}
                </td>
                <td style="width: 50%; vertical-align: top; padding-left: 16px;">
                  <h4 style="margin: 0 0 12px; color: #111827; font-size: 14px; font-weight: 600;">From</h4>
                  <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.6;">${store.name}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        `;
        break;

      case 'shipping_label':
        subject = `Your Order Has Shipped - ${order.order_number}`;
        content = `
          ${getIconSection('📦', '#8b5cf6 0%, #7c3aed 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Your Order Has Shipped!</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, great news! Your order is on its way.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #ede9fe; border: 1px solid #c4b5fd; border-radius: 12px; padding: 24px;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="color: #5b21b6; font-size: 14px; padding: 4px 0;">Order Number</td>
                  <td style="color: #5b21b6; font-size: 14px; font-weight: 600; text-align: right;">${order.order_number}</td>
                </tr>
                ${carrier ? `
                <tr>
                  <td style="color: #5b21b6; font-size: 14px; padding: 4px 0;">Carrier</td>
                  <td style="color: #5b21b6; font-size: 14px; font-weight: 600; text-align: right;">${carrier.toUpperCase()}</td>
                </tr>
                ` : ''}
                ${trackingNumber ? `
                <tr>
                  <td style="color: #5b21b6; font-size: 14px; padding: 4px 0;">Tracking Number</td>
                  <td style="color: #5b21b6; font-size: 14px; font-weight: 600; text-align: right;">${trackingNumber}</td>
                </tr>
                ` : ''}
              </table>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 24px;">
            <h4 style="margin: 0 0 12px; color: #111827; font-size: 14px; font-weight: 600;">Shipping To</h4>
            ${shippingAddressHtml}
          </td>
        </tr>
        ${trackingNumber && carrier ? getCtaButton(getTrackingUrl(carrier, trackingNumber), 'Track Your Package →', '#8b5cf6 0%, #7c3aed 100%') : getCtaButton(trackingUrl, 'View Order Details →')}
        `;
        break;

      case 'delivered':
        subject = `Order Delivered - ${order.order_number}`;
        content = `
          ${getIconSection('🎉', '#10b981 0%, #059669 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Order Delivered!</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, your order has been delivered.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <div style="background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 12px; padding: 24px;">
              <p style="margin: 0; font-size: 16px; color: #047857;">Order <strong>#${order.order_number}</strong> was successfully delivered.</p>
              <p style="margin: 16px 0 0; font-size: 14px; color: #059669;">We hope you enjoy your purchase!</p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Have any questions about your order? Don't hesitate to contact us.</p>
          </td>
        </tr>
        ${getCtaButton(trackingUrl, 'View Order Details →')}
        `;
        break;

      case 'refund':
      case 'partial_refund':
        const isPartial = type === 'partial_refund';
        const refundAmt = refundAmount || order.refund_amount || order.total;
        subject = `${isPartial ? 'Partial ' : ''}Refund Processed - ${order.order_number}`;
        content = `
          ${getIconSection('↩', '#f59e0b 0%, #d97706 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">${isPartial ? 'Partial ' : ''}Refund Processed</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, a refund has been processed for your order.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 12px; padding: 24px;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 4px 0;">Order Number</td>
                  <td style="color: #92400e; font-size: 14px; font-weight: 600; text-align: right;">${order.order_number}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 4px 0;">Original Amount</td>
                  <td style="color: #92400e; font-size: 14px; font-weight: 600; text-align: right;">${formatCurrency(order.total, currency)}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 4px 0;">Refund Amount</td>
                  <td style="color: #92400e; font-size: 20px; font-weight: 700; text-align: right;">${formatCurrency(refundAmt, currency)}</td>
                </tr>
                ${refundReason ? `
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 8px 0 0;" colspan="2">
                    <strong>Reason:</strong> ${refundReason}
                  </td>
                </tr>
                ` : ''}
              </table>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Please allow 5-10 business days for the refund to appear in your account.</p>
          </td>
        </tr>
        `;
        break;

      case 'canceled':
        subject = `Order Canceled - ${order.order_number}`;
        content = `
          ${getIconSection('✕', '#ef4444 0%, #dc2626 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Order Canceled</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, your order has been canceled.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 24px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #991b1b;">Order <strong>#${order.order_number}</strong> has been canceled.</p>
              ${order.notes ? `<p style="margin: 12px 0 0; font-size: 14px; color: #b91c1c;">Reason: ${order.notes}</p>` : ''}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">If you were charged, a refund will be processed within 5-10 business days.</p>
          </td>
        </tr>
        `;
        break;

      case 'return_initiated':
        subject = `Return Request Received - ${order.order_number}`;
        content = `
          ${getIconSection('📋', '#f59e0b 0%, #d97706 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Return Request Received</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, we've received your return request.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 12px; padding: 24px;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 4px 0;">Order Number</td>
                  <td style="color: #92400e; font-size: 14px; font-weight: 600; text-align: right;">${order.order_number}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 4px 0;">Status</td>
                  <td style="color: #92400e; font-size: 14px; font-weight: 600; text-align: right;">Under Review</td>
                </tr>
                ${returnReason ? `
                <tr>
                  <td style="color: #92400e; font-size: 14px; padding: 8px 0 0;" colspan="2">
                    <strong>Reason:</strong> ${returnReason}
                  </td>
                </tr>
                ` : ''}
              </table>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">We'll review your request and get back to you within 1-2 business days.</p>
          </td>
        </tr>
        ${getCtaButton(trackingUrl, 'View Order Details →')}
        `;
        break;

      case 'return_approved':
        subject = `Return Approved - ${order.order_number}`;
        content = `
          ${getIconSection('✓', '#10b981 0%, #059669 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Return Approved!</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, your return request has been approved.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 12px; padding: 24px;">
              <h4 style="margin: 0 0 16px; color: #065f46; font-size: 16px; font-weight: 600;">Return Instructions</h4>
              <ol style="margin: 0; padding-left: 20px; color: #047857; font-size: 14px; line-height: 1.8;">
                <li>Pack items securely in original packaging</li>
                <li>Include your order number on the package</li>
                <li>Ship within 14 days of approval</li>
                <li>Keep your tracking number for reference</li>
              </ol>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Once we receive your return, refund will be processed within 5-7 business days.</p>
          </td>
        </tr>
        `;
        break;

      case 'return_completed':
        subject = `Return Completed - ${order.order_number}`;
        content = `
          ${getIconSection('✓', '#10b981 0%, #059669 100%')}
            <h2 style="margin: 24px 0 8px; color: #111827; font-size: 28px; font-weight: 700;">Return Completed</h2>
            <p style="margin: 0; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, your return has been processed.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px;">
            <div style="background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 12px; padding: 24px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #047857;">We've received your return for order <strong>#${order.order_number}</strong></p>
              <p style="margin: 16px 0 0; font-size: 24px; font-weight: 700; color: #065f46;">${formatCurrency(refundAmount || order.total, currency)}</p>
              <p style="margin: 8px 0 0; font-size: 14px; color: #059669;">Refund amount</p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 40px 32px; text-align: center;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">The refund will appear in your account within 5-10 business days.</p>
          </td>
        </tr>
        `;
        break;

      default: // status_update
        const statusLabels: Record<string, string> = {
          'pending': 'Pending',
          'confirmed': 'Confirmed',
          'processing': 'Processing',
          'packed': 'Packed',
          'shipped': 'Shipped',
          'out_for_delivery': 'Out for Delivery',
          'delivered': 'Delivered',
          'canceled': 'Canceled',
          'refunded': 'Refunded',
          'on_hold': 'On Hold',
        };
        const statusColors: Record<string, string> = {
          'pending': '#f59e0b',
          'confirmed': '#10b981',
          'processing': '#3b82f6',
          'packed': '#6366f1',
          'shipped': '#8b5cf6',
          'out_for_delivery': '#ec4899',
          'delivered': '#059669',
          'canceled': '#ef4444',
          'refunded': '#f59e0b',
          'on_hold': '#6b7280',
        };
        const statusLabel = statusLabels[newStatus || order.status] || (newStatus || order.status);
        const statusColor = statusColors[newStatus || order.status] || '#3b82f6';
        
        subject = `Order ${statusLabel} - ${order.order_number}`;
        content = `
          <tr>
            <td style="padding: 40px 40px 24px; text-align: center;">
              <h2 style="margin: 0 0 16px; color: #111827; font-size: 28px; font-weight: 700;">Order Status Update</h2>
              <p style="margin: 0 0 24px; color: #6b7280; font-size: 16px;">Hi ${customerFirstName}, your order status has been updated:</p>
              <div style="display: inline-block; background: ${statusColor}; color: white; padding: 12px 32px; border-radius: 24px; font-weight: 700; font-size: 16px; text-transform: uppercase; letter-spacing: 1px;">
                ${statusLabel}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 40px 32px; text-align: center;">
              <p style="margin: 0; color: #6b7280; font-size: 14px;">Order Number: <strong style="color: #111827;">${order.order_number}</strong></p>
            </td>
          </tr>
          ${getCtaButton(trackingUrl, 'View Order Details →')}
        `;
        break;
    }

    const html = getEmailTemplate(store.name, content);

    console.log(`Sending ${type} email to ${customerEmail}`);

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${store.name} <noreply@send.e-comets.com>`,
        to: [customerEmail],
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
        warning: emailResult.message || 'Email could not be sent. Verify your domain at resend.com/domains.' 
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

serve(handler);
