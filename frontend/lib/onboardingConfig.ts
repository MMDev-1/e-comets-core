// Onboarding Configuration for Lebanese E-Commerce
// Includes product templates, payment presets, and shipping zones

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  required: boolean;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'store-basics',
    title: 'Store Basics',
    description: 'Name your store and upload a logo',
    icon: 'Store',
    required: true,
  },
  {
    id: 'theme-branding',
    title: 'Theme & Branding',
    description: 'Choose your look and colors',
    icon: 'Palette',
    required: true,
  },
  {
    id: 'first-product',
    title: 'First Product',
    description: 'Add your first product to sell',
    icon: 'Package',
    required: false,
  },
  {
    id: 'payments',
    title: 'Payment Methods',
    description: 'Set up how you get paid',
    icon: 'CreditCard',
    required: false,
  },
  {
    id: 'shipping',
    title: 'Shipping',
    description: 'Configure delivery options',
    icon: 'Truck',
    required: false,
  },
];

// Lebanese Payment Methods - Pre-configured
export const LEBANESE_PAYMENT_METHODS = [
  {
    id: 'cod',
    name: 'Cash on Delivery (COD)',
    type: 'cod',
    description: 'Collect payment when order is delivered',
    icon: 'Banknote',
    popular: true,
    instructions: 'Customer pays in cash upon delivery. Please have change ready.',
  },
  {
    id: 'omt',
    name: 'OMT Money Transfer',
    type: 'bank_transfer',
    description: 'Receive payments via OMT',
    icon: 'Building2',
    popular: true,
    instructions: 'Transfer to OMT account: [Your OMT Number]. Send receipt via WhatsApp.',
  },
  {
    id: 'whish',
    name: 'Whish Money',
    type: 'bank_transfer',
    description: 'Mobile wallet payments',
    icon: 'Smartphone',
    popular: true,
    instructions: 'Send to Whish account: [Your Phone Number]. Confirm via app.',
  },
  {
    id: 'bank',
    name: 'Bank Transfer (Fresh $)',
    type: 'bank_transfer',
    description: 'Direct bank deposit',
    icon: 'Landmark',
    popular: false,
    instructions: 'Transfer to: [Bank Name], Account: [Number], IBAN: [IBAN]',
  },
];

// Lebanese Shipping Zones with estimated costs
export const LEBANESE_SHIPPING_ZONES = [
  { id: 'beirut', name: 'Beirut', estimatedCost: 3, estimatedDays: '1-2' },
  { id: 'mount-lebanon', name: 'Mount Lebanon', estimatedCost: 4, estimatedDays: '1-2' },
  { id: 'north', name: 'North Lebanon', estimatedCost: 5, estimatedDays: '2-3' },
  { id: 'south', name: 'South Lebanon', estimatedCost: 5, estimatedDays: '2-3' },
  { id: 'bekaa', name: 'Bekaa Valley', estimatedCost: 5, estimatedDays: '2-3' },
  { id: 'nabatieh', name: 'Nabatieh', estimatedCost: 5, estimatedDays: '2-3' },
  { id: 'akkar', name: 'Akkar', estimatedCost: 6, estimatedDays: '3-4' },
  { id: 'baalbek', name: 'Baalbek-Hermel', estimatedCost: 6, estimatedDays: '3-4' },
];

// Lebanese Delivery Partners
export const LEBANESE_DELIVERY_PARTNERS = [
  { id: 'aramex', name: 'Aramex', logo: '📦', popular: true },
  { id: 'wakilni', name: 'Wakilni', logo: '🚚', popular: true },
  { id: 'libanpost', name: 'LibanPost', logo: '📮', popular: false },
  { id: 'self', name: 'Self Delivery', logo: '🛵', popular: true },
];

// Shipping Rules Configuration
export interface ShippingRule {
  id: string;
  type: 'free_shipping' | 'flat_rate' | 'weight_based' | 'order_amount';
  name: string;
  description: string;
  condition?: {
    minOrderAmount?: number;
    minWeight?: number;
    maxWeight?: number;
  };
  rate: number;
}

export const DEFAULT_SHIPPING_RULES: ShippingRule[] = [
  {
    id: 'free-over-50',
    type: 'free_shipping',
    name: 'Free Shipping',
    description: 'Free delivery on orders over $50',
    condition: { minOrderAmount: 50 },
    rate: 0,
  },
  {
    id: 'flat-rate',
    type: 'flat_rate',
    name: 'Standard Delivery',
    description: 'Flat rate for all orders',
    rate: 5,
  },
  {
    id: 'express',
    type: 'flat_rate',
    name: 'Express Delivery',
    description: 'Next-day delivery (Beirut only)',
    rate: 10,
  },
];

// Product Templates by Category
export interface ProductTemplate {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  tags: string[];
  specifications?: Record<string, string>;
}

export const PRODUCT_TEMPLATES: Record<string, ProductTemplate[]> = {
  fashion: [
    {
      id: 'fashion-dress',
      category: 'fashion',
      name: 'Summer Floral Dress',
      description: 'Elegant floral print dress perfect for summer occasions. Made from breathable cotton blend fabric with a flattering A-line silhouette.',
      price: 45,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
      tags: ['Women', 'Dresses', 'Summer', 'New Arrival'],
      specifications: { 'Material': 'Cotton Blend', 'Fit': 'Regular', 'Care': 'Machine Washable' },
    },
    {
      id: 'fashion-tshirt',
      category: 'fashion',
      name: 'Classic Cotton T-Shirt',
      description: 'Essential wardrobe staple in premium 100% cotton. Comfortable fit with ribbed crew neck.',
      price: 25,
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600'],
      tags: ['Men', 'T-Shirts', 'Basics', 'Best Seller'],
      specifications: { 'Material': '100% Cotton', 'Fit': 'Regular', 'Care': 'Machine Washable' },
    },
    {
      id: 'fashion-jeans',
      category: 'fashion',
      name: 'Slim Fit Denim Jeans',
      description: 'Modern slim fit jeans with stretch comfort. Classic 5-pocket styling in a versatile dark wash.',
      price: 65,
      images: ['https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=600'],
      tags: ['Men', 'Jeans', 'Denim', 'Best Seller'],
      specifications: { 'Material': '98% Cotton, 2% Elastane', 'Fit': 'Slim', 'Rise': 'Mid Rise' },
    },
  ],
  cosmetics: [
    {
      id: 'cosmetics-lipstick',
      category: 'cosmetics',
      name: 'Velvet Matte Lipstick',
      description: 'Long-lasting matte lipstick with rich color payoff. Enriched with vitamin E for hydration.',
      price: 18,
      images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600'],
      tags: ['Lips', 'Matte', 'New Arrival'],
      specifications: { 'Finish': 'Matte', 'Duration': '12 Hours', 'Vegan': 'Yes' },
    },
    {
      id: 'cosmetics-serum',
      category: 'cosmetics',
      name: 'Vitamin C Brightening Serum',
      description: 'Powerful antioxidant serum with 20% Vitamin C. Brightens skin and reduces dark spots.',
      price: 35,
      images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600'],
      tags: ['Skincare', 'Serums', 'Best Seller'],
      specifications: { 'Size': '30ml', 'Skin Type': 'All Skin Types', 'Key Ingredient': 'Vitamin C 20%' },
    },
    {
      id: 'cosmetics-palette',
      category: 'cosmetics',
      name: 'Nude Eyeshadow Palette',
      description: '12 versatile shades from matte to shimmer. Perfect for everyday and evening looks.',
      price: 42,
      images: ['https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600'],
      tags: ['Eyes', 'Palettes', 'Best Seller'],
      specifications: { 'Shades': '12', 'Finish': 'Matte & Shimmer', 'Cruelty Free': 'Yes' },
    },
  ],
  food: [
    {
      id: 'food-honey',
      category: 'food',
      name: 'Raw Lebanese Mountain Honey',
      description: 'Pure raw honey from the Lebanese mountains. Unprocessed and packed with natural enzymes.',
      price: 22,
      images: ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600'],
      tags: ['Honey', 'Organic', 'Local Product'],
      specifications: { 'Weight': '500g', 'Origin': 'Mount Lebanon', 'Type': 'Wildflower' },
    },
    {
      id: 'food-zaatar',
      category: 'food',
      name: 'Premium Za\'atar Mix',
      description: 'Traditional Lebanese za\'atar blend with wild thyme, sumac, and toasted sesame seeds.',
      price: 12,
      images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600'],
      tags: ['Spices', 'Lebanese', 'Traditional'],
      specifications: { 'Weight': '250g', 'Origin': 'Bekaa Valley', 'Shelf Life': '12 months' },
    },
    {
      id: 'food-olive-oil',
      category: 'food',
      name: 'Extra Virgin Olive Oil',
      description: 'Cold-pressed olive oil from century-old trees. Rich, fruity flavor perfect for cooking and dipping.',
      price: 28,
      images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600'],
      tags: ['Olive Oil', 'Organic', 'Best Seller'],
      specifications: { 'Volume': '750ml', 'Origin': 'North Lebanon', 'Acidity': '<0.5%' },
    },
  ],
  electronics: [
    {
      id: 'electronics-earbuds',
      category: 'electronics',
      name: 'Wireless Bluetooth Earbuds',
      description: 'True wireless earbuds with active noise cancellation. 24-hour battery life with charging case.',
      price: 79,
      images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600'],
      tags: ['Audio', 'Wireless', 'Best Seller'],
      specifications: { 'Battery': '6h (24h with case)', 'Bluetooth': '5.0', 'Water Resistant': 'IPX4' },
    },
    {
      id: 'electronics-charger',
      category: 'electronics',
      name: 'Fast Wireless Charger',
      description: '15W fast wireless charging pad compatible with all Qi-enabled devices. Sleek minimalist design.',
      price: 25,
      images: ['https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=600'],
      tags: ['Accessories', 'Charging', 'New Arrival'],
      specifications: { 'Power': '15W Max', 'Compatibility': 'All Qi Devices', 'Input': 'USB-C' },
    },
    {
      id: 'electronics-powerbank',
      category: 'electronics',
      name: 'Portable Power Bank 20000mAh',
      description: 'High-capacity power bank with dual USB ports. Charge multiple devices simultaneously.',
      price: 45,
      images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600'],
      tags: ['Power', 'Portable', 'Best Seller'],
      specifications: { 'Capacity': '20000mAh', 'Ports': '2x USB-A, 1x USB-C', 'Fast Charging': 'Yes' },
    },
  ],
  home: [
    {
      id: 'home-candle',
      category: 'home',
      name: 'Soy Wax Scented Candle',
      description: 'Hand-poured soy wax candle with essential oils. Long-lasting 50-hour burn time.',
      price: 28,
      images: ['https://images.unsplash.com/photo-1602607434683-acc0b5c8aa33?w=600'],
      tags: ['Candles', 'Home Decor', 'Gift Idea'],
      specifications: { 'Burn Time': '50 hours', 'Material': 'Soy Wax', 'Scent': 'Lavender & Vanilla' },
    },
    {
      id: 'home-cushion',
      category: 'home',
      name: 'Linen Throw Cushion',
      description: 'Premium linen cushion cover with hidden zipper. Adds texture and comfort to any space.',
      price: 35,
      images: ['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600'],
      tags: ['Cushions', 'Living Room', 'Best Seller'],
      specifications: { 'Size': '45x45cm', 'Material': '100% Linen', 'Insert': 'Not Included' },
    },
  ],
  jewelry: [
    {
      id: 'jewelry-necklace',
      category: 'jewelry',
      name: 'Gold Plated Layered Necklace',
      description: 'Delicate layered necklace with 18k gold plating. Adjustable chain length.',
      price: 48,
      images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600'],
      tags: ['Necklaces', 'Gold', 'Best Seller'],
      specifications: { 'Material': '18k Gold Plated', 'Length': '40-45cm', 'Warranty': '1 Year' },
    },
    {
      id: 'jewelry-earrings',
      category: 'jewelry',
      name: 'Pearl Drop Earrings',
      description: 'Elegant freshwater pearl earrings with sterling silver posts. Perfect for special occasions.',
      price: 38,
      images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600'],
      tags: ['Earrings', 'Pearl', 'Wedding'],
      specifications: { 'Material': 'Sterling Silver', 'Pearl': 'Freshwater', 'Size': '8mm' },
    },
  ],
  kids: [
    {
      id: 'kids-toy',
      category: 'kids',
      name: 'Wooden Building Blocks Set',
      description: 'Educational wooden blocks in various shapes and colors. Safe, non-toxic paint finish.',
      price: 32,
      images: ['https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600'],
      tags: ['Toys', 'Educational', 'Ages 3+'],
      specifications: { 'Pieces': '50', 'Material': 'Natural Wood', 'Age': '3+ Years' },
    },
    {
      id: 'kids-clothing',
      category: 'kids',
      name: 'Cotton Dinosaur Pajama Set',
      description: 'Soft cotton pajama set with fun dinosaur print. Comfortable for all-night wear.',
      price: 24,
      images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600'],
      tags: ['Sleepwear', 'Boys', 'Best Seller'],
      specifications: { 'Material': '100% Cotton', 'Sizes': '2-8 Years', 'Care': 'Machine Washable' },
    },
  ],
};

// Onboarding Badges
export interface OnboardingBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  earnedAt?: string;
}

export const ONBOARDING_BADGES: OnboardingBadge[] = [
  {
    id: 'store-creator',
    name: 'Store Creator',
    description: 'Created your first store',
    icon: '🏪',
    requirement: 'store-basics',
  },
  {
    id: 'brand-builder',
    name: 'Brand Builder',
    description: 'Customized your theme and branding',
    icon: '🎨',
    requirement: 'theme-branding',
  },
  {
    id: 'first-product',
    name: 'Product Pioneer',
    description: 'Added your first product',
    icon: '📦',
    requirement: 'first-product',
  },
  {
    id: 'payment-ready',
    name: 'Payment Ready',
    description: 'Set up payment methods',
    icon: '💳',
    requirement: 'payments',
  },
  {
    id: 'shipping-pro',
    name: 'Shipping Pro',
    description: 'Configured shipping options',
    icon: '🚚',
    requirement: 'shipping',
  },
  {
    id: 'launch-ready',
    name: 'Launch Ready',
    description: 'Completed all onboarding steps',
    icon: '🚀',
    requirement: 'all',
  },
];

// Success Metrics to Track
export const ONBOARDING_METRICS = {
  events: [
    'onboarding_started',
    'onboarding_step_completed',
    'onboarding_step_skipped',
    'onboarding_completed',
    'onboarding_abandoned',
    'first_product_added',
    'first_order_received',
    'store_published',
  ],
  kpis: [
    { name: 'Completion Rate', target: '80%', description: 'Users who complete all steps' },
    { name: 'Time to Launch', target: '<20 min', description: 'Average time to complete setup' },
    { name: 'First Product Time', target: '<10 min', description: 'Time to add first product' },
    { name: 'Drop-off Point', description: 'Most common step where users abandon' },
  ],
};
