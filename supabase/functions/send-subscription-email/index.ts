import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SubscriptionEmailRequest {
  type: 'approved' | 'rejected';
  merchantEmail: string;
  storeName: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  adminNotes?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      type, 
      merchantEmail, 
      storeName, 
      invoiceNumber, 
      amount, 
      currency,
      adminNotes 
    }: SubscriptionEmailRequest = await req.json();

    console.log(`Sending ${type} subscription email to:`, merchantEmail);

    let subject: string;
    let htmlContent: string;

    if (type === 'approved') {
      subject = `✅ Payment Approved - Your ${storeName} subscription is now active!`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
            .success-badge { background: #d1fae5; color: #065f46; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: 600; }
            .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .detail-row:last-child { border-bottom: none; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">🎉 Payment Approved!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">Your subscription is now active</p>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>Great news! Your payment for <strong>${storeName}</strong> has been verified and approved.</p>
              
              <div class="details">
                <div class="detail-row">
                  <span>Invoice</span>
                  <strong>${invoiceNumber}</strong>
                </div>
                <div class="detail-row">
                  <span>Amount</span>
                  <strong>$${amount} ${currency}</strong>
                </div>
                <div class="detail-row">
                  <span>Status</span>
                  <span class="success-badge">✅ Active</span>
                </div>
              </div>

              ${adminNotes ? `<p><strong>Note from admin:</strong> ${adminNotes}</p>` : ''}

              <p>Your store is now fully activated with all premium features. Thank you for your subscription!</p>
              
              <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>The Ecomets Team</strong>
              </p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Ecomets Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else {
      subject = `⚠️ Payment Verification Issue - ${storeName}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; }
            .warning-badge { background: #fef3c7; color: #92400e; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: 600; }
            .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .detail-row:last-child { border-bottom: none; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
            .cta-button { background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">⚠️ Payment Issue</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">We couldn't verify your payment</p>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>We were unable to verify your payment for <strong>${storeName}</strong>. Please review the details below and try again.</p>
              
              <div class="details">
                <div class="detail-row">
                  <span>Invoice</span>
                  <strong>${invoiceNumber}</strong>
                </div>
                <div class="detail-row">
                  <span>Amount</span>
                  <strong>$${amount} ${currency}</strong>
                </div>
                <div class="detail-row">
                  <span>Status</span>
                  <span class="warning-badge">⚠️ Needs Attention</span>
                </div>
              </div>

              ${adminNotes ? `
                <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <strong>Reason:</strong> ${adminNotes}
                </div>
              ` : ''}

              <p>Please ensure your payment details are correct and submit a new payment reference. Common issues include:</p>
              <ul>
                <li>Incorrect transaction reference number</li>
                <li>Payment amount doesn't match</li>
                <li>Payment not yet received by our account</li>
              </ul>

              <p>If you believe this is an error, please contact our support team.</p>
              
              <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>The Ecomets Team</strong>
              </p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Ecomets Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Ecomets <onboarding@resend.dev>",
        to: [merchantEmail],
        subject: subject,
        html: htmlContent,
      }),
    });

    const responseData = await emailResponse.json();

    if (!emailResponse.ok) {
      throw new Error(responseData.message || "Failed to send email");
    }

    console.log("Subscription email sent successfully:", responseData);

    return new Response(JSON.stringify({ success: true, data: responseData }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending subscription email:", error);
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
