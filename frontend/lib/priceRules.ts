import { api } from '@/lib/api';

interface PriceRule {
  id: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  applies_to: 'all' | 'category' | 'product';
  category_ids: string[];
  product_ids: string[];
  min_quantity: number;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
}

interface Product {
  id: string;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
}

export interface AppliedPrice {
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  hasDiscount: boolean;
  ruleApplied: string | null;
}

// Cache for price rules by store
const rulesCache: Map<string, { rules: PriceRule[]; expiry: number }> = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function fetchPriceRules(storeId: string): Promise<PriceRule[]> {
  const cached = rulesCache.get(storeId);
  if (cached && cached.expiry > Date.now()) {
    return cached.rules;
  }

  let rules: PriceRule[];
  try {
    rules = await api.get<PriceRule[]>(`/storefront/${storeId}/price-rules`);
  } catch (error) {
    console.error('Error fetching price rules:', error);
    return [];
  }
  rulesCache.set(storeId, { rules, expiry: Date.now() + CACHE_DURATION });
  return rules;
}

export function applyPriceRule(
  product: Product,
  rules: PriceRule[],
  quantity: number = 1
): AppliedPrice {
  const originalPrice = product.price;
  
  // Find applicable rule (first matching rule by priority)
  const applicableRule = rules.find(rule => {
    // Check quantity requirement
    if (rule.min_quantity > quantity) return false;
    
    // Check if rule applies to this product
    if (rule.applies_to === 'all') return true;
    if (rule.applies_to === 'product' && rule.product_ids.includes(product.id)) return true;
    if (rule.applies_to === 'category' && product.category_id && rule.category_ids.includes(product.category_id)) return true;
    
    return false;
  });

  if (!applicableRule) {
    // No catalog rule applies, check if product has manual compare_at_price
    if (product.compare_at_price && product.compare_at_price > product.price) {
      const discount = Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100);
      return {
        originalPrice: product.compare_at_price,
        discountedPrice: product.price,
        discount,
        hasDiscount: true,
        ruleApplied: null,
      };
    }
    
    return {
      originalPrice,
      discountedPrice: originalPrice,
      discount: 0,
      hasDiscount: false,
      ruleApplied: null,
    };
  }

  // Calculate discounted price
  let discountedPrice: number;
  let discountPercent: number;
  
  if (applicableRule.discount_type === 'percentage') {
    discountedPrice = originalPrice * (1 - applicableRule.discount_value / 100);
    discountPercent = applicableRule.discount_value;
  } else {
    discountedPrice = Math.max(0, originalPrice - applicableRule.discount_value);
    discountPercent = Math.round((applicableRule.discount_value / originalPrice) * 100);
  }

  return {
    originalPrice,
    discountedPrice: Math.round(discountedPrice * 100) / 100,
    discount: discountPercent,
    hasDiscount: true,
    ruleApplied: applicableRule.id,
  };
}

export function clearPriceRulesCache(storeId?: string) {
  if (storeId) {
    rulesCache.delete(storeId);
  } else {
    rulesCache.clear();
  }
}
