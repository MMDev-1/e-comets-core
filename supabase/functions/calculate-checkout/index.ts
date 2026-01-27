// Server-side checkout calculation - single source of truth
// This function validates and recalculates all order totals server-side
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { logActivity, Actions, EntityTypes } from "../_shared/activity-log.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
}

interface CheckoutRequest {
  storeId: string;
  items: CartItem[];
  shippingMethodId?: string;
  discountCode?: string;
  currency?: string;
}

interface ProductData {
  id: string;
  name: string;
  price: number;
  compare_at_price?: number;
  is_active: boolean;
  quantity: number;
  track_quantity: boolean;
  allow_backorder: boolean;
}

interface VariantData {
  id: string;
  name: string;
  price?: number;
  is_active: boolean;
  quantity: number;
  product_id: string;
}

interface ShippingMethod {
  id: string;
  name: string;
  price: number;
  is_active: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json() as CheckoutRequest;
    const { storeId, items, shippingMethodId, discountCode, currency = 'USD' } = body;

    if (!storeId || !items || items.length === 0) {
      return new Response(JSON.stringify({ 
        error: 'Missing storeId or items',
        valid: false 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate store exists
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('id, name, settings')
      .eq('id', storeId)
      .single();

    if (storeError || !store) {
      return new Response(JSON.stringify({ 
        error: 'Store not found',
        valid: false 
      }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch all products and variants in one query
    const productIds = items.map(i => i.productId);
    const variantIds = items.filter(i => i.variantId).map(i => i.variantId!);

    const { data: products } = await supabase
      .from('products')
      .select('id, name, price, compare_at_price, is_active, quantity, track_quantity, allow_backorder')
      .eq('store_id', storeId)
      .in('id', productIds);

    const { data: variants } = variantIds.length > 0 
      ? await supabase
          .from('product_variants')
          .select('id, name, price, is_active, quantity, product_id')
          .in('id', variantIds)
      : { data: [] };

    const productsMap = new Map<string, ProductData>(
      (products || []).map(p => [p.id, p])
    );
    const variantsMap = new Map<string, VariantData>(
      (variants || []).map(v => [v.id, v])
    );

    // Calculate line items with server-side prices
    const lineItems: {
      productId: string;
      variantId?: string;
      name: string;
      quantity: number;
      unitPrice: number;
      total: number;
      error?: string;
    }[] = [];

    const errors: string[] = [];

    for (const item of items) {
      const product = productsMap.get(item.productId);
      
      if (!product) {
        errors.push(`Product ${item.productId} not found`);
        continue;
      }

      if (!product.is_active) {
        errors.push(`Product "${product.name}" is not available`);
        continue;
      }

      let unitPrice = product.price;
      let itemName = product.name;
      let availableQuantity = product.quantity;
      let trackQuantity = product.track_quantity;
      let allowBackorder = product.allow_backorder;

      // Check variant if specified
      if (item.variantId) {
        const variant = variantsMap.get(item.variantId);
        
        if (!variant) {
          errors.push(`Variant ${item.variantId} not found for product "${product.name}"`);
          continue;
        }

        if (!variant.is_active) {
          errors.push(`Variant "${variant.name}" for "${product.name}" is not available`);
          continue;
        }

        if (variant.product_id !== item.productId) {
          errors.push(`Variant "${variant.name}" does not belong to product "${product.name}"`);
          continue;
        }

        if (variant.price !== null && variant.price !== undefined) {
          unitPrice = variant.price;
        }
        availableQuantity = variant.quantity;
        itemName = `${product.name} - ${variant.name}`;
      }

      // Check stock
      if (trackQuantity && !allowBackorder && item.quantity > availableQuantity) {
        errors.push(`Only ${availableQuantity} units of "${itemName}" available (requested: ${item.quantity})`);
        continue;
      }

      lineItems.push({
        productId: item.productId,
        variantId: item.variantId,
        name: itemName,
        quantity: item.quantity,
        unitPrice,
        total: unitPrice * item.quantity,
      });
    }

    // Calculate subtotal
    const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);

    // Get shipping method
    let shippingAmount = 0;
    let shippingMethod: ShippingMethod | null = null;

    if (shippingMethodId) {
      const { data: shippingData } = await supabase
        .from('shipping_methods')
        .select('id, name, price, is_active')
        .eq('id', shippingMethodId)
        .eq('store_id', storeId)
        .single();

      if (shippingData && shippingData.is_active) {
        shippingMethod = shippingData;
        shippingAmount = shippingData.price || 0;
      } else if (shippingMethodId) {
        errors.push('Selected shipping method is not available');
      }
    }

    // Validate and apply discount code
    let discountAmount = 0;
    let discountInfo: { code: string; type: string; value: number } | null = null;

    if (discountCode) {
      const { data: discountResult } = await supabase
        .rpc('validate_discount_code', { 
          _store_id: storeId, 
          _code: discountCode 
        });

      if (discountResult?.valid) {
        discountInfo = {
          code: discountCode,
          type: discountResult.discount_type,
          value: discountResult.discount_value,
        };

        // Check minimum order
        if (discountResult.minimum_order && subtotal < discountResult.minimum_order) {
          errors.push(`Minimum order of ${discountResult.minimum_order} required for discount`);
        } else {
          // Calculate discount
          if (discountResult.discount_type === 'percentage') {
            discountAmount = subtotal * (discountResult.discount_value / 100);
          } else {
            discountAmount = Math.min(discountResult.discount_value, subtotal);
          }
        }
      } else if (discountResult?.error) {
        errors.push(discountResult.error);
      }
    }

    // Calculate totals
    const taxAmount = 0; // Can be extended for tax calculation
    const total = Math.max(0, subtotal + shippingAmount + taxAmount - discountAmount);

    // Return calculated checkout
    return new Response(JSON.stringify({
      valid: errors.length === 0,
      errors,
      calculation: {
        lineItems,
        subtotal,
        shippingAmount,
        shippingMethod: shippingMethod ? {
          id: shippingMethod.id,
          name: shippingMethod.name,
        } : null,
        discountAmount,
        discountInfo,
        taxAmount,
        total,
        currency,
      },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Checkout calculation error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Calculation failed',
      valid: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
