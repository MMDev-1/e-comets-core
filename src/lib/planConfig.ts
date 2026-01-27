// Centralized Plan Configuration - Single Source of Truth
// All plan features, limits, and pricing are defined here

export type PlanId = 'starter' | 'grow' | 'business' | 'enterprise';

export interface PlanFeature {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'products' | 'marketing' | 'advanced' | 'support';
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  price: number;
  priceLabel: string;
  description: string;
  tagline?: string;
  popular?: boolean;
  standoutFeatures?: string[];
  limits: {
    stores: number; // -1 = unlimited
    products: number; // -1 = unlimited
    staff: number;
    aiRequestsPerMonth: number;
    pageBuilderSections: number;
    savedVersions: number;
  };
  features: {
    // Core
    allThemes: boolean;
    basicAnalytics: boolean;
    emailSupport: boolean;
    
    // Products & Catalog
    unlimitedProducts: boolean;
    productVariants: boolean;
    inventoryTracking: boolean;
    catalogPriceRules: boolean;
    bulkImport: boolean;
    
    // Marketing
    promoBanners: boolean;
    discountCodes: boolean;
    newsletter: boolean;
    seoTools: boolean;
    facebookPixel: boolean;
    
    // Advanced
    aiFeatures: boolean;
    customDomain: boolean;
    whiteLabel: boolean;
    apiAccess: boolean;
    advancedPageBuilder: boolean;
    staffAccess: boolean;
    webhooks: boolean;
    
    // Support
    prioritySupport: boolean;
    dedicatedManager: boolean;
    slaGuarantee: boolean;
  };
}

// Complete plan definitions
export const PLANS: Record<PlanId, PlanConfig> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 29,
    priceLabel: '$29/mo',
    description: 'For solo entrepreneurs',
    tagline: 'Get started selling online',
    standoutFeatures: [
      '1 online store',
      '100 products',
      'All 7 industry themes',
      'Basic analytics',
      'Email support',
    ],
    limits: {
      stores: 1,
      products: 100,
      staff: 1,
      aiRequestsPerMonth: 10,
      pageBuilderSections: 10,
      savedVersions: 5,
    },
    features: {
      // Core
      allThemes: true,
      basicAnalytics: true,
      emailSupport: true,
      
      // Products
      unlimitedProducts: false,
      productVariants: true,
      inventoryTracking: true,
      catalogPriceRules: false,
      bulkImport: false,
      
      // Marketing
      promoBanners: true,
      discountCodes: true,
      newsletter: true,
      seoTools: true,
      facebookPixel: false,
      
      // Advanced
      aiFeatures: false,
      customDomain: false,
      whiteLabel: false,
      apiAccess: false,
      advancedPageBuilder: false,
      staffAccess: false,
      webhooks: false,
      
      // Support
      prioritySupport: false,
      dedicatedManager: false,
      slaGuarantee: false,
    },
  },
  
  grow: {
    id: 'grow',
    name: 'Grow',
    price: 79,
    priceLabel: '$79/mo',
    description: 'For growing businesses',
    tagline: 'Scale with powerful tools',
    popular: true,
    standoutFeatures: [
      '1 online store',
      'Unlimited products',
      'AI content generation',
      'Custom domain',
      'Priority support',
    ],
    limits: {
      stores: 1,
      products: -1,
      staff: 5,
      aiRequestsPerMonth: 200,
      pageBuilderSections: 25,
      savedVersions: 15,
    },
    features: {
      // Core
      allThemes: true,
      basicAnalytics: true,
      emailSupport: true,
      
      // Products
      unlimitedProducts: true,
      productVariants: true,
      inventoryTracking: true,
      catalogPriceRules: true,
      bulkImport: true,
      
      // Marketing
      promoBanners: true,
      discountCodes: true,
      newsletter: true,
      seoTools: true,
      facebookPixel: true,
      
      // Advanced
      aiFeatures: true,
      customDomain: true,
      whiteLabel: false,
      apiAccess: false,
      advancedPageBuilder: true,
      staffAccess: true,
      webhooks: true,
      
      // Support
      prioritySupport: true,
      dedicatedManager: false,
      slaGuarantee: false,
    },
  },
  
  business: {
    id: 'business',
    name: 'Business',
    price: 299,
    priceLabel: '$299/mo',
    description: 'For established brands',
    tagline: 'Enterprise-grade features',
    standoutFeatures: [
      '1 online store',
      'Unlimited products',
      'White label branding',
      'Full API access',
      'Dedicated account manager',
    ],
    limits: {
      stores: 1,
      products: -1,
      staff: 20,
      aiRequestsPerMonth: 1000,
      pageBuilderSections: 50,
      savedVersions: 50,
    },
    features: {
      // Core
      allThemes: true,
      basicAnalytics: true,
      emailSupport: true,
      
      // Products
      unlimitedProducts: true,
      productVariants: true,
      inventoryTracking: true,
      catalogPriceRules: true,
      bulkImport: true,
      
      // Marketing
      promoBanners: true,
      discountCodes: true,
      newsletter: true,
      seoTools: true,
      facebookPixel: true,
      
      // Advanced
      aiFeatures: true,
      customDomain: true,
      whiteLabel: true,
      apiAccess: true,
      advancedPageBuilder: true,
      staffAccess: true,
      webhooks: true,
      
      // Support
      prioritySupport: true,
      dedicatedManager: true,
      slaGuarantee: false,
    },
  },
  
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 0,
    priceLabel: 'Custom',
    description: 'Custom solutions',
    tagline: 'Tailored for your needs',
    standoutFeatures: [
      'Multiple stores',
      'Everything in Business',
      'SLA guarantee',
      'Custom integrations',
      'Dedicated support team',
    ],
    limits: {
      stores: -1,
      products: -1,
      staff: -1,
      aiRequestsPerMonth: -1,
      pageBuilderSections: -1,
      savedVersions: -1,
    },
    features: {
      // Core
      allThemes: true,
      basicAnalytics: true,
      emailSupport: true,
      
      // Products
      unlimitedProducts: true,
      productVariants: true,
      inventoryTracking: true,
      catalogPriceRules: true,
      bulkImport: true,
      
      // Marketing
      promoBanners: true,
      discountCodes: true,
      newsletter: true,
      seoTools: true,
      facebookPixel: true,
      
      // Advanced
      aiFeatures: true,
      customDomain: true,
      whiteLabel: true,
      apiAccess: true,
      advancedPageBuilder: true,
      staffAccess: true,
      webhooks: true,
      
      // Support
      prioritySupport: true,
      dedicatedManager: true,
      slaGuarantee: true,
    },
  },
};

// Feature display metadata for landing page and UI
export const FEATURE_DISPLAY: Record<string, { name: string; description: string }> = {
  // Limits
  stores: { name: 'Store', description: 'Number of stores you can create' },
  products: { name: 'Products', description: 'Number of products you can add' },
  staff: { name: 'Staff Members', description: 'Team members with dashboard access' },
  
  // Core
  allThemes: { name: 'All 7 Industry Themes', description: 'Access to all professional themes' },
  basicAnalytics: { name: 'Analytics Dashboard', description: 'Sales and visitor analytics' },
  emailSupport: { name: 'Email Support', description: 'Get help via email' },
  
  // Products
  unlimitedProducts: { name: 'Unlimited Products', description: 'No limit on product count' },
  productVariants: { name: 'Product Variants', description: 'Size, color, and custom options' },
  inventoryTracking: { name: 'Inventory Tracking', description: 'Track stock levels' },
  catalogPriceRules: { name: 'Catalog Price Rules', description: 'Automatic discounts and pricing' },
  bulkImport: { name: 'CSV Bulk Import', description: 'Import products in bulk' },
  
  // Marketing
  promoBanners: { name: 'Promo Banners', description: 'Promotional banners on storefront' },
  discountCodes: { name: 'Discount Codes', description: 'Create promotional codes' },
  newsletter: { name: 'Newsletter', description: 'Email subscriber management' },
  seoTools: { name: 'SEO Tools', description: 'Meta tags and optimization' },
  facebookPixel: { name: 'Facebook Pixel', description: 'Conversion tracking' },
  
  // Advanced
  aiFeatures: { name: 'AI Content Generation', description: 'AI-powered product descriptions' },
  customDomain: { name: 'Custom Domain', description: 'Use your own domain name' },
  whiteLabel: { name: 'White Label', description: 'Remove E-COMETS branding' },
  apiAccess: { name: 'API Access', description: 'Full REST API access' },
  advancedPageBuilder: { name: 'Advanced Page Builder', description: 'PRO sections and templates' },
  staffAccess: { name: 'Staff Access', description: 'Invite team members' },
  webhooks: { name: 'Webhooks', description: 'Real-time event notifications' },
  
  // Support
  prioritySupport: { name: 'Priority Support', description: 'Fast response times' },
  dedicatedManager: { name: 'Dedicated Manager', description: 'Personal account manager' },
  slaGuarantee: { name: 'SLA Guarantee', description: 'Uptime and response guarantees' },
};

// Helper to get formatted features list for a plan (returns standoutFeatures or fallback)
export function getPlanFeaturesList(planId: PlanId): string[] {
  const plan = PLANS[planId];
  
  // Use standoutFeatures if available
  if (plan.standoutFeatures && plan.standoutFeatures.length > 0) {
    return plan.standoutFeatures;
  }
  
  // Fallback to generated list
  const features: string[] = [];
  if (plan.features.unlimitedProducts) features.push('Unlimited products');
  else features.push(`${plan.limits.products} products`);
  if (plan.features.allThemes) features.push('All 7 industry themes');
  if (plan.features.aiFeatures) features.push('AI content generation');
  if (plan.features.customDomain) features.push('Custom domain');
  if (plan.features.staffAccess) features.push(`${plan.limits.staff} staff accounts`);
  if (plan.features.whiteLabel) features.push('White label branding');
  if (plan.features.apiAccess) features.push('Full API access');
  if (plan.features.prioritySupport) features.push('Priority support');
  if (plan.features.dedicatedManager) features.push('Dedicated manager');
  
  return features;
}

// Helper to check if a feature is available for a plan
export function isPlanFeatureAvailable(planId: PlanId, feature: keyof PlanConfig['features']): boolean {
  return PLANS[planId]?.features[feature] ?? false;
}

// Helper to get upgrade recommendation
export function getUpgradePlan(currentPlan: PlanId): PlanId | null {
  const order: PlanId[] = ['starter', 'grow', 'business', 'enterprise'];
  const currentIndex = order.indexOf(currentPlan);
  if (currentIndex < order.length - 1) {
    return order[currentIndex + 1];
  }
  return null;
}

// Plan order for comparisons
export const PLAN_ORDER: PlanId[] = ['starter', 'grow', 'business', 'enterprise'];

// Check if plan A is higher than plan B
export function isHigherPlan(planA: PlanId, planB: PlanId): boolean {
  return PLAN_ORDER.indexOf(planA) > PLAN_ORDER.indexOf(planB);
}

// Get minimum plan required for a feature
export function getMinimumPlanForFeature(feature: keyof PlanConfig['features']): PlanId {
  for (const planId of PLAN_ORDER) {
    if (PLANS[planId].features[feature]) {
      return planId;
    }
  }
  return 'enterprise';
}
