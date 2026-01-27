// Complete Demo Store Data for 7 Themes
// High-converting e-commerce products with variants, cross-sells, and upsells

import { ThemeId } from '@/themes/types';

export interface DemoProductVariant {
  id: string;
  name: string;
  sku: string;
  price?: number;
  compareAtPrice?: number;
  quantity: number;
  options: Record<string, string>;
  image?: string;
}

export interface DemoProductComplete {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  tags: string[];
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: string;
  variants?: DemoProductVariant[];
  features?: string[];
  specifications?: Record<string, string>;
  crossSells?: string[]; // product IDs
  upsells?: string[]; // product IDs
  badges?: ('bestseller' | 'new' | 'sale' | 'limited' | 'trending' | 'eco')[];
  stockLevel?: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export interface DemoCategoryComplete {
  id: string;
  name: string;
  slug: string;
  image: string;
  bannerImage?: string;
  description: string;
  shortDescription?: string;
  productCount: number;
  featured?: boolean;
  subcategories?: { id: string; name: string; slug: string }[];
}

export interface DemoStoreConfig {
  name: string;
  tagline: string;
  description: string;
  currency: string;
  currencySymbol: string;
  announcement: string;
  promotions: {
    title: string;
    subtitle: string;
    discount: string;
    code?: string;
    endDate?: string;
  }[];
  trustBadges: { icon: string; label: string; description: string }[];
  socialProof: { count: number; label: string }[];
  categories: DemoCategoryComplete[];
  products: DemoProductComplete[];
  featuredProductIds: string[];
  crossSellRules: { categoryId: string; relatedCategories: string[] }[];
}

// ==================== FASHION STORE ====================
const fashionStore: DemoStoreConfig = {
  name: 'ATELIER',
  tagline: 'Contemporary Fashion',
  description: 'Curated contemporary fashion for the modern individual',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE SHIPPING ON ORDERS $150+ | NEW ARRIVALS WEEKLY',
  promotions: [
    { title: 'End of Season Sale', subtitle: 'Up to 50% off selected styles', discount: '50%', code: 'SEASON50' },
    { title: 'VIP Early Access', subtitle: 'Shop new arrivals before everyone else', discount: '15%', code: 'VIP15' },
  ],
  trustBadges: [
    { icon: 'Truck', label: 'Free Shipping', description: 'On orders over $150' },
    { icon: 'RefreshCw', label: '30-Day Returns', description: 'Easy, free returns' },
    { icon: 'Shield', label: 'Secure Checkout', description: '256-bit encryption' },
    { icon: 'Award', label: 'Authentic', description: 'Guaranteed genuine' },
  ],
  socialProof: [
    { count: 50000, label: 'Happy Customers' },
    { count: 4.8, label: 'Average Rating' },
    { count: 15000, label: 'Five Star Reviews' },
  ],
  categories: [
    { id: 'f-cat-1', name: 'Women', slug: 'women', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80', bannerImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&q=80', description: 'Discover our curated collection of contemporary womenswear', shortDescription: 'For Her', productCount: 248, featured: true, subcategories: [{ id: 'f-sub-1', name: 'Dresses', slug: 'dresses' }, { id: 'f-sub-2', name: 'Tops', slug: 'tops' }, { id: 'f-sub-3', name: 'Bottoms', slug: 'bottoms' }] },
    { id: 'f-cat-2', name: 'Men', slug: 'men', image: 'https://images.unsplash.com/photo-1507680434567-5739c80be1ac?w=800&q=80', description: 'Modern essentials for the contemporary man', productCount: 186, featured: true, subcategories: [{ id: 'f-sub-4', name: 'Shirts', slug: 'shirts' }, { id: 'f-sub-5', name: 'Outerwear', slug: 'outerwear' }] },
    { id: 'f-cat-3', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=80', description: 'Complete your look with premium accessories', productCount: 124 },
    { id: 'f-cat-4', name: 'Shoes', slug: 'shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', description: 'Step into style with our footwear collection', productCount: 89 },
    { id: 'f-cat-5', name: 'New Arrivals', slug: 'new-arrivals', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80', description: 'The latest additions to our collection', productCount: 45, featured: true },
  ],
  products: [
    {
      id: 'f-prod-1', name: 'Oversized Wool Blend Coat', slug: 'oversized-wool-coat', price: 349.00, compareAtPrice: 449.00,
      images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800&q=80', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80'],
      category: 'Women', subcategory: 'Outerwear', tags: ['Winter', 'Bestseller'],
      rating: 4.9, reviewCount: 342, badges: ['bestseller', 'sale'],
      shortDescription: 'Luxuriously soft wool blend coat with oversized silhouette',
      description: 'Crafted from premium Italian wool blend, this oversized coat combines timeless elegance with modern comfort. Features a classic notch lapel, double-breasted closure, and deep pockets. Perfect for layering over any outfit during cooler months.',
      features: ['Italian wool blend fabric', 'Oversized relaxed fit', 'Double-breasted closure', 'Fully lined interior', 'Deep side pockets'],
      specifications: { 'Material': '70% Wool, 30% Polyester', 'Lining': '100% Polyester', 'Care': 'Dry clean only', 'Fit': 'Oversized' },
      variants: [
        { id: 'f-v-1-1', name: 'Camel / XS', sku: 'WC-CAM-XS', quantity: 15, options: { color: 'Camel', size: 'XS' } },
        { id: 'f-v-1-2', name: 'Camel / S', sku: 'WC-CAM-S', quantity: 22, options: { color: 'Camel', size: 'S' } },
        { id: 'f-v-1-3', name: 'Camel / M', sku: 'WC-CAM-M', quantity: 18, options: { color: 'Camel', size: 'M' } },
        { id: 'f-v-1-4', name: 'Black / XS', sku: 'WC-BLK-XS', quantity: 12, options: { color: 'Black', size: 'XS' } },
        { id: 'f-v-1-5', name: 'Black / S', sku: 'WC-BLK-S', quantity: 25, options: { color: 'Black', size: 'S' } },
        { id: 'f-v-1-6', name: 'Black / M', sku: 'WC-BLK-M', quantity: 20, options: { color: 'Black', size: 'M' } },
      ],
      crossSells: ['f-prod-5', 'f-prod-8'], upsells: ['f-prod-6'],
    },
    {
      id: 'f-prod-2', name: 'Silk Midi Dress', slug: 'silk-midi-dress', price: 275.00,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80'],
      category: 'Women', subcategory: 'Dresses', tags: ['Silk', 'Elegant'],
      rating: 4.8, reviewCount: 189, badges: ['new'],
      shortDescription: 'Flowing silk midi dress with subtle draping',
      description: 'This elegant midi dress is crafted from pure mulberry silk, featuring a flattering bias cut that gracefully skims the body. The subtle cowl neckline and delicate spaghetti straps add a touch of romance.',
      features: ['100% Mulberry silk', 'Bias cut for elegant drape', 'Cowl neckline', 'Adjustable straps', 'Side slit'],
      variants: [
        { id: 'f-v-2-1', name: 'Champagne / S', sku: 'SD-CHP-S', quantity: 8, options: { color: 'Champagne', size: 'S' } },
        { id: 'f-v-2-2', name: 'Champagne / M', sku: 'SD-CHP-M', quantity: 12, options: { color: 'Champagne', size: 'M' } },
        { id: 'f-v-2-3', name: 'Navy / S', sku: 'SD-NAV-S', quantity: 10, options: { color: 'Navy', size: 'S' } },
        { id: 'f-v-2-4', name: 'Navy / M', sku: 'SD-NAV-M', quantity: 14, options: { color: 'Navy', size: 'M' } },
      ],
      crossSells: ['f-prod-8', 'f-prod-10'],
    },
    {
      id: 'f-prod-3', name: 'Tailored Slim Blazer', slug: 'tailored-slim-blazer', price: 295.00,
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80', 'https://images.unsplash.com/photo-1555069519-127aadedf1ee?w=800&q=80'],
      category: 'Men', subcategory: 'Outerwear', tags: ['Formal', 'Essential'],
      rating: 4.7, reviewCount: 156, badges: ['trending'],
      shortDescription: 'Modern slim-fit blazer in premium wool blend',
      description: 'A contemporary take on the classic blazer, tailored in a slim silhouette from fine Italian wool blend. Features natural shoulder construction and a single-breasted two-button closure.',
      features: ['Italian wool blend', 'Slim fit silhouette', 'Natural shoulders', 'Functioning cuff buttons', 'Interior pockets'],
      variants: [
        { id: 'f-v-3-1', name: 'Charcoal / 38', sku: 'BL-CHR-38', quantity: 10, options: { color: 'Charcoal', size: '38' } },
        { id: 'f-v-3-2', name: 'Charcoal / 40', sku: 'BL-CHR-40', quantity: 15, options: { color: 'Charcoal', size: '40' } },
        { id: 'f-v-3-3', name: 'Navy / 38', sku: 'BL-NAV-38', quantity: 12, options: { color: 'Navy', size: '38' } },
        { id: 'f-v-3-4', name: 'Navy / 40', sku: 'BL-NAV-40', quantity: 18, options: { color: 'Navy', size: '40' } },
      ],
      crossSells: ['f-prod-7', 'f-prod-9'],
    },
    {
      id: 'f-prod-4', name: 'Premium Leather Sneakers', slug: 'premium-leather-sneakers', price: 195.00,
      images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80'],
      category: 'Shoes', tags: ['Leather', 'Minimalist'],
      rating: 4.8, reviewCount: 423, badges: ['bestseller'],
      shortDescription: 'Minimalist leather sneakers with cushioned sole',
      description: 'Handcrafted from premium full-grain leather, these minimalist sneakers feature a clean silhouette and exceptional comfort. The cushioned insole and rubber outsole ensure all-day wearability.',
      features: ['Full-grain leather upper', 'Cushioned memory foam insole', 'Rubber outsole', 'Tonal laces', 'Leather lined'],
      variants: [
        { id: 'f-v-4-1', name: 'White / 8', sku: 'SN-WHT-8', quantity: 20, options: { color: 'White', size: '8' } },
        { id: 'f-v-4-2', name: 'White / 9', sku: 'SN-WHT-9', quantity: 25, options: { color: 'White', size: '9' } },
        { id: 'f-v-4-3', name: 'White / 10', sku: 'SN-WHT-10', quantity: 22, options: { color: 'White', size: '10' } },
        { id: 'f-v-4-4', name: 'Black / 8', sku: 'SN-BLK-8', quantity: 18, options: { color: 'Black', size: '8' } },
        { id: 'f-v-4-5', name: 'Black / 9', sku: 'SN-BLK-9', quantity: 30, options: { color: 'Black', size: '9' } },
      ],
      crossSells: ['f-prod-5', 'f-prod-3'],
    },
    {
      id: 'f-prod-5', name: 'Italian Leather Belt', slug: 'italian-leather-belt', price: 89.00,
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
      category: 'Accessories', tags: ['Leather', 'Essential'],
      rating: 4.6, reviewCount: 267,
      shortDescription: 'Classic leather belt with brushed metal buckle',
      description: 'Crafted in Italy from vegetable-tanned leather, this timeless belt features a sleek brushed nickel buckle. The leather develops a beautiful patina over time.',
      features: ['Vegetable-tanned leather', 'Brushed nickel buckle', 'Italian craftsmanship', '1.25" width'],
      variants: [
        { id: 'f-v-5-1', name: 'Brown / 32', sku: 'BT-BRN-32', quantity: 25, options: { color: 'Brown', size: '32' } },
        { id: 'f-v-5-2', name: 'Brown / 34', sku: 'BT-BRN-34', quantity: 30, options: { color: 'Brown', size: '34' } },
        { id: 'f-v-5-3', name: 'Black / 32', sku: 'BT-BLK-32', quantity: 28, options: { color: 'Black', size: '32' } },
        { id: 'f-v-5-4', name: 'Black / 34', sku: 'BT-BLK-34', quantity: 35, options: { color: 'Black', size: '34' } },
      ],
    },
    {
      id: 'f-prod-6', name: 'Cashmere Crew Sweater', slug: 'cashmere-crew-sweater', price: 295.00, compareAtPrice: 350.00,
      images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80', 'https://images.unsplash.com/photo-1584670747417-594a9412fba5?w=800&q=80'],
      category: 'Women', subcategory: 'Tops', tags: ['Cashmere', 'Luxury'],
      rating: 4.9, reviewCount: 198, badges: ['sale', 'limited'],
      shortDescription: 'Ultra-soft pure cashmere sweater',
      description: 'Indulge in the unparalleled softness of 100% Mongolian cashmere. This relaxed crew neck sweater offers exceptional warmth without bulk, making it perfect for layering or wearing alone.',
      features: ['100% Mongolian cashmere', 'Relaxed fit', 'Ribbed trim', 'Lightweight warmth'],
      variants: [
        { id: 'f-v-6-1', name: 'Oatmeal / S', sku: 'CS-OAT-S', quantity: 8, options: { color: 'Oatmeal', size: 'S' } },
        { id: 'f-v-6-2', name: 'Oatmeal / M', sku: 'CS-OAT-M', quantity: 10, options: { color: 'Oatmeal', size: 'M' } },
        { id: 'f-v-6-3', name: 'Grey / S', sku: 'CS-GRY-S', quantity: 7, options: { color: 'Grey', size: 'S' } },
        { id: 'f-v-6-4', name: 'Grey / M', sku: 'CS-GRY-M', quantity: 12, options: { color: 'Grey', size: 'M' } },
      ],
      crossSells: ['f-prod-1', 'f-prod-8'],
    },
    {
      id: 'f-prod-7', name: 'Slim Fit Chinos', slug: 'slim-fit-chinos', price: 98.00,
      images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80'],
      category: 'Men', subcategory: 'Bottoms', tags: ['Essential', 'Everyday'],
      rating: 4.5, reviewCount: 312,
      shortDescription: 'Modern slim-fit chinos in stretch cotton',
      description: 'These versatile chinos are crafted from stretch cotton twill for comfort and ease of movement. The slim fit and clean finish make them perfect for both casual and smart-casual occasions.',
      features: ['97% Cotton, 3% Elastane', 'Slim fit', 'Zip fly with button', 'Side pockets'],
      variants: [
        { id: 'f-v-7-1', name: 'Khaki / 30', sku: 'CH-KHK-30', quantity: 20, options: { color: 'Khaki', size: '30' } },
        { id: 'f-v-7-2', name: 'Khaki / 32', sku: 'CH-KHK-32', quantity: 25, options: { color: 'Khaki', size: '32' } },
        { id: 'f-v-7-3', name: 'Navy / 30', sku: 'CH-NAV-30', quantity: 22, options: { color: 'Navy', size: '30' } },
        { id: 'f-v-7-4', name: 'Navy / 32', sku: 'CH-NAV-32', quantity: 28, options: { color: 'Navy', size: '32' } },
      ],
    },
    {
      id: 'f-prod-8', name: 'Leather Crossbody Bag', slug: 'leather-crossbody-bag', price: 225.00,
      images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80', 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&q=80'],
      category: 'Accessories', tags: ['Leather', 'Everyday'],
      rating: 4.7, reviewCount: 189, badges: ['trending'],
      shortDescription: 'Compact leather crossbody with gold hardware',
      description: 'This versatile crossbody bag is crafted from smooth Italian leather with gold-tone hardware. Features an adjustable strap, zip closure, and interior card slots for organization.',
      features: ['Italian leather', 'Gold-tone hardware', 'Adjustable strap', 'Zip closure', 'Interior card slots'],
      variants: [
        { id: 'f-v-8-1', name: 'Tan', sku: 'CB-TAN', quantity: 15, options: { color: 'Tan' } },
        { id: 'f-v-8-2', name: 'Black', sku: 'CB-BLK', quantity: 20, options: { color: 'Black' } },
        { id: 'f-v-8-3', name: 'Burgundy', sku: 'CB-BRG', quantity: 12, options: { color: 'Burgundy' } },
      ],
    },
    {
      id: 'f-prod-9', name: 'Oxford Dress Shirt', slug: 'oxford-dress-shirt', price: 125.00,
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80'],
      category: 'Men', subcategory: 'Shirts', tags: ['Essential', 'Formal'],
      rating: 4.6, reviewCount: 245,
      shortDescription: 'Classic oxford cloth button-down',
      description: 'A wardrobe essential crafted from premium oxford cloth. Features a button-down collar, barrel cuffs, and a classic fit that works for both business and casual settings.',
      features: ['100% Cotton oxford', 'Button-down collar', 'Barrel cuffs', 'Classic fit', 'Split back yoke'],
      variants: [
        { id: 'f-v-9-1', name: 'White / S', sku: 'OX-WHT-S', quantity: 25, options: { color: 'White', size: 'S' } },
        { id: 'f-v-9-2', name: 'White / M', sku: 'OX-WHT-M', quantity: 30, options: { color: 'White', size: 'M' } },
        { id: 'f-v-9-3', name: 'Light Blue / S', sku: 'OX-BLU-S', quantity: 22, options: { color: 'Light Blue', size: 'S' } },
        { id: 'f-v-9-4', name: 'Light Blue / M', sku: 'OX-BLU-M', quantity: 28, options: { color: 'Light Blue', size: 'M' } },
      ],
    },
    {
      id: 'f-prod-10', name: 'Statement Gold Earrings', slug: 'statement-gold-earrings', price: 78.00,
      images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80'],
      category: 'Accessories', tags: ['Jewelry', 'Statement'],
      rating: 4.8, reviewCount: 134, badges: ['new'],
      shortDescription: 'Sculptural gold-plated drop earrings',
      description: 'Make a statement with these sculptural drop earrings. Crafted with 18k gold plating over brass, featuring a modern organic shape that catches the light beautifully.',
      features: ['18k gold plating', 'Brass base', 'Hypoallergenic posts', 'Lightweight design'],
      variants: [
        { id: 'f-v-10-1', name: 'Gold', sku: 'ER-GLD', quantity: 30, options: { color: 'Gold' } },
        { id: 'f-v-10-2', name: 'Silver', sku: 'ER-SLV', quantity: 25, options: { color: 'Silver' } },
      ],
    },
  ],
  featuredProductIds: ['f-prod-1', 'f-prod-2', 'f-prod-4', 'f-prod-6'],
  crossSellRules: [
    { categoryId: 'f-cat-1', relatedCategories: ['f-cat-3', 'f-cat-4'] },
    { categoryId: 'f-cat-2', relatedCategories: ['f-cat-3', 'f-cat-4'] },
  ],
};

// ==================== COSMETICS STORE ====================
const cosmeticsStore: DemoStoreConfig = {
  name: 'GLOW LAB',
  tagline: 'Beauty Redefined',
  description: 'Clean, effective beauty products for radiant skin',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE SAMPLES WITH EVERY ORDER | JOIN REWARDS FOR 15% OFF',
  promotions: [
    { title: 'Summer Glow Sale', subtitle: 'Get ready for summer with our bestsellers', discount: '25%', code: 'GLOW25' },
    { title: 'Gift Sets', subtitle: 'Perfect presents for beauty lovers', discount: '20%' },
  ],
  trustBadges: [
    { icon: 'Heart', label: 'Cruelty Free', description: 'Never tested on animals' },
    { icon: 'Leaf', label: 'Clean Beauty', description: 'No harmful ingredients' },
    { icon: 'Award', label: 'Dermatologist Tested', description: 'Safe for all skin types' },
    { icon: 'RefreshCw', label: 'Easy Returns', description: '30-day satisfaction guarantee' },
  ],
  socialProof: [
    { count: 100000, label: 'Happy Customers' },
    { count: 4.9, label: 'Average Rating' },
    { count: 500, label: 'Products' },
  ],
  categories: [
    { id: 'c-cat-1', name: 'Skincare', slug: 'skincare', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80', description: 'Transform your routine with proven ingredients', productCount: 312, featured: true },
    { id: 'c-cat-2', name: 'Makeup', slug: 'makeup', image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80', description: 'Express yourself with clean color cosmetics', productCount: 428, featured: true },
    { id: 'c-cat-3', name: 'Fragrance', slug: 'fragrance', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80', description: 'Discover your signature scent', productCount: 156 },
    { id: 'c-cat-4', name: 'Haircare', slug: 'haircare', image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800&q=80', description: 'Healthy, beautiful hair starts here', productCount: 189 },
    { id: 'c-cat-5', name: 'Tools', slug: 'tools', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80', description: 'Professional-grade beauty tools', productCount: 89 },
  ],
  products: [
    {
      id: 'c-prod-1', name: 'Vitamin C Brightening Serum', slug: 'vitamin-c-serum', price: 68.00,
      images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80', 'https://images.unsplash.com/photo-1617897903246-719242758050?w=800&q=80'],
      category: 'Skincare', tags: ['Anti-Aging', 'Brightening'],
      rating: 4.9, reviewCount: 3421, badges: ['bestseller'],
      shortDescription: '15% L-Ascorbic Acid + Vitamin E for radiant skin',
      description: 'Our bestselling vitamin C serum delivers powerful antioxidant protection while visibly brightening and evening skin tone. Formulated with stabilized L-Ascorbic Acid and Vitamin E for maximum efficacy.',
      features: ['15% L-Ascorbic Acid', 'Vitamin E for stability', 'Ferulic Acid complex', 'Lightweight absorption', 'Visible results in 2 weeks'],
      specifications: { 'Size': '30ml / 1 fl oz', 'Skin Type': 'All skin types', 'Key Ingredient': '15% Vitamin C' },
      variants: [
        { id: 'c-v-1-1', name: '30ml', sku: 'VC-30', price: 68.00, quantity: 150, options: { size: '30ml' } },
        { id: 'c-v-1-2', name: '50ml', sku: 'VC-50', price: 98.00, quantity: 80, options: { size: '50ml' } },
      ],
      crossSells: ['c-prod-2', 'c-prod-5'], upsells: ['c-prod-3'],
    },
    {
      id: 'c-prod-2', name: 'Hydrating Hyaluronic Moisturizer', slug: 'hyaluronic-moisturizer', price: 54.00,
      images: ['https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=800&q=80'],
      category: 'Skincare', tags: ['Hydrating', 'Daily'],
      rating: 4.8, reviewCount: 2156, badges: ['trending'],
      shortDescription: 'Multi-weight hyaluronic acid for deep hydration',
      description: 'This lightweight yet deeply hydrating moisturizer features multi-molecular weight hyaluronic acid to plump and hydrate at every level of the skin.',
      features: ['Multi-weight HA complex', 'Oil-free formula', 'Fast absorbing', 'Plumping effect', 'Suitable for sensitive skin'],
      variants: [
        { id: 'c-v-2-1', name: '50ml', sku: 'HM-50', quantity: 200, options: { size: '50ml' } },
      ],
      crossSells: ['c-prod-1', 'c-prod-4'],
    },
    {
      id: 'c-prod-3', name: 'Retinol Night Renewal Cream', slug: 'retinol-night-cream', price: 82.00, compareAtPrice: 98.00,
      images: ['https://images.unsplash.com/photo-1631730486784-5e7d7a6e85b6?w=800&q=80'],
      category: 'Skincare', tags: ['Anti-Aging', 'Night Care'],
      rating: 4.7, reviewCount: 1567, badges: ['sale'],
      shortDescription: 'Encapsulated retinol for overnight renewal',
      description: 'Wake up to smoother, younger-looking skin with our gentle yet effective retinol cream. Encapsulated retinol minimizes irritation while maximizing results.',
      features: ['0.5% Encapsulated retinol', 'Peptide complex', 'Soothing botanicals', 'Rich night cream texture', 'Visible results in 4 weeks'],
      variants: [
        { id: 'c-v-3-1', name: '50ml', sku: 'RN-50', quantity: 120, options: { size: '50ml' } },
      ],
    },
    {
      id: 'c-prod-4', name: 'Gentle Foaming Cleanser', slug: 'gentle-foaming-cleanser', price: 32.00,
      images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80'],
      category: 'Skincare', tags: ['Cleansing', 'Daily'],
      rating: 4.6, reviewCount: 2890,
      shortDescription: 'Sulfate-free cleanser for all skin types',
      description: 'Start your routine with this gentle yet effective cleanser. Removes makeup and impurities without stripping the skin barrier.',
      features: ['Sulfate-free formula', 'pH balanced', 'Removes makeup', 'Non-drying', 'Fragrance-free option'],
      variants: [
        { id: 'c-v-4-1', name: '150ml', sku: 'GC-150', quantity: 300, options: { size: '150ml' } },
        { id: 'c-v-4-2', name: '250ml', sku: 'GC-250', price: 48.00, quantity: 180, options: { size: '250ml' } },
      ],
    },
    {
      id: 'c-prod-5', name: 'SPF 50 Daily Sunscreen', slug: 'daily-sunscreen-spf50', price: 42.00,
      images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80'],
      category: 'Skincare', tags: ['Sun Protection', 'Daily'],
      rating: 4.8, reviewCount: 1834, badges: ['new'],
      shortDescription: 'Invisible, weightless broad-spectrum protection',
      description: 'Protect your skin daily with this invisible, non-greasy sunscreen. Broad-spectrum SPF 50 shields against UVA and UVB rays while hydrating the skin.',
      features: ['SPF 50 PA++++', 'No white cast', 'Water-resistant (80 min)', 'Works under makeup', 'Reef-safe formula'],
      variants: [
        { id: 'c-v-5-1', name: '50ml', sku: 'SS-50', quantity: 250, options: { size: '50ml' } },
      ],
    },
    {
      id: 'c-prod-6', name: 'Volumizing Mascara', slug: 'volumizing-mascara', price: 28.00,
      images: ['https://images.unsplash.com/photo-1631214503839-859b65e10b8c?w=800&q=80'],
      category: 'Makeup', tags: ['Eyes', 'Volume'],
      rating: 4.5, reviewCount: 1245, badges: ['bestseller'],
      shortDescription: 'Buildable volume without clumping',
      description: 'Achieve dramatic, clump-free lashes with our best-selling volumizing mascara. The unique brush coats each lash from root to tip.',
      features: ['Buildable formula', 'Clump-free', 'Long-wearing', 'Easy removal', 'Ophthalmologist tested'],
      variants: [
        { id: 'c-v-6-1', name: 'Jet Black', sku: 'VM-BLK', quantity: 200, options: { color: 'Jet Black' } },
        { id: 'c-v-6-2', name: 'Brown Black', sku: 'VM-BBK', quantity: 120, options: { color: 'Brown Black' } },
      ],
    },
    {
      id: 'c-prod-7', name: 'Satin Lipstick', slug: 'satin-lipstick', price: 26.00,
      images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&q=80'],
      category: 'Makeup', tags: ['Lips', 'Color'],
      rating: 4.7, reviewCount: 987,
      shortDescription: 'Creamy, long-wearing lip color',
      description: 'Rich, saturated color with a comfortable satin finish. Formulated with nourishing ingredients to keep lips soft.',
      variants: [
        { id: 'c-v-7-1', name: 'Rose Nude', sku: 'SL-RN', quantity: 100, options: { shade: 'Rose Nude' } },
        { id: 'c-v-7-2', name: 'Classic Red', sku: 'SL-CR', quantity: 85, options: { shade: 'Classic Red' } },
        { id: 'c-v-7-3', name: 'Berry Bliss', sku: 'SL-BB', quantity: 90, options: { shade: 'Berry Bliss' } },
        { id: 'c-v-7-4', name: 'Coral Pop', sku: 'SL-CP', quantity: 75, options: { shade: 'Coral Pop' } },
      ],
    },
    {
      id: 'c-prod-8', name: 'Signature Eau de Parfum', slug: 'signature-eau-de-parfum', price: 125.00,
      images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80'],
      category: 'Fragrance', tags: ['Luxury', 'Signature'],
      rating: 4.9, reviewCount: 567, badges: ['limited'],
      shortDescription: 'A captivating blend of florals and warm woods',
      description: 'Our signature fragrance opens with bright bergamot and jasmine, settling into a warm base of sandalwood and amber.',
      features: ['Long-lasting (8+ hours)', 'Cruelty-free', 'Recyclable packaging', 'French perfumery'],
      variants: [
        { id: 'c-v-8-1', name: '30ml', sku: 'EP-30', price: 85.00, quantity: 60, options: { size: '30ml' } },
        { id: 'c-v-8-2', name: '50ml', sku: 'EP-50', quantity: 80, options: { size: '50ml' } },
        { id: 'c-v-8-3', name: '100ml', sku: 'EP-100', price: 175.00, quantity: 40, options: { size: '100ml' } },
      ],
    },
    {
      id: 'c-prod-9', name: 'Repair Hair Mask', slug: 'repair-hair-mask', price: 38.00,
      images: ['https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800&q=80'],
      category: 'Haircare', tags: ['Repair', 'Weekly'],
      rating: 4.6, reviewCount: 456,
      shortDescription: 'Intensive weekly treatment for damaged hair',
      description: 'Restore health and shine to damaged hair with this intensive weekly mask. Formulated with keratin and argan oil.',
      variants: [
        { id: 'c-v-9-1', name: '200ml', sku: 'HM-200', quantity: 150, options: { size: '200ml' } },
      ],
    },
    {
      id: 'c-prod-10', name: 'Eyeshadow Palette - Natural Nudes', slug: 'natural-nudes-palette', price: 58.00,
      images: ['https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80'],
      category: 'Makeup', tags: ['Eyes', 'Palette'],
      rating: 4.8, reviewCount: 789, badges: ['trending'],
      shortDescription: '12 versatile nude shades from matte to shimmer',
      description: 'Create endless everyday looks with this curated palette of 12 nude shades. Features mattes, satins, and shimmers.',
      variants: [
        { id: 'c-v-10-1', name: 'Standard', sku: 'NP-STD', quantity: 180, options: {} },
      ],
    },
  ],
  featuredProductIds: ['c-prod-1', 'c-prod-2', 'c-prod-5', 'c-prod-8'],
  crossSellRules: [
    { categoryId: 'c-cat-1', relatedCategories: ['c-cat-5'] },
    { categoryId: 'c-cat-2', relatedCategories: ['c-cat-5', 'c-cat-1'] },
  ],
};

// ==================== ELECTRONICS STORE ====================
const electronicsStore: DemoStoreConfig = {
  name: 'TECHZONE',
  tagline: 'Innovation Delivered',
  description: 'Premium consumer electronics and accessories',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE NEXT-DAY DELIVERY ON $99+ | 30-DAY RETURNS | 2-YEAR WARRANTY',
  promotions: [
    { title: 'Black Friday Deals', subtitle: 'Biggest sale of the year', discount: '40%', code: 'BF40' },
    { title: 'Bundle & Save', subtitle: 'Get 20% off when you buy 2+ items', discount: '20%' },
  ],
  trustBadges: [
    { icon: 'Truck', label: 'Fast Shipping', description: 'Free next-day on $99+' },
    { icon: 'Shield', label: '2-Year Warranty', description: 'Extended protection' },
    { icon: 'RefreshCw', label: '30-Day Returns', description: 'Hassle-free' },
    { icon: 'Headphones', label: 'Expert Support', description: '24/7 tech help' },
  ],
  socialProof: [
    { count: 250000, label: 'Happy Customers' },
    { count: 4.7, label: 'Average Rating' },
    { count: 1200, label: 'Products' },
  ],
  categories: [
    { id: 'e-cat-1', name: 'Smartphones', slug: 'smartphones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80', description: 'Latest smartphones from top brands', productCount: 156, featured: true },
    { id: 'e-cat-2', name: 'Laptops', slug: 'laptops', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80', description: 'Powerful laptops for work and play', productCount: 89, featured: true },
    { id: 'e-cat-3', name: 'Audio', slug: 'audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', description: 'Premium headphones, speakers, and more', productCount: 234, featured: true },
    { id: 'e-cat-4', name: 'Gaming', slug: 'gaming', image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&q=80', description: 'Level up your gaming experience', productCount: 178 },
    { id: 'e-cat-5', name: 'Wearables', slug: 'wearables', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80', description: 'Smart watches and fitness trackers', productCount: 67 },
    { id: 'e-cat-6', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80', description: 'Essential tech accessories', productCount: 312 },
  ],
  products: [
    {
      id: 'e-prod-1', name: 'Pro Wireless Earbuds', slug: 'pro-wireless-earbuds', price: 249.00,
      images: ['https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80'],
      category: 'Audio', tags: ['Wireless', 'ANC'],
      rating: 4.8, reviewCount: 4521, badges: ['bestseller'],
      shortDescription: 'Active noise cancellation with premium sound',
      description: 'Experience audio perfection with our Pro Wireless Earbuds. Featuring advanced active noise cancellation, spatial audio, and up to 30 hours of battery life.',
      features: ['Active Noise Cancellation', 'Spatial Audio', '30hr battery with case', 'IPX4 water resistant', 'Touch controls'],
      specifications: { 'Driver Size': '11mm', 'Bluetooth': '5.3', 'Battery': '6hr (30hr with case)', 'Charging': 'USB-C + Wireless' },
      variants: [
        { id: 'e-v-1-1', name: 'Midnight Black', sku: 'PWE-BLK', quantity: 200, options: { color: 'Midnight Black' } },
        { id: 'e-v-1-2', name: 'Pearl White', sku: 'PWE-WHT', quantity: 180, options: { color: 'Pearl White' } },
        { id: 'e-v-1-3', name: 'Space Gray', sku: 'PWE-GRY', quantity: 150, options: { color: 'Space Gray' } },
      ],
      crossSells: ['e-prod-6', 'e-prod-7'], upsells: ['e-prod-2'],
    },
    {
      id: 'e-prod-2', name: 'Studio Over-Ear Headphones', slug: 'studio-over-ear-headphones', price: 379.00,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80'],
      category: 'Audio', tags: ['Studio', 'Premium'],
      rating: 4.9, reviewCount: 2156, badges: ['new'],
      shortDescription: 'Professional studio quality for audiophiles',
      description: 'Immerse yourself in studio-quality sound with our premium over-ear headphones. Features 40mm custom drivers, exceptional comfort, and 40-hour battery life.',
      features: ['40mm custom drivers', 'Active noise cancellation', '40hr battery', 'Bluetooth + wired', 'Foldable design'],
      specifications: { 'Driver': '40mm dynamic', 'Frequency': '4Hz - 40kHz', 'Battery': '40 hours', 'Weight': '250g' },
      variants: [
        { id: 'e-v-2-1', name: 'Matte Black', sku: 'SOH-BLK', quantity: 100, options: { color: 'Matte Black' } },
        { id: 'e-v-2-2', name: 'Silver', sku: 'SOH-SLV', quantity: 80, options: { color: 'Silver' } },
      ],
    },
    {
      id: 'e-prod-3', name: 'Smart Watch Ultra', slug: 'smart-watch-ultra', price: 449.00, compareAtPrice: 499.00,
      images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'],
      category: 'Wearables', tags: ['Fitness', 'Premium'],
      rating: 4.7, reviewCount: 1834, badges: ['sale', 'trending'],
      shortDescription: 'Advanced health tracking with rugged design',
      description: 'Built for adventure with advanced health sensors, GPS, and a titanium case. Water resistant to 100m and featuring 36-hour battery life.',
      features: ['Titanium case', 'Always-on display', 'GPS + cellular', 'Blood oxygen monitor', 'ECG app'],
      specifications: { 'Display': '1.9" AMOLED', 'Case': 'Titanium', 'Water Resistance': '100m', 'Battery': '36 hours' },
      variants: [
        { id: 'e-v-3-1', name: 'Titanium / 45mm', sku: 'SWU-45', quantity: 80, options: { material: 'Titanium', size: '45mm' } },
        { id: 'e-v-3-2', name: 'Titanium / 49mm', sku: 'SWU-49', price: 479.00, quantity: 60, options: { material: 'Titanium', size: '49mm' } },
      ],
      crossSells: ['e-prod-7', 'e-prod-1'],
    },
    {
      id: 'e-prod-4', name: 'Gaming Laptop Pro 16"', slug: 'gaming-laptop-pro-16', price: 1799.00,
      images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80', 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80'],
      category: 'Laptops', subcategory: 'Gaming', tags: ['Gaming', 'High Performance'],
      rating: 4.8, reviewCount: 567, badges: ['trending'],
      shortDescription: 'Desktop-class gaming in a portable form',
      description: 'Dominate with the latest RTX graphics, a 165Hz QHD display, and 12th Gen Intel processor. Advanced cooling keeps performance consistent.',
      features: ['RTX 4070 Graphics', '165Hz QHD Display', '32GB DDR5 RAM', '1TB NVMe SSD', 'RGB keyboard'],
      specifications: { 'Processor': 'Intel i9-12900H', 'GPU': 'RTX 4070', 'RAM': '32GB DDR5', 'Storage': '1TB NVMe' },
      variants: [
        { id: 'e-v-4-1', name: 'RTX 4070 / 32GB', sku: 'GLP-4070', quantity: 45, options: { gpu: 'RTX 4070', ram: '32GB' } },
        { id: 'e-v-4-2', name: 'RTX 4080 / 64GB', sku: 'GLP-4080', price: 2299.00, quantity: 25, options: { gpu: 'RTX 4080', ram: '64GB' } },
      ],
    },
    {
      id: 'e-prod-5', name: 'Portable Bluetooth Speaker', slug: 'portable-bluetooth-speaker', price: 149.00, compareAtPrice: 179.00,
      images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80'],
      category: 'Audio', tags: ['Portable', 'Outdoor'],
      rating: 4.6, reviewCount: 2345, badges: ['sale'],
      shortDescription: 'Waterproof speaker with 20-hour battery',
      description: 'Take your music anywhere with this rugged, waterproof speaker. 360° sound, 20-hour battery, and IP67 rating for pool and beach.',
      features: ['360° sound', 'IP67 waterproof', '20hr battery', 'Built-in mic', 'Party pairing'],
      variants: [
        { id: 'e-v-5-1', name: 'Black', sku: 'PBS-BLK', quantity: 180, options: { color: 'Black' } },
        { id: 'e-v-5-2', name: 'Blue', sku: 'PBS-BLU', quantity: 120, options: { color: 'Blue' } },
        { id: 'e-v-5-3', name: 'Red', sku: 'PBS-RED', quantity: 100, options: { color: 'Red' } },
      ],
    },
    {
      id: 'e-prod-6', name: 'Wireless Charging Pad', slug: 'wireless-charging-pad', price: 49.00,
      images: ['https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=800&q=80'],
      category: 'Accessories', tags: ['Charging', 'Essential'],
      rating: 4.5, reviewCount: 3456,
      shortDescription: 'Fast wireless charging for all devices',
      description: 'Charge your phone, earbuds, and watch simultaneously with our 3-in-1 wireless charging pad. Supports up to 15W fast charging.',
      features: ['15W fast charge', 'Universal compatibility', 'LED indicator', 'Slim design', 'Overheat protection'],
      variants: [
        { id: 'e-v-6-1', name: 'White', sku: 'WCP-WHT', quantity: 300, options: { color: 'White' } },
        { id: 'e-v-6-2', name: 'Black', sku: 'WCP-BLK', quantity: 280, options: { color: 'Black' } },
      ],
    },
    {
      id: 'e-prod-7', name: 'USB-C Hub 8-in-1', slug: 'usb-c-hub-8-in-1', price: 79.00,
      images: ['https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?w=800&q=80'],
      category: 'Accessories', tags: ['Connectivity', 'Essential'],
      rating: 4.4, reviewCount: 1890,
      shortDescription: 'Expand your laptop with 8 essential ports',
      description: 'Connect all your devices with this compact 8-in-1 hub. Includes HDMI, USB-A, USB-C, SD card, and ethernet ports.',
      features: ['4K HDMI output', '100W power delivery', 'Gigabit ethernet', 'SD + microSD', 'Aluminum body'],
      variants: [
        { id: 'e-v-7-1', name: 'Space Gray', sku: 'UCH-GRY', quantity: 200, options: { color: 'Space Gray' } },
        { id: 'e-v-7-2', name: 'Silver', sku: 'UCH-SLV', quantity: 180, options: { color: 'Silver' } },
      ],
    },
    {
      id: 'e-prod-8', name: '4K Webcam Pro', slug: '4k-webcam-pro', price: 179.00,
      images: ['https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=800&q=80'],
      category: 'Accessories', tags: ['Video', 'Work From Home'],
      rating: 4.7, reviewCount: 678, badges: ['new'],
      shortDescription: 'Professional 4K video for meetings and streaming',
      description: 'Look your best on video calls with this professional 4K webcam. Features auto-focus, light correction, and dual microphones.',
      features: ['4K @ 30fps', 'Auto light correction', 'Dual noise-canceling mics', 'Privacy cover', 'Tripod compatible'],
      variants: [
        { id: 'e-v-8-1', name: 'Black', sku: 'WC-BLK', quantity: 120, options: { color: 'Black' } },
      ],
    },
    {
      id: 'e-prod-9', name: 'Gaming Mouse RGB', slug: 'gaming-mouse-rgb', price: 89.00,
      images: ['https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80'],
      category: 'Gaming', tags: ['Mouse', 'RGB'],
      rating: 4.6, reviewCount: 1234,
      shortDescription: 'Precision gaming with 25K DPI sensor',
      description: 'Gain the competitive edge with our high-precision gaming mouse. Features a 25K DPI sensor, customizable RGB, and 8 programmable buttons.',
      features: ['25K DPI sensor', 'RGB lighting', '8 programmable buttons', 'Lightweight design', 'On-board memory'],
      variants: [
        { id: 'e-v-9-1', name: 'Black', sku: 'GM-BLK', quantity: 150, options: { color: 'Black' } },
        { id: 'e-v-9-2', name: 'White', sku: 'GM-WHT', quantity: 100, options: { color: 'White' } },
      ],
    },
    {
      id: 'e-prod-10', name: 'Mechanical Keyboard', slug: 'mechanical-keyboard', price: 159.00,
      images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80'],
      category: 'Gaming', tags: ['Keyboard', 'Mechanical'],
      rating: 4.8, reviewCount: 890, badges: ['trending'],
      shortDescription: 'Hot-swappable mechanical keyboard with RGB',
      description: 'Customize your typing experience with hot-swappable switches. Features per-key RGB, aluminum frame, and gasket mount for a premium feel.',
      features: ['Hot-swappable switches', 'Per-key RGB', 'Aluminum frame', 'Gasket mount', 'USB-C connection'],
      variants: [
        { id: 'e-v-10-1', name: 'Black / Red Switches', sku: 'MK-BLK-RED', quantity: 80, options: { color: 'Black', switches: 'Red' } },
        { id: 'e-v-10-2', name: 'Black / Brown Switches', sku: 'MK-BLK-BRN', quantity: 70, options: { color: 'Black', switches: 'Brown' } },
        { id: 'e-v-10-3', name: 'White / Red Switches', sku: 'MK-WHT-RED', quantity: 60, options: { color: 'White', switches: 'Red' } },
      ],
    },
  ],
  featuredProductIds: ['e-prod-1', 'e-prod-3', 'e-prod-4', 'e-prod-2'],
  crossSellRules: [
    { categoryId: 'e-cat-2', relatedCategories: ['e-cat-6'] },
    { categoryId: 'e-cat-4', relatedCategories: ['e-cat-3', 'e-cat-6'] },
  ],
};

// ==================== FOOD STORE ====================
const foodStore: DemoStoreConfig = {
  name: 'HARVEST BOX',
  tagline: 'Farm to Table',
  description: 'Organic, sustainable foods delivered fresh',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE DELIVERY ON YOUR FIRST ORDER | SUBSCRIBE & SAVE 20%',
  promotions: [
    { title: 'Spring Fresh Sale', subtitle: 'Seasonal produce at special prices', discount: '25%' },
    { title: 'Subscription Boxes', subtitle: 'Weekly curated boxes starting at $49', discount: '20%' },
  ],
  trustBadges: [
    { icon: 'Leaf', label: 'USDA Organic', description: 'Certified organic products' },
    { icon: 'Heart', label: 'Non-GMO', description: 'Verified non-GMO' },
    { icon: 'Truck', label: 'Fresh Delivery', description: 'Temperature controlled' },
    { icon: 'RefreshCw', label: 'Freshness Guarantee', description: '100% satisfaction' },
  ],
  socialProof: [
    { count: 75000, label: 'Active Subscribers' },
    { count: 4.9, label: 'Average Rating' },
    { count: 2000, label: 'Products' },
  ],
  categories: [
    { id: 'fd-cat-1', name: 'Fresh Produce', slug: 'fresh-produce', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80', description: 'Farm-fresh fruits and vegetables', productCount: 156, featured: true },
    { id: 'fd-cat-2', name: 'Pantry Staples', slug: 'pantry', image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=800&q=80', description: 'Essentials for your kitchen', productCount: 234, featured: true },
    { id: 'fd-cat-3', name: 'Snacks', slug: 'snacks', image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80', description: 'Healthy, guilt-free snacking', productCount: 189 },
    { id: 'fd-cat-4', name: 'Beverages', slug: 'beverages', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80', description: 'Refresh and energize', productCount: 134 },
    { id: 'fd-cat-5', name: 'Dairy & Eggs', slug: 'dairy-eggs', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80', description: 'Farm-fresh dairy products', productCount: 78 },
  ],
  products: [
    {
      id: 'fd-prod-1', name: 'Organic Mixed Berry Box', slug: 'organic-mixed-berries', price: 14.99,
      images: ['https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=800&q=80', 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=800&q=80'],
      category: 'Fresh Produce', tags: ['Organic', 'Fresh', 'Local'],
      rating: 4.9, reviewCount: 1234, badges: ['bestseller', 'eco'],
      shortDescription: 'Hand-picked strawberries, blueberries, and raspberries',
      description: 'A vibrant mix of organic berries picked at peak ripeness from local farms. Includes strawberries, blueberries, and raspberries.',
      features: ['100% Organic certified', 'Locally sourced', 'No pesticides', 'Picked same day', 'Recyclable packaging'],
      variants: [
        { id: 'fd-v-1-1', name: 'Small (1 lb)', sku: 'OMB-SM', quantity: 100, options: { size: 'Small' } },
        { id: 'fd-v-1-2', name: 'Large (2 lb)', sku: 'OMB-LG', price: 24.99, quantity: 75, options: { size: 'Large' } },
      ],
      crossSells: ['fd-prod-3', 'fd-prod-8'],
    },
    {
      id: 'fd-prod-2', name: 'Artisan Granola', slug: 'artisan-granola', price: 9.99,
      images: ['https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=800&q=80'],
      category: 'Snacks', tags: ['Breakfast', 'Healthy'],
      rating: 4.7, reviewCount: 890, badges: ['bestseller'],
      shortDescription: 'Crunchy oat clusters with honey and almonds',
      description: 'Handcrafted in small batches using rolled oats, raw honey, and roasted almonds. Perfect for breakfast or snacking.',
      variants: [
        { id: 'fd-v-2-1', name: 'Original (12 oz)', sku: 'AG-OG', quantity: 200, options: { flavor: 'Original' } },
        { id: 'fd-v-2-2', name: 'Maple Pecan (12 oz)', sku: 'AG-MP', quantity: 150, options: { flavor: 'Maple Pecan' } },
        { id: 'fd-v-2-3', name: 'Dark Chocolate (12 oz)', sku: 'AG-DC', quantity: 120, options: { flavor: 'Dark Chocolate' } },
      ],
    },
    {
      id: 'fd-prod-3', name: 'Cold-Pressed Juice Pack', slug: 'cold-pressed-juice-pack', price: 36.99,
      images: ['https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=800&q=80'],
      category: 'Beverages', tags: ['Juice', 'Detox'],
      rating: 4.8, reviewCount: 567, badges: ['new'],
      shortDescription: '6-pack of organic cold-pressed juices',
      description: 'Start your day with our 6-pack of cold-pressed juices. Includes Green Detox, Carrot Ginger, Beet Power, and more.',
      variants: [
        { id: 'fd-v-3-1', name: 'Variety Pack', sku: 'CPJ-VP', quantity: 80, options: { type: 'Variety Pack' } },
        { id: 'fd-v-3-2', name: 'Green Pack', sku: 'CPJ-GR', quantity: 60, options: { type: 'Green Pack' } },
      ],
    },
    {
      id: 'fd-prod-4', name: 'Extra Virgin Olive Oil', slug: 'extra-virgin-olive-oil', price: 24.99,
      images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=80'],
      category: 'Pantry Staples', tags: ['Italian', 'Premium'],
      rating: 4.9, reviewCount: 1456, badges: ['bestseller'],
      shortDescription: 'Cold-pressed from Tuscan olives',
      description: 'Imported directly from a family estate in Tuscany. Cold-pressed within hours of harvest for maximum flavor and freshness.',
      variants: [
        { id: 'fd-v-4-1', name: '500ml', sku: 'EVOO-500', quantity: 180, options: { size: '500ml' } },
        { id: 'fd-v-4-2', name: '1L', sku: 'EVOO-1L', price: 42.99, quantity: 120, options: { size: '1L' } },
      ],
    },
    {
      id: 'fd-prod-5', name: 'Farm Fresh Eggs', slug: 'farm-fresh-eggs', price: 8.99,
      images: ['https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&q=80'],
      category: 'Dairy & Eggs', tags: ['Organic', 'Local', 'Pasture-raised'],
      rating: 4.9, reviewCount: 2345, badges: ['eco'],
      shortDescription: 'Pasture-raised eggs from local farms',
      description: 'From hens raised on local pastures with plenty of room to roam. Rich, golden yolks with superior taste.',
      variants: [
        { id: 'fd-v-5-1', name: '1 Dozen', sku: 'FFE-12', quantity: 250, options: { quantity: '12 eggs' } },
        { id: 'fd-v-5-2', name: '2 Dozen', sku: 'FFE-24', price: 15.99, quantity: 150, options: { quantity: '24 eggs' } },
      ],
    },
    {
      id: 'fd-prod-6', name: 'Raw Honey', slug: 'raw-honey', price: 16.99,
      images: ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80'],
      category: 'Pantry Staples', tags: ['Raw', 'Local'],
      rating: 4.8, reviewCount: 678,
      shortDescription: 'Unfiltered, unpasteurized local honey',
      description: 'Pure, raw honey from local beekeepers. Never heated or filtered to preserve all natural enzymes and benefits.',
      variants: [
        { id: 'fd-v-6-1', name: 'Wildflower (12 oz)', sku: 'RH-WF', quantity: 100, options: { type: 'Wildflower' } },
        { id: 'fd-v-6-2', name: 'Clover (12 oz)', sku: 'RH-CV', quantity: 80, options: { type: 'Clover' } },
      ],
    },
    {
      id: 'fd-prod-7', name: 'Protein Energy Bars', slug: 'protein-energy-bars', price: 29.99, compareAtPrice: 34.99,
      images: ['https://images.unsplash.com/photo-1622484211148-c75496e81a62?w=800&q=80'],
      category: 'Snacks', tags: ['Protein', 'On-the-go'],
      rating: 4.5, reviewCount: 890, badges: ['sale'],
      shortDescription: '12-pack of plant-based protein bars',
      description: 'Fuel your day with 20g of plant-based protein per bar. Made with whole food ingredients and no artificial sweeteners.',
      variants: [
        { id: 'fd-v-7-1', name: 'Variety Pack (12)', sku: 'PEB-VP', quantity: 150, options: { pack: 'Variety' } },
        { id: 'fd-v-7-2', name: 'Chocolate (12)', sku: 'PEB-CH', quantity: 120, options: { pack: 'Chocolate' } },
        { id: 'fd-v-7-3', name: 'Peanut Butter (12)', sku: 'PEB-PB', quantity: 100, options: { pack: 'Peanut Butter' } },
      ],
    },
    {
      id: 'fd-prod-8', name: 'Greek Yogurt', slug: 'greek-yogurt', price: 7.99,
      images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80'],
      category: 'Dairy & Eggs', tags: ['Protein', 'Probiotic'],
      rating: 4.7, reviewCount: 1234,
      shortDescription: 'Thick, creamy Greek yogurt',
      description: 'Made with milk from grass-fed cows and strained for extra creaminess. High in protein and probiotics.',
      variants: [
        { id: 'fd-v-8-1', name: 'Plain (32 oz)', sku: 'GY-PL', quantity: 180, options: { flavor: 'Plain' } },
        { id: 'fd-v-8-2', name: 'Vanilla (32 oz)', sku: 'GY-VN', quantity: 150, options: { flavor: 'Vanilla' } },
        { id: 'fd-v-8-3', name: 'Honey (32 oz)', sku: 'GY-HN', quantity: 120, options: { flavor: 'Honey' } },
      ],
    },
    {
      id: 'fd-prod-9', name: 'Organic Coffee Beans', slug: 'organic-coffee-beans', price: 18.99,
      images: ['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80'],
      category: 'Beverages', tags: ['Coffee', 'Fair Trade'],
      rating: 4.8, reviewCount: 1567, badges: ['eco'],
      shortDescription: 'Fair trade, shade-grown coffee beans',
      description: 'Single-origin coffee beans from small-batch farmers. Fair trade certified and shade-grown for sustainability.',
      variants: [
        { id: 'fd-v-9-1', name: 'Medium Roast (12 oz)', sku: 'OCB-MR', quantity: 200, options: { roast: 'Medium' } },
        { id: 'fd-v-9-2', name: 'Dark Roast (12 oz)', sku: 'OCB-DR', quantity: 180, options: { roast: 'Dark' } },
        { id: 'fd-v-9-3', name: 'Light Roast (12 oz)', sku: 'OCB-LR', quantity: 120, options: { roast: 'Light' } },
      ],
    },
    {
      id: 'fd-prod-10', name: 'Nut Butter Sampler', slug: 'nut-butter-sampler', price: 32.99,
      images: ['https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=800&q=80'],
      category: 'Pantry Staples', tags: ['Nuts', 'Gift'],
      rating: 4.6, reviewCount: 456, badges: ['new'],
      shortDescription: '4-jar sampler of artisan nut butters',
      description: 'Explore our range of stone-ground nut butters. Includes Almond, Cashew, Peanut, and Hazelnut varieties.',
      variants: [
        { id: 'fd-v-10-1', name: 'Sampler Set', sku: 'NBS-SET', quantity: 80, options: {} },
      ],
    },
  ],
  featuredProductIds: ['fd-prod-1', 'fd-prod-4', 'fd-prod-5', 'fd-prod-9'],
  crossSellRules: [
    { categoryId: 'fd-cat-1', relatedCategories: ['fd-cat-5'] },
    { categoryId: 'fd-cat-2', relatedCategories: ['fd-cat-3', 'fd-cat-4'] },
  ],
};

// ==================== HEALTH/WELLNESS STORE ====================
const healthStore: DemoStoreConfig = {
  name: 'LUMINARA',
  tagline: 'Timeless Elegance',
  description: 'Fine jewelry and luxury accessories',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'COMPLIMENTARY GIFT WRAPPING | FREE SHIPPING & INSURANCE',
  promotions: [
    { title: 'Anniversary Collection', subtitle: 'Celebrate with our exclusive pieces', discount: '15%' },
    { title: 'Engagement Season', subtitle: 'Find the perfect ring', discount: '10%' },
  ],
  trustBadges: [
    { icon: 'Award', label: 'Certified Diamonds', description: 'GIA certified stones' },
    { icon: 'Shield', label: 'Lifetime Warranty', description: 'Free repairs & cleaning' },
    { icon: 'Heart', label: 'Ethically Sourced', description: 'Conflict-free guarantee' },
    { icon: 'RefreshCw', label: '60-Day Returns', description: 'Risk-free purchase' },
  ],
  socialProof: [
    { count: 25000, label: 'Happy Couples' },
    { count: 4.9, label: 'Average Rating' },
    { count: 50, label: 'Years of Excellence' },
  ],
  categories: [
    { id: 'h-cat-1', name: 'Engagement Rings', slug: 'engagement-rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80', description: 'Find the perfect symbol of love', productCount: 156, featured: true },
    { id: 'h-cat-2', name: 'Necklaces', slug: 'necklaces', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800&q=80', description: 'Elegant statement pieces', productCount: 189 },
    { id: 'h-cat-3', name: 'Earrings', slug: 'earrings', image: 'https://images.unsplash.com/photo-1588444650733-d2624a54c0cc?w=800&q=80', description: 'From studs to statement', productCount: 234, featured: true },
    { id: 'h-cat-4', name: 'Watches', slug: 'watches', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80', description: 'Timeless precision', productCount: 67 },
    { id: 'h-cat-5', name: 'Bracelets', slug: 'bracelets', image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80', description: 'Wrist adornments', productCount: 145 },
  ],
  products: [
    {
      id: 'h-prod-1', name: 'Classic Solitaire Diamond Ring', slug: 'classic-solitaire-diamond-ring', price: 4999.00,
      images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80', 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=80'],
      category: 'Engagement Rings', tags: ['Diamond', 'Classic'],
      rating: 4.9, reviewCount: 234, badges: ['bestseller'],
      shortDescription: '1 carat round brilliant diamond in platinum',
      description: 'A timeless solitaire featuring a GIA-certified 1 carat round brilliant diamond set in platinum. The four-prong setting maximizes light entry for exceptional brilliance.',
      features: ['GIA certified 1ct diamond', 'Platinum setting', 'VS1 clarity, G color', 'Excellent cut', 'Conflict-free sourced'],
      specifications: { 'Carat': '1.00ct', 'Cut': 'Round Brilliant', 'Clarity': 'VS1', 'Color': 'G', 'Metal': 'Platinum' },
      variants: [
        { id: 'h-v-1-1', name: 'Size 5', sku: 'SDR-5', quantity: 5, options: { size: '5' } },
        { id: 'h-v-1-2', name: 'Size 6', sku: 'SDR-6', quantity: 8, options: { size: '6' } },
        { id: 'h-v-1-3', name: 'Size 7', sku: 'SDR-7', quantity: 6, options: { size: '7' } },
      ],
      crossSells: ['h-prod-8', 'h-prod-5'],
    },
    {
      id: 'h-prod-2', name: 'Pearl Strand Necklace', slug: 'pearl-strand-necklace', price: 1299.00,
      images: ['https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800&q=80'],
      category: 'Necklaces', tags: ['Pearl', 'Classic'],
      rating: 4.8, reviewCount: 167,
      shortDescription: 'Lustrous Akoya pearl strand with 14k gold clasp',
      description: 'A strand of perfectly matched Akoya pearls, each 7-7.5mm, with a luxurious 14k gold clasp. The epitome of timeless elegance.',
      features: ['7-7.5mm Akoya pearls', '14k gold clasp', '18" length', 'Hand-knotted', 'High luster'],
      variants: [
        { id: 'h-v-2-1', name: '16" Choker', sku: 'PSN-16', price: 1199.00, quantity: 10, options: { length: '16"' } },
        { id: 'h-v-2-2', name: '18" Princess', sku: 'PSN-18', quantity: 15, options: { length: '18"' } },
        { id: 'h-v-2-3', name: '20" Matinee', sku: 'PSN-20', price: 1499.00, quantity: 8, options: { length: '20"' } },
      ],
    },
    {
      id: 'h-prod-3', name: 'Diamond Stud Earrings', slug: 'diamond-stud-earrings', price: 2499.00,
      images: ['https://images.unsplash.com/photo-1588444650733-d2624a54c0cc?w=800&q=80'],
      category: 'Earrings', tags: ['Diamond', 'Classic'],
      rating: 4.9, reviewCount: 312, badges: ['bestseller'],
      shortDescription: '1 carat total weight diamond studs in 18k gold',
      description: 'Classic diamond studs featuring matched round brilliant diamonds totaling 1 carat, set in 18k white gold with secure screw backs.',
      features: ['1ct total weight', '18k white gold', 'GIA certified', 'Screw back posts', 'Matched pair'],
      variants: [
        { id: 'h-v-3-1', name: 'White Gold', sku: 'DSE-WG', quantity: 20, options: { metal: 'White Gold' } },
        { id: 'h-v-3-2', name: 'Yellow Gold', sku: 'DSE-YG', quantity: 15, options: { metal: 'Yellow Gold' } },
      ],
    },
    {
      id: 'h-prod-4', name: 'Swiss Automatic Watch', slug: 'swiss-automatic-watch', price: 5999.00,
      images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80'],
      category: 'Watches', tags: ['Luxury', 'Automatic'],
      rating: 4.9, reviewCount: 89, badges: ['limited'],
      shortDescription: 'Swiss-made automatic movement in stainless steel',
      description: 'A sophisticated timepiece featuring a Swiss automatic movement, sapphire crystal, and exhibition caseback. Water resistant to 100m.',
      features: ['Swiss automatic movement', 'Sapphire crystal', 'Exhibition caseback', '100m water resistant', '42mm case'],
      variants: [
        { id: 'h-v-4-1', name: 'Steel Bracelet', sku: 'SAW-SB', quantity: 10, options: { strap: 'Steel Bracelet' } },
        { id: 'h-v-4-2', name: 'Leather Strap', sku: 'SAW-LS', price: 5499.00, quantity: 15, options: { strap: 'Leather' } },
      ],
    },
    {
      id: 'h-prod-5', name: 'Tennis Bracelet', slug: 'tennis-bracelet', price: 3499.00,
      images: ['https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80'],
      category: 'Bracelets', tags: ['Diamond', 'Classic'],
      rating: 4.8, reviewCount: 178, badges: ['trending'],
      shortDescription: '3 carat diamond tennis bracelet in 14k gold',
      description: 'A continuous line of brilliant diamonds totaling 3 carats, set in 14k white gold with a secure hidden clasp.',
      variants: [
        { id: 'h-v-5-1', name: '7" Length', sku: 'TB-7', quantity: 12, options: { length: '7"' } },
        { id: 'h-v-5-2', name: '7.5" Length', sku: 'TB-75', quantity: 10, options: { length: '7.5"' } },
      ],
    },
    {
      id: 'h-prod-6', name: 'Sapphire Drop Earrings', slug: 'sapphire-drop-earrings', price: 1899.00,
      images: ['https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80'],
      category: 'Earrings', tags: ['Sapphire', 'Gemstone'],
      rating: 4.7, reviewCount: 89, badges: ['new'],
      shortDescription: 'Ceylon sapphires with diamond halos',
      description: 'Stunning pear-shaped Ceylon sapphires surrounded by brilliant diamond halos, set in 18k white gold.',
      variants: [
        { id: 'h-v-6-1', name: 'Standard', sku: 'SDE-STD', quantity: 8, options: {} },
      ],
    },
    {
      id: 'h-prod-7', name: 'Gold Hoop Earrings', slug: 'gold-hoop-earrings', price: 599.00,
      images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80'],
      category: 'Earrings', tags: ['Gold', 'Everyday'],
      rating: 4.6, reviewCount: 456,
      shortDescription: 'Classic 14k gold hoops for everyday elegance',
      description: 'Perfectly weighted 14k gold hoops with a click-top closure. A wardrobe essential.',
      variants: [
        { id: 'h-v-7-1', name: '25mm', sku: 'GHE-25', quantity: 30, options: { size: '25mm' } },
        { id: 'h-v-7-2', name: '35mm', sku: 'GHE-35', quantity: 25, options: { size: '35mm' } },
        { id: 'h-v-7-3', name: '45mm', sku: 'GHE-45', price: 699.00, quantity: 20, options: { size: '45mm' } },
      ],
    },
    {
      id: 'h-prod-8', name: 'Diamond Eternity Band', slug: 'diamond-eternity-band', price: 2999.00,
      images: ['https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&q=80'],
      category: 'Engagement Rings', tags: ['Diamond', 'Wedding'],
      rating: 4.9, reviewCount: 234, badges: ['bestseller'],
      shortDescription: 'Full eternity band with 2ct total diamonds',
      description: 'A continuous circle of diamonds representing never-ending love. 2 carats of brilliant diamonds set in platinum.',
      variants: [
        { id: 'h-v-8-1', name: 'Size 5', sku: 'DEB-5', quantity: 8, options: { size: '5' } },
        { id: 'h-v-8-2', name: 'Size 6', sku: 'DEB-6', quantity: 10, options: { size: '6' } },
        { id: 'h-v-8-3', name: 'Size 7', sku: 'DEB-7', quantity: 7, options: { size: '7' } },
      ],
    },
    {
      id: 'h-prod-9', name: 'Emerald Pendant', slug: 'emerald-pendant', price: 1799.00,
      images: ['https://images.unsplash.com/photo-1622398925373-3f91b1e275f5?w=800&q=80'],
      category: 'Necklaces', tags: ['Emerald', 'Statement'],
      rating: 4.7, reviewCount: 112,
      shortDescription: 'Colombian emerald with diamond accent',
      description: 'A stunning 1.5ct Colombian emerald accented with brilliant diamonds, set in 18k yellow gold on an 18" chain.',
      variants: [
        { id: 'h-v-9-1', name: 'Standard', sku: 'EP-STD', quantity: 6, options: {} },
      ],
    },
    {
      id: 'h-prod-10', name: 'Men\'s Signet Ring', slug: 'mens-signet-ring', price: 899.00,
      images: ['https://images.unsplash.com/photo-1600721391776-b5cd0e0048f9?w=800&q=80'],
      category: 'Engagement Rings', tags: ['Men', 'Classic'],
      rating: 4.5, reviewCount: 78,
      shortDescription: 'Classic 14k gold signet ring',
      description: 'A distinguished signet ring crafted in solid 14k gold. Can be custom engraved with initials or family crest.',
      variants: [
        { id: 'h-v-10-1', name: 'Size 9', sku: 'MSR-9', quantity: 15, options: { size: '9' } },
        { id: 'h-v-10-2', name: 'Size 10', sku: 'MSR-10', quantity: 18, options: { size: '10' } },
        { id: 'h-v-10-3', name: 'Size 11', sku: 'MSR-11', quantity: 12, options: { size: '11' } },
      ],
    },
  ],
  featuredProductIds: ['h-prod-1', 'h-prod-3', 'h-prod-5', 'h-prod-4'],
  crossSellRules: [
    { categoryId: 'h-cat-1', relatedCategories: ['h-cat-5', 'h-cat-3'] },
  ],
};

// ==================== HOME STORE ====================
const homeStore: DemoStoreConfig = {
  name: 'NEST & CO',
  tagline: 'Modern Living',
  description: 'Curated furniture and décor for every room',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE DESIGN CONSULTATION | WHITE GLOVE DELIVERY AVAILABLE',
  promotions: [
    { title: 'Spring Refresh Sale', subtitle: 'Up to 40% off seasonal favorites', discount: '40%' },
    { title: 'Trade Program', subtitle: 'Exclusive pricing for designers', discount: '25%' },
  ],
  trustBadges: [
    { icon: 'Truck', label: 'White Glove Delivery', description: 'In-room placement' },
    { icon: 'RefreshCw', label: '90-Day Returns', description: 'Easy, free returns' },
    { icon: 'Award', label: 'Quality Guarantee', description: 'Built to last' },
    { icon: 'Heart', label: 'Design Help', description: 'Free consultations' },
  ],
  socialProof: [
    { count: 100000, label: 'Homes Furnished' },
    { count: 4.8, label: 'Average Rating' },
    { count: 5000, label: 'Products' },
  ],
  categories: [
    { id: 'hm-cat-1', name: 'Living Room', slug: 'living-room', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', description: 'Sofas, chairs, and living room essentials', productCount: 345, featured: true },
    { id: 'hm-cat-2', name: 'Bedroom', slug: 'bedroom', image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80', description: 'Beds, dressers, and bedroom furniture', productCount: 234, featured: true },
    { id: 'hm-cat-3', name: 'Dining', slug: 'dining', image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80', description: 'Dining tables, chairs, and bar furniture', productCount: 189 },
    { id: 'hm-cat-4', name: 'Lighting', slug: 'lighting', image: 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800&q=80', description: 'Lamps, pendants, and fixtures', productCount: 267 },
    { id: 'hm-cat-5', name: 'Décor', slug: 'decor', image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80', description: 'Art, mirrors, and decorative accents', productCount: 456 },
    { id: 'hm-cat-6', name: 'Outdoor', slug: 'outdoor', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', description: 'Patio furniture and outdoor living', productCount: 178 },
  ],
  products: [
    {
      id: 'hm-prod-1', name: 'Modern Velvet Sofa', slug: 'modern-velvet-sofa', price: 1899.00, compareAtPrice: 2299.00,
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80'],
      category: 'Living Room', tags: ['Velvet', 'Modern'],
      rating: 4.8, reviewCount: 456, badges: ['bestseller', 'sale'],
      shortDescription: 'Luxurious velvet sofa with brass legs',
      description: 'Sink into luxury with our bestselling velvet sofa. Features high-density foam cushions, solid hardwood frame, and elegant brass legs.',
      features: ['Performance velvet upholstery', 'High-density foam cushions', 'Solid hardwood frame', 'Brass-finished legs', 'Removable cushion covers'],
      specifications: { 'Dimensions': '84"W x 35"D x 32"H', 'Seat Height': '18"', 'Weight': '145 lbs', 'Capacity': '750 lbs' },
      variants: [
        { id: 'hm-v-1-1', name: 'Emerald Green', sku: 'MVS-EMR', quantity: 15, options: { color: 'Emerald Green' } },
        { id: 'hm-v-1-2', name: 'Navy Blue', sku: 'MVS-NAV', quantity: 12, options: { color: 'Navy Blue' } },
        { id: 'hm-v-1-3', name: 'Blush Pink', sku: 'MVS-BLU', quantity: 10, options: { color: 'Blush Pink' } },
        { id: 'hm-v-1-4', name: 'Charcoal', sku: 'MVS-CHR', quantity: 18, options: { color: 'Charcoal' } },
      ],
      crossSells: ['hm-prod-3', 'hm-prod-5'],
    },
    {
      id: 'hm-prod-2', name: 'Oak Dining Table', slug: 'oak-dining-table', price: 1299.00,
      images: ['https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80'],
      category: 'Dining', tags: ['Oak', 'Farmhouse'],
      rating: 4.7, reviewCount: 234, badges: ['trending'],
      shortDescription: 'Solid oak farmhouse dining table',
      description: 'Gather around this beautiful solid oak dining table. Features a natural finish that highlights the wood grain and sturdy trestle base.',
      features: ['Solid white oak', 'Natural oil finish', 'Seats 6-8', 'Trestle base', 'Made in USA'],
      specifications: { 'Dimensions': '72"L x 36"W x 30"H', 'Weight': '180 lbs', 'Seating': '6-8 people' },
      variants: [
        { id: 'hm-v-2-1', name: 'Natural Oak', sku: 'ODT-NAT', quantity: 10, options: { finish: 'Natural' } },
        { id: 'hm-v-2-2', name: 'Walnut Stain', sku: 'ODT-WAL', quantity: 8, options: { finish: 'Walnut' } },
      ],
    },
    {
      id: 'hm-prod-3', name: 'Linen Throw Pillows (Set of 2)', slug: 'linen-throw-pillows', price: 89.00,
      images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'],
      category: 'Décor', tags: ['Linen', 'Textiles'],
      rating: 4.6, reviewCount: 567,
      shortDescription: 'Stonewashed linen throw pillows',
      description: 'Add texture and comfort with our stonewashed linen throw pillows. Includes down-alternative inserts.',
      features: ['100% European linen', 'Stonewashed finish', 'Feather-down insert', 'Hidden zipper', '20" x 20"'],
      variants: [
        { id: 'hm-v-3-1', name: 'Natural', sku: 'LTP-NAT', quantity: 50, options: { color: 'Natural' } },
        { id: 'hm-v-3-2', name: 'Oatmeal', sku: 'LTP-OAT', quantity: 45, options: { color: 'Oatmeal' } },
        { id: 'hm-v-3-3', name: 'Slate', sku: 'LTP-SLT', quantity: 40, options: { color: 'Slate' } },
        { id: 'hm-v-3-4', name: 'Terracotta', sku: 'LTP-TER', quantity: 35, options: { color: 'Terracotta' } },
      ],
    },
    {
      id: 'hm-prod-4', name: 'Ceramic Table Lamp', slug: 'ceramic-table-lamp', price: 189.00,
      images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80'],
      category: 'Lighting', tags: ['Ceramic', 'Artisan'],
      rating: 4.8, reviewCount: 189, badges: ['new'],
      shortDescription: 'Handcrafted ceramic lamp with linen shade',
      description: 'Each lamp is handcrafted by skilled artisans, featuring unique glaze variations. Includes a natural linen shade.',
      features: ['Handcrafted ceramic base', 'Reactive glaze finish', 'Natural linen shade', '3-way switch', 'LED compatible'],
      variants: [
        { id: 'hm-v-4-1', name: 'White', sku: 'CTL-WHT', quantity: 25, options: { color: 'White' } },
        { id: 'hm-v-4-2', name: 'Ocean Blue', sku: 'CTL-BLU', quantity: 20, options: { color: 'Ocean Blue' } },
        { id: 'hm-v-4-3', name: 'Sage Green', sku: 'CTL-GRN', quantity: 18, options: { color: 'Sage Green' } },
      ],
    },
    {
      id: 'hm-prod-5', name: 'Handwoven Area Rug', slug: 'handwoven-area-rug', price: 549.00,
      images: ['https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80'],
      category: 'Décor', tags: ['Wool', 'Artisan'],
      rating: 4.7, reviewCount: 312, badges: ['bestseller'],
      shortDescription: 'Handwoven wool rug in neutral tones',
      description: 'Add warmth and texture with this handwoven wool rug. Made by skilled artisans using traditional techniques.',
      features: ['100% New Zealand wool', 'Handwoven', 'Natural dyes', 'Low pile', 'Reversible'],
      variants: [
        { id: 'hm-v-5-1', name: '5x7', sku: 'HAR-5x7', quantity: 20, options: { size: '5x7' } },
        { id: 'hm-v-5-2', name: '8x10', sku: 'HAR-8x10', price: 899.00, quantity: 15, options: { size: '8x10' } },
        { id: 'hm-v-5-3', name: '9x12', sku: 'HAR-9x12', price: 1199.00, quantity: 10, options: { size: '9x12' } },
      ],
    },
    {
      id: 'hm-prod-6', name: 'Platform Bed Frame', slug: 'platform-bed-frame', price: 899.00,
      images: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80'],
      category: 'Bedroom', tags: ['Modern', 'Minimalist'],
      rating: 4.6, reviewCount: 245,
      shortDescription: 'Low-profile platform bed in solid walnut',
      description: 'Clean lines and quality craftsmanship define this platform bed. Solid walnut construction with a natural oil finish.',
      features: ['Solid American walnut', 'Low profile design', 'No box spring needed', 'Easy assembly', 'Slat system included'],
      variants: [
        { id: 'hm-v-6-1', name: 'Queen', sku: 'PBF-Q', quantity: 12, options: { size: 'Queen' } },
        { id: 'hm-v-6-2', name: 'King', sku: 'PBF-K', price: 1099.00, quantity: 8, options: { size: 'King' } },
        { id: 'hm-v-6-3', name: 'Cal King', sku: 'PBF-CK', price: 1099.00, quantity: 6, options: { size: 'Cal King' } },
      ],
    },
    {
      id: 'hm-prod-7', name: 'Brass Floor Mirror', slug: 'brass-floor-mirror', price: 699.00,
      images: ['https://images.unsplash.com/photo-1618220179428-22790b461013?w=800&q=80'],
      category: 'Décor', tags: ['Brass', 'Statement'],
      rating: 4.8, reviewCount: 134, badges: ['trending'],
      shortDescription: 'Full-length mirror with brass frame',
      description: 'Make a statement with this stunning floor mirror. Antiqued brass frame adds warmth and character.',
      features: ['Antiqued brass frame', 'Full-length design', 'Leans or wall mount', 'Beveled edge', '70" x 30"'],
      variants: [
        { id: 'hm-v-7-1', name: 'Brass', sku: 'BFM-BRS', quantity: 15, options: { finish: 'Brass' } },
        { id: 'hm-v-7-2', name: 'Black', sku: 'BFM-BLK', quantity: 12, options: { finish: 'Black' } },
      ],
    },
    {
      id: 'hm-prod-8', name: 'Outdoor Lounge Chair', slug: 'outdoor-lounge-chair', price: 449.00,
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'],
      category: 'Outdoor', tags: ['Teak', 'Weather-resistant'],
      rating: 4.7, reviewCount: 189, badges: ['new'],
      shortDescription: 'Solid teak lounge chair for outdoor living',
      description: 'Crafted from sustainably sourced teak, this lounge chair is built to weather the elements beautifully.',
      features: ['Solid plantation teak', 'Weather resistant', 'Adjustable recline', 'Stainless steel hardware', 'Cushion sold separately'],
      variants: [
        { id: 'hm-v-8-1', name: 'Natural Teak', sku: 'OLC-NAT', quantity: 20, options: { finish: 'Natural' } },
      ],
    },
    {
      id: 'hm-prod-9', name: 'Linen Duvet Cover Set', slug: 'linen-duvet-cover-set', price: 299.00, compareAtPrice: 349.00,
      images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80'],
      category: 'Bedroom', tags: ['Linen', 'Bedding'],
      rating: 4.9, reviewCount: 567, badges: ['sale', 'bestseller'],
      shortDescription: 'Stonewashed Belgian linen duvet set',
      description: 'Sleep in luxury with our stonewashed Belgian linen duvet set. Gets softer with every wash.',
      features: ['100% Belgian linen', 'Stonewashed finish', 'Includes 2 shams', 'Button closure', 'OEKO-TEX certified'],
      variants: [
        { id: 'hm-v-9-1', name: 'White / Queen', sku: 'LDS-WHT-Q', quantity: 30, options: { color: 'White', size: 'Queen' } },
        { id: 'hm-v-9-2', name: 'White / King', sku: 'LDS-WHT-K', price: 349.00, quantity: 25, options: { color: 'White', size: 'King' } },
        { id: 'hm-v-9-3', name: 'Sage / Queen', sku: 'LDS-SAG-Q', quantity: 20, options: { color: 'Sage', size: 'Queen' } },
        { id: 'hm-v-9-4', name: 'Sage / King', sku: 'LDS-SAG-K', price: 349.00, quantity: 18, options: { color: 'Sage', size: 'King' } },
      ],
    },
    {
      id: 'hm-prod-10', name: 'Ceramic Vase Set', slug: 'ceramic-vase-set', price: 129.00,
      images: ['https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=800&q=80'],
      category: 'Décor', tags: ['Ceramic', 'Artisan'],
      rating: 4.5, reviewCount: 234,
      shortDescription: 'Set of 3 handcrafted ceramic vases',
      description: 'Display flowers or stand alone as sculptural objects. Each set includes three coordinating vases in varying heights.',
      features: ['Handcrafted ceramic', 'Matte glaze finish', 'Set of 3', 'Watertight', 'Unique variations'],
      variants: [
        { id: 'hm-v-10-1', name: 'White', sku: 'CVS-WHT', quantity: 40, options: { color: 'White' } },
        { id: 'hm-v-10-2', name: 'Terracotta', sku: 'CVS-TER', quantity: 30, options: { color: 'Terracotta' } },
        { id: 'hm-v-10-3', name: 'Sage', sku: 'CVS-SAG', quantity: 25, options: { color: 'Sage' } },
      ],
    },
  ],
  featuredProductIds: ['hm-prod-1', 'hm-prod-2', 'hm-prod-5', 'hm-prod-9'],
  crossSellRules: [
    { categoryId: 'hm-cat-1', relatedCategories: ['hm-cat-4', 'hm-cat-5'] },
    { categoryId: 'hm-cat-2', relatedCategories: ['hm-cat-4', 'hm-cat-5'] },
  ],
};

// ==================== TOYS/KIDS STORE ====================
const toysStore: DemoStoreConfig = {
  name: 'WONDER WORLD',
  tagline: 'Play & Grow',
  description: 'Thoughtfully designed toys and essentials for children',
  currency: 'USD',
  currencySymbol: '$',
  announcement: 'FREE GIFT WRAPPING | SAFE & NON-TOXIC PRODUCTS ONLY',
  promotions: [
    { title: 'Birthday Sale', subtitle: 'Celebrate with up to 30% off party favorites', discount: '30%' },
    { title: 'Back to School', subtitle: 'Educational essentials for learning', discount: '25%' },
  ],
  trustBadges: [
    { icon: 'Shield', label: 'Child Safe', description: 'CPSC compliant' },
    { icon: 'Leaf', label: 'Non-Toxic', description: 'No harmful chemicals' },
    { icon: 'RefreshCw', label: 'Easy Returns', description: '60-day returns' },
    { icon: 'Gift', label: 'Gift Ready', description: 'Free gift wrapping' },
  ],
  socialProof: [
    { count: 150000, label: 'Happy Families' },
    { count: 4.9, label: 'Parent Rating' },
    { count: 3000, label: 'Products' },
  ],
  categories: [
    { id: 'ty-cat-1', name: 'Toys', slug: 'toys', image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&q=80', description: 'Imaginative play for all ages', productCount: 456, featured: true },
    { id: 'ty-cat-2', name: 'Clothing', slug: 'clothing', image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80', description: 'Comfortable, adorable styles', productCount: 567, featured: true },
    { id: 'ty-cat-3', name: 'Educational', slug: 'educational', image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80', description: 'Learn through play', productCount: 234, featured: true },
    { id: 'ty-cat-4', name: 'Outdoor', slug: 'outdoor', image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80', description: 'Active adventures', productCount: 178 },
    { id: 'ty-cat-5', name: 'Baby & Toddler', slug: 'baby-toddler', image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80', description: 'For the littlest ones', productCount: 312 },
  ],
  products: [
    {
      id: 'ty-prod-1', name: 'Wooden Building Blocks (100 Pieces)', slug: 'wooden-building-blocks', price: 49.99,
      images: ['https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&q=80', 'https://images.unsplash.com/photo-1560859251-d563a49c5e4a?w=800&q=80'],
      category: 'Toys', tags: ['Wooden', 'Educational', 'Age 2+'],
      rating: 4.9, reviewCount: 678, badges: ['bestseller', 'eco'],
      shortDescription: 'Natural wood blocks in various shapes and colors',
      description: 'Encourage creativity and motor skills with our premium wooden building blocks. Made from sustainably sourced hardwood with non-toxic, water-based paints.',
      features: ['100 pieces', 'Natural hardwood', 'Non-toxic paint', 'Canvas storage bag', 'Ages 2+'],
      variants: [
        { id: 'ty-v-1-1', name: 'Natural', sku: 'WBB-NAT', quantity: 100, options: { style: 'Natural' } },
        { id: 'ty-v-1-2', name: 'Rainbow', sku: 'WBB-RNB', quantity: 80, options: { style: 'Rainbow' } },
      ],
      crossSells: ['ty-prod-3', 'ty-prod-5'],
    },
    {
      id: 'ty-prod-2', name: 'Organic Cotton Pajama Set', slug: 'organic-cotton-pajamas', price: 34.99,
      images: ['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80'],
      category: 'Clothing', tags: ['Organic', 'Sleepwear'],
      rating: 4.8, reviewCount: 890, badges: ['bestseller'],
      shortDescription: 'Super soft organic cotton two-piece set',
      description: 'Sweet dreams in super soft organic cotton. GOTS certified, gentle on sensitive skin, and designed for easy dressing.',
      features: ['100% GOTS organic cotton', 'Tagless comfort', 'Snug fit', 'Easy dressing snaps', 'Machine washable'],
      variants: [
        { id: 'ty-v-2-1', name: 'Stars / 2T', sku: 'OCP-STR-2T', quantity: 40, options: { print: 'Stars', size: '2T' } },
        { id: 'ty-v-2-2', name: 'Stars / 3T', sku: 'OCP-STR-3T', quantity: 45, options: { print: 'Stars', size: '3T' } },
        { id: 'ty-v-2-3', name: 'Stars / 4T', sku: 'OCP-STR-4T', quantity: 35, options: { print: 'Stars', size: '4T' } },
        { id: 'ty-v-2-4', name: 'Animals / 2T', sku: 'OCP-ANI-2T', quantity: 38, options: { print: 'Animals', size: '2T' } },
        { id: 'ty-v-2-5', name: 'Animals / 3T', sku: 'OCP-ANI-3T', quantity: 42, options: { print: 'Animals', size: '3T' } },
      ],
    },
    {
      id: 'ty-prod-3', name: 'Interactive Learning Tablet', slug: 'interactive-learning-tablet', price: 59.99,
      images: ['https://images.unsplash.com/photo-1596070547738-15c67a1e91c0?w=800&q=80'],
      category: 'Educational', tags: ['Electronic', 'Learning', 'Age 3+'],
      rating: 4.7, reviewCount: 456, badges: ['trending'],
      shortDescription: 'Screen-free educational tablet with 30+ activities',
      description: 'Engage young minds without screens. Features touch-responsive activities for letters, numbers, shapes, and music.',
      features: ['Screen-free learning', '30+ activities', 'Volume control', 'Batteries included', 'Ages 3-6'],
      variants: [
        { id: 'ty-v-3-1', name: 'Blue', sku: 'ILT-BLU', quantity: 60, options: { color: 'Blue' } },
        { id: 'ty-v-3-2', name: 'Pink', sku: 'ILT-PNK', quantity: 55, options: { color: 'Pink' } },
        { id: 'ty-v-3-3', name: 'Green', sku: 'ILT-GRN', quantity: 50, options: { color: 'Green' } },
      ],
    },
    {
      id: 'ty-prod-4', name: 'Outdoor Play Tent', slug: 'outdoor-play-tent', price: 79.99,
      images: ['https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80'],
      category: 'Outdoor', tags: ['Play', 'Outdoor', 'Imagination'],
      rating: 4.6, reviewCount: 234, badges: ['new'],
      shortDescription: 'Colorful play tent for indoor and outdoor adventures',
      description: 'Create a special hideaway indoors or out. Easy pop-up design with mesh windows and roll-up door.',
      features: ['Easy pop-up setup', 'Indoor/outdoor use', 'Mesh windows', 'Carry bag included', 'Ages 3+'],
      variants: [
        { id: 'ty-v-4-1', name: 'Rainbow Castle', sku: 'OPT-RNB', quantity: 40, options: { design: 'Rainbow Castle' } },
        { id: 'ty-v-4-2', name: 'Space Explorer', sku: 'OPT-SPC', quantity: 35, options: { design: 'Space Explorer' } },
      ],
    },
    {
      id: 'ty-prod-5', name: 'Plush Unicorn', slug: 'plush-unicorn', price: 29.99,
      images: ['https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80'],
      category: 'Toys', tags: ['Plush', 'Cuddly'],
      rating: 4.9, reviewCount: 1234, badges: ['bestseller'],
      shortDescription: 'Super soft plush unicorn friend',
      description: 'Meet your new best friend! This huggable unicorn features the softest plush fur and sparkly details.',
      features: ['Ultra-soft plush', 'Embroidered details', 'Machine washable', 'All ages', '15" tall'],
      variants: [
        { id: 'ty-v-5-1', name: 'Rainbow', sku: 'PU-RNB', quantity: 100, options: { color: 'Rainbow' } },
        { id: 'ty-v-5-2', name: 'Pink', sku: 'PU-PNK', quantity: 80, options: { color: 'Pink' } },
        { id: 'ty-v-5-3', name: 'Purple', sku: 'PU-PRP', quantity: 75, options: { color: 'Purple' } },
      ],
    },
    {
      id: 'ty-prod-6', name: 'Art Supply Kit', slug: 'art-supply-kit', price: 44.99,
      images: ['https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80'],
      category: 'Educational', tags: ['Art', 'Creative', 'Age 5+'],
      rating: 4.7, reviewCount: 345, badges: ['trending'],
      shortDescription: '150-piece art set in wooden case',
      description: 'Inspire creativity with this comprehensive art kit. Includes crayons, markers, colored pencils, paints, and more.',
      features: ['150 pieces', 'Wooden storage case', 'Non-toxic materials', 'Portable', 'Ages 5+'],
      variants: [
        { id: 'ty-v-6-1', name: 'Standard', sku: 'ASK-STD', quantity: 60, options: {} },
      ],
    },
    {
      id: 'ty-prod-7', name: 'Balance Bike', slug: 'balance-bike', price: 99.99,
      images: ['https://images.unsplash.com/photo-1611771348412-7e46c2c8c8b4?w=800&q=80'],
      category: 'Outdoor', tags: ['Bike', 'Balance', 'Age 2-5'],
      rating: 4.8, reviewCount: 567, badges: ['bestseller'],
      shortDescription: 'Lightweight balance bike for beginners',
      description: 'Build confidence and balance skills with our lightweight aluminum balance bike. Adjustable seat grows with your child.',
      features: ['Lightweight aluminum', 'Adjustable seat', 'Puncture-proof tires', 'Ergonomic grips', 'Ages 2-5'],
      variants: [
        { id: 'ty-v-7-1', name: 'Red', sku: 'BB-RED', quantity: 40, options: { color: 'Red' } },
        { id: 'ty-v-7-2', name: 'Blue', sku: 'BB-BLU', quantity: 45, options: { color: 'Blue' } },
        { id: 'ty-v-7-3', name: 'Pink', sku: 'BB-PNK', quantity: 35, options: { color: 'Pink' } },
      ],
    },
    {
      id: 'ty-prod-8', name: 'Baby Soft Books Set', slug: 'baby-soft-books', price: 24.99,
      images: ['https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&q=80'],
      category: 'Baby & Toddler', tags: ['Books', 'Sensory', 'Age 0-2'],
      rating: 4.9, reviewCount: 890, badges: ['bestseller'],
      shortDescription: 'Set of 6 crinkly soft books for babies',
      description: 'Introduce the love of reading early with these sensory-rich soft books. Features crinkle pages, textures, and bright colors.',
      features: ['6 books included', 'Crinkle pages', 'Various textures', 'Machine washable', 'Ages 0-2'],
      variants: [
        { id: 'ty-v-8-1', name: 'Standard Set', sku: 'BSB-SET', quantity: 80, options: {} },
      ],
    },
    {
      id: 'ty-prod-9', name: 'Wooden Train Set', slug: 'wooden-train-set', price: 69.99, compareAtPrice: 79.99,
      images: ['https://images.unsplash.com/photo-1596568635119-cf69f1f0f5f5?w=800&q=80'],
      category: 'Toys', tags: ['Wooden', 'Train', 'Age 3+'],
      rating: 4.8, reviewCount: 456, badges: ['sale'],
      shortDescription: '50-piece wooden train set with table-top layout',
      description: 'Hours of imaginative play with this classic wooden train set. Compatible with other major wooden train brands.',
      features: ['50 pieces', 'Compatible with major brands', 'Natural wood', 'Non-toxic finish', 'Ages 3+'],
      variants: [
        { id: 'ty-v-9-1', name: 'Standard', sku: 'WTS-STD', quantity: 50, options: {} },
      ],
    },
    {
      id: 'ty-prod-10', name: 'Kids Rain Boots', slug: 'kids-rain-boots', price: 34.99,
      images: ['https://images.unsplash.com/photo-1518806118471-f28b20a1d79d?w=800&q=80'],
      category: 'Clothing', tags: ['Footwear', 'Outdoor'],
      rating: 4.6, reviewCount: 345,
      shortDescription: 'Waterproof rain boots with fun prints',
      description: 'Splash through puddles in style! Waterproof natural rubber boots with pull-handles for easy on and off.',
      features: ['100% waterproof', 'Natural rubber', 'Pull handles', 'Non-slip sole', 'Easy clean'],
      variants: [
        { id: 'ty-v-10-1', name: 'Dinosaurs / 8', sku: 'KRB-DIN-8', quantity: 30, options: { print: 'Dinosaurs', size: '8' } },
        { id: 'ty-v-10-2', name: 'Dinosaurs / 10', sku: 'KRB-DIN-10', quantity: 28, options: { print: 'Dinosaurs', size: '10' } },
        { id: 'ty-v-10-3', name: 'Unicorns / 8', sku: 'KRB-UNI-8', quantity: 25, options: { print: 'Unicorns', size: '8' } },
        { id: 'ty-v-10-4', name: 'Unicorns / 10', sku: 'KRB-UNI-10', quantity: 22, options: { print: 'Unicorns', size: '10' } },
      ],
    },
  ],
  featuredProductIds: ['ty-prod-1', 'ty-prod-2', 'ty-prod-5', 'ty-prod-7'],
  crossSellRules: [
    { categoryId: 'ty-cat-1', relatedCategories: ['ty-cat-3'] },
    { categoryId: 'ty-cat-2', relatedCategories: ['ty-cat-5'] },
  ],
};

// Export all stores
export const demoStores: Record<ThemeId, DemoStoreConfig> = {
  fashion: fashionStore,
  cosmetics: cosmeticsStore,
  electronics: electronicsStore,
  food: foodStore,
  health: healthStore,
  home: homeStore,
  toys: toysStore,
};

export function getDemoStore(themeId: ThemeId): DemoStoreConfig {
  return demoStores[themeId] || demoStores.fashion;
}

export function getFeaturedProducts(themeId: ThemeId): DemoProductComplete[] {
  const store = getDemoStore(themeId);
  return store.featuredProductIds
    .map(id => store.products.find(p => p.id === id))
    .filter((p): p is DemoProductComplete => p !== undefined);
}

export function getProductCrossSells(themeId: ThemeId, productId: string): DemoProductComplete[] {
  const store = getDemoStore(themeId);
  const product = store.products.find(p => p.id === productId);
  if (!product?.crossSells) return [];
  
  return product.crossSells
    .map(id => store.products.find(p => p.id === id))
    .filter((p): p is DemoProductComplete => p !== undefined);
}
