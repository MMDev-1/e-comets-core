// WhatsApp Notification Utility for Merchants
// Sends order notifications via WhatsApp based on store settings

interface OrderDetails {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  region: string;
  total: number;
  currency?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  paymentMethod: string;
  notes?: string;
}

interface StoreSettings {
  whatsappNumber?: string;
  whatsappTemplates?: {
    confirmed?: string;
  };
  notifications?: {
    orderReceived?: boolean;
  };
}

// Default template for order notifications
const DEFAULT_ORDER_TEMPLATE = `🛒 *New Order Received!*

📦 *Order:* {{order_number}}

👤 *Customer:* {{customer_name}}
📱 *Phone:* {{customer_phone}}
📍 *Address:* {{customer_address}}, {{customer_region}}

🛍️ *Items:*
{{items_list}}

💰 *Total:* {{total}} {{currency}}
💳 *Payment:* {{payment_method}}

{{notes}}

---
Manage this order in your dashboard.`;

function formatItemsList(items: OrderDetails['items']): string {
  return items.map(item => 
    `• ${item.name} × ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`
  ).join('\n');
}

function parseTemplate(template: string, data: Record<string, string>): string {
  let result = template;
  Object.entries(data).forEach(([key, value]) => {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
  });
  return result;
}

export function generateMerchantOrderNotification(
  order: OrderDetails,
  storeSettings?: StoreSettings
): string {
  const template = storeSettings?.whatsappTemplates?.confirmed || DEFAULT_ORDER_TEMPLATE;
  
  const data: Record<string, string> = {
    order_number: order.orderNumber,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    customer_address: order.customerAddress,
    customer_region: order.region,
    total: order.total.toFixed(2),
    currency: order.currency || 'USD',
    payment_method: order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod,
    items_list: formatItemsList(order.items),
    notes: order.notes ? `📝 *Notes:* ${order.notes}` : '',
  };
  
  return parseTemplate(template, data);
}

export function getMerchantWhatsAppUrl(
  order: OrderDetails,
  storeSettings?: StoreSettings
): string | null {
  const whatsappNumber = storeSettings?.whatsappNumber;
  
  if (!whatsappNumber) {
    return null;
  }
  
  // Clean the phone number (remove spaces, dashes, etc.)
  const cleanNumber = whatsappNumber.replace(/[\s\-\(\)]/g, '');
  
  const message = generateMerchantOrderNotification(order, storeSettings);
  const encodedMessage = encodeURIComponent(message);
  
  return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
}

export function shouldSendWhatsAppNotification(storeSettings?: StoreSettings): boolean {
  // Check if WhatsApp notifications are enabled and phone number exists
  const hasNumber = !!storeSettings?.whatsappNumber;
  const isEnabled = storeSettings?.notifications?.orderReceived !== false; // Default to true
  
  return hasNumber && isEnabled;
}

// Send notification via opening a new tab (client-side approach)
export function sendMerchantWhatsAppNotification(
  order: OrderDetails,
  storeSettings?: StoreSettings
): boolean {
  if (!shouldSendWhatsAppNotification(storeSettings)) {
    console.log('WhatsApp notification disabled or no number configured');
    return false;
  }
  
  const url = getMerchantWhatsAppUrl(order, storeSettings);
  
  if (!url) {
    console.log('Could not generate WhatsApp URL');
    return false;
  }
  
  // Open WhatsApp in a new tab (for client-side notification)
  // This is called server-side typically, but can be used client-side
  console.log('WhatsApp notification URL generated:', url);
  return true;
}
