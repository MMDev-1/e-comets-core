// Demo Content for Theme Previews - Professional Imagery & Copy
import { ThemeId } from '@/themes/types';

export interface DemoProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  tags: string[];
  rating: number;
  reviewCount: number;
}

export interface DemoCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  productCount: number;
}

export interface DemoHero {
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
}

export interface DemoBanner {
  title: string;
  subtitle: string;
  image: string;
  link: string;
}

export interface ThemeDemoContent {
  hero: DemoHero;
  secondaryHero?: DemoHero;
  banners: DemoBanner[];
  categories: DemoCategory[];
  products: DemoProduct[];
  featuredProducts: DemoProduct[];
  announcement: string;
  trustBadges: string[];
}

// Professional Unsplash Images per Category
const fashionImages = {
  hero: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&q=80',
  women: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80',
  men: 'https://images.unsplash.com/photo-1507680434567-5739c80be1ac?w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=80',
  shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80',
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    'https://images.unsplash.com/photo-1475178626620-a4d074967f8c?w=600&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80',
    'https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=600&q=80',
    'https://images.unsplash.com/photo-1495121605193-b116b5b9c5fe?w=600&q=80',
  ],
};

const beautyImages = {
  hero: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920&q=80',
  skincare: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  makeup: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80',
  fragrance: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80',
  haircare: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80',
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80',
    'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&q=80',
    'https://images.unsplash.com/photo-1631730486784-5e7d7a6e85b6?w=600&q=80',
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80',
    'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80',
    'https://images.unsplash.com/photo-1617897903246-719242758050?w=600&q=80',
  ],
};

const electronicsImages = {
  hero: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1920&q=80',
  phones: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
  laptops: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
  audio: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
  gaming: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=80',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80',
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80',
    'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&q=80',
    'https://images.unsplash.com/photo-1606318801954-d46d46d3360a?w=600&q=80',
    'https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?w=600&q=80',
  ],
};

const foodImages = {
  hero: 'https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?w=1920&q=80',
  organic: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
  snacks: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
  beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80',
  pantry: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=600&q=80',
    'https://images.unsplash.com/photo-1571942676516-bcab84649e44?w=600&q=80',
    'https://images.unsplash.com/photo-1612257416648-ee7a6c5d49d4?w=600&q=80',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
    'https://images.unsplash.com/photo-1567306301408-9b74779a11af?w=600&q=80',
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80',
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80',
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80',
  ],
};

const jewelryImages = {
  hero: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&q=80',
  rings: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80',
  necklaces: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800&q=80',
  watches: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80',
  earrings: 'https://images.unsplash.com/photo-1588444650733-d2624a54c0cc?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&q=80',
    'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600&q=80',
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&q=80',
    'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600&q=80',
    'https://images.unsplash.com/photo-1619119069152-a2b331eb392a?w=600&q=80',
    'https://images.unsplash.com/photo-1600721391776-b5cd0e0048f9?w=600&q=80',
    'https://images.unsplash.com/photo-1622398925373-3f91b1e275f5?w=600&q=80',
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80',
  ],
};

const homeImages = {
  hero: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1920&q=80',
  furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
  decor: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80',
  lighting: 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800&q=80',
  outdoor: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80',
    'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600&q=80',
    'https://images.unsplash.com/photo-1618220179428-22790b461013?w=600&q=80',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=80',
    'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600&q=80',
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&q=80',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80',
  ],
};

const kidsImages = {
  hero: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1920&q=80',
  toys: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&q=80',
  clothing: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80',
  educational: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80',
  outdoor: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80',
  products: [
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&q=80',
    'https://images.unsplash.com/photo-1596070547738-15c67a1e91c0?w=600&q=80',
    'https://images.unsplash.com/photo-1560859251-d563a49c5e4a?w=600&q=80',
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&q=80',
    'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=600&q=80',
    'https://images.unsplash.com/photo-1611771348412-7e46c2c8c8b4?w=600&q=80',
    'https://images.unsplash.com/photo-1518806118471-f28b20a1d79d?w=600&q=80',
    'https://images.unsplash.com/photo-1596568635119-cf69f1f0f5f5?w=600&q=80',
  ],
};

// Demo Content per Theme
export const themeDemoContent: Record<ThemeId, ThemeDemoContent> = {
  fashion: {
    hero: {
      title: 'New Season',
      subtitle: 'Discover the latest trends in contemporary fashion',
      image: fashionImages.hero,
      ctaText: 'Shop Collection',
      ctaLink: '/products',
    },
    secondaryHero: {
      title: 'Summer Sale',
      subtitle: 'Up to 50% off selected items',
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1920&q=80',
      ctaText: 'Shop Sale',
      ctaLink: '/products?sale=true',
    },
    banners: [
      { title: 'Women', subtitle: 'New Arrivals', image: fashionImages.women, link: '/category/women' },
      { title: 'Men', subtitle: 'Spring Collection', image: fashionImages.men, link: '/category/men' },
    ],
    categories: [
      { id: '1', name: 'Women', slug: 'women', image: fashionImages.women, description: 'Curated collection for her', productCount: 248 },
      { id: '2', name: 'Men', slug: 'men', image: fashionImages.men, description: 'Essential pieces for him', productCount: 186 },
      { id: '3', name: 'Accessories', slug: 'accessories', image: fashionImages.accessories, description: 'Complete your look', productCount: 124 },
      { id: '4', name: 'Shoes', slug: 'shoes', image: fashionImages.shoes, description: 'Step into style', productCount: 89 },
    ],
    products: [
      { id: 'p1', name: 'Oversized Wool Coat', slug: 'oversized-wool-coat', price: 249.00, compareAtPrice: 329.00, images: [fashionImages.products[0], fashionImages.products[1]], category: 'Women', tags: ['New', 'Trending'], rating: 4.8, reviewCount: 124 },
      { id: 'p2', name: 'Slim Fit Blazer', slug: 'slim-fit-blazer', price: 189.00, images: [fashionImages.products[1], fashionImages.products[0]], category: 'Men', tags: ['Bestseller'], rating: 4.6, reviewCount: 89 },
      { id: 'p3', name: 'Silk Midi Dress', slug: 'silk-midi-dress', price: 159.00, images: [fashionImages.products[2], fashionImages.products[3]], category: 'Women', tags: ['New'], rating: 4.9, reviewCount: 67 },
      { id: 'p4', name: 'Premium Sneakers', slug: 'premium-sneakers', price: 129.00, images: [fashionImages.products[3], fashionImages.products[2]], category: 'Shoes', tags: [], rating: 4.7, reviewCount: 234 },
      { id: 'p5', name: 'Leather Crossbody Bag', slug: 'leather-crossbody', price: 179.00, images: [fashionImages.products[4], fashionImages.products[5]], category: 'Accessories', tags: ['Trending'], rating: 4.5, reviewCount: 156 },
      { id: 'p6', name: 'Cashmere Sweater', slug: 'cashmere-sweater', price: 219.00, compareAtPrice: 279.00, images: [fashionImages.products[5], fashionImages.products[4]], category: 'Women', tags: ['Sale'], rating: 4.8, reviewCount: 98 },
      { id: 'p7', name: 'Tailored Trousers', slug: 'tailored-trousers', price: 89.00, images: [fashionImages.products[6], fashionImages.products[7]], category: 'Men', tags: [], rating: 4.4, reviewCount: 178 },
      { id: 'p8', name: 'Statement Earrings', slug: 'statement-earrings', price: 49.00, images: [fashionImages.products[7], fashionImages.products[6]], category: 'Accessories', tags: ['New'], rating: 4.6, reviewCount: 45 },
    ],
    featuredProducts: [],
    announcement: 'FREE SHIPPING ON ORDERS OVER $100 | EASY RETURNS',
    trustBadges: ['Free Shipping', 'Easy Returns', 'Secure Payment', 'Authentic Products'],
  },
  
  cosmetics: {
    hero: {
      title: 'Glow Different',
      subtitle: 'Premium skincare and makeup for your unique beauty',
      image: beautyImages.hero,
      ctaText: 'Shop Bestsellers',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Skincare', subtitle: 'Radiant Results', image: beautyImages.skincare, link: '/category/skincare' },
      { title: 'Makeup', subtitle: 'Express Yourself', image: beautyImages.makeup, link: '/category/makeup' },
    ],
    categories: [
      { id: '1', name: 'Skincare', slug: 'skincare', image: beautyImages.skincare, description: 'Transform your routine', productCount: 312 },
      { id: '2', name: 'Makeup', slug: 'makeup', image: beautyImages.makeup, description: 'Color your world', productCount: 428 },
      { id: '3', name: 'Fragrance', slug: 'fragrance', image: beautyImages.fragrance, description: 'Signature scents', productCount: 156 },
      { id: '4', name: 'Haircare', slug: 'haircare', image: beautyImages.haircare, description: 'Healthy, beautiful hair', productCount: 189 },
    ],
    products: [
      { id: 'p1', name: 'Vitamin C Serum', slug: 'vitamin-c-serum', price: 68.00, images: [beautyImages.products[0], beautyImages.products[1]], category: 'Skincare', tags: ['Bestseller'], rating: 4.9, reviewCount: 2341 },
      { id: 'p2', name: 'Hydrating Moisturizer', slug: 'hydrating-moisturizer', price: 52.00, images: [beautyImages.products[1], beautyImages.products[0]], category: 'Skincare', tags: ['New'], rating: 4.7, reviewCount: 1567 },
      { id: 'p3', name: 'Matte Lipstick Set', slug: 'matte-lipstick-set', price: 45.00, images: [beautyImages.products[2], beautyImages.products[3]], category: 'Makeup', tags: ['Trending'], rating: 4.6, reviewCount: 892 },
      { id: 'p4', name: 'Eau de Parfum', slug: 'eau-de-parfum', price: 125.00, images: [beautyImages.products[3], beautyImages.products[2]], category: 'Fragrance', tags: ['Luxury'], rating: 4.8, reviewCount: 456 },
      { id: 'p5', name: 'Retinol Night Cream', slug: 'retinol-night-cream', price: 78.00, compareAtPrice: 98.00, images: [beautyImages.products[4], beautyImages.products[5]], category: 'Skincare', tags: ['Sale'], rating: 4.8, reviewCount: 1234 },
      { id: 'p6', name: 'Eyeshadow Palette', slug: 'eyeshadow-palette', price: 58.00, images: [beautyImages.products[5], beautyImages.products[4]], category: 'Makeup', tags: [], rating: 4.5, reviewCount: 678 },
      { id: 'p7', name: 'Hair Repair Mask', slug: 'hair-repair-mask', price: 42.00, images: [beautyImages.products[6], beautyImages.products[7]], category: 'Haircare', tags: ['New'], rating: 4.7, reviewCount: 345 },
      { id: 'p8', name: 'Foundation SPF 30', slug: 'foundation-spf', price: 48.00, images: [beautyImages.products[7], beautyImages.products[6]], category: 'Makeup', tags: ['Bestseller'], rating: 4.6, reviewCount: 1890 },
    ],
    featuredProducts: [],
    announcement: 'FREE SAMPLES WITH EVERY ORDER | JOIN BEAUTY INSIDER FOR 15% OFF',
    trustBadges: ['Cruelty Free', 'Clean Beauty', 'Free Samples', 'Expert Advice'],
  },

  electronics: {
    hero: {
      title: 'Tech That Moves You',
      subtitle: 'Discover the latest innovations in consumer electronics',
      image: electronicsImages.hero,
      ctaText: 'Shop Now',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Smartphones', subtitle: 'Latest Releases', image: electronicsImages.phones, link: '/category/phones' },
      { title: 'Laptops', subtitle: 'Power & Performance', image: electronicsImages.laptops, link: '/category/laptops' },
    ],
    categories: [
      { id: '1', name: 'Smartphones', slug: 'smartphones', image: electronicsImages.phones, description: 'Stay connected', productCount: 156 },
      { id: '2', name: 'Laptops', slug: 'laptops', image: electronicsImages.laptops, description: 'Work anywhere', productCount: 89 },
      { id: '3', name: 'Audio', slug: 'audio', image: electronicsImages.audio, description: 'Premium sound', productCount: 234 },
      { id: '4', name: 'Gaming', slug: 'gaming', image: electronicsImages.gaming, description: 'Level up', productCount: 178 },
    ],
    products: [
      { id: 'p1', name: 'Wireless Earbuds Pro', slug: 'wireless-earbuds-pro', price: 249.00, images: [electronicsImages.products[0], electronicsImages.products[1]], category: 'Audio', tags: ['Bestseller'], rating: 4.8, reviewCount: 3456 },
      { id: 'p2', name: 'Smart Watch Series 8', slug: 'smart-watch-8', price: 399.00, images: [electronicsImages.products[1], electronicsImages.products[0]], category: 'Wearables', tags: ['New'], rating: 4.7, reviewCount: 2134 },
      { id: 'p3', name: 'Portable Bluetooth Speaker', slug: 'bluetooth-speaker', price: 129.00, compareAtPrice: 159.00, images: [electronicsImages.products[2], electronicsImages.products[3]], category: 'Audio', tags: ['Sale'], rating: 4.6, reviewCount: 1567 },
      { id: 'p4', name: 'Noise Cancelling Headphones', slug: 'nc-headphones', price: 349.00, images: [electronicsImages.products[3], electronicsImages.products[2]], category: 'Audio', tags: ['Premium'], rating: 4.9, reviewCount: 2890 },
      { id: 'p5', name: 'Gaming Laptop 16"', slug: 'gaming-laptop', price: 1499.00, images: [electronicsImages.products[4], electronicsImages.products[5]], category: 'Laptops', tags: ['High Performance'], rating: 4.7, reviewCount: 678 },
      { id: 'p6', name: 'Wireless Charger Pad', slug: 'wireless-charger', price: 49.00, images: [electronicsImages.products[5], electronicsImages.products[4]], category: 'Accessories', tags: [], rating: 4.5, reviewCount: 4521 },
      { id: 'p7', name: '4K Action Camera', slug: '4k-action-camera', price: 299.00, images: [electronicsImages.products[6], electronicsImages.products[7]], category: 'Cameras', tags: ['Trending'], rating: 4.6, reviewCount: 892 },
      { id: 'p8', name: 'USB-C Hub 7-in-1', slug: 'usb-c-hub', price: 79.00, images: [electronicsImages.products[7], electronicsImages.products[6]], category: 'Accessories', tags: ['Essential'], rating: 4.4, reviewCount: 2345 },
    ],
    featuredProducts: [],
    announcement: 'FREE NEXT-DAY DELIVERY ON ORDERS $99+ | 30-DAY RETURNS',
    trustBadges: ['Fast Shipping', '2-Year Warranty', 'Price Match', 'Expert Support'],
  },

  food: {
    hero: {
      title: 'Eat Clean, Live Well',
      subtitle: 'Organic, sustainable foods delivered to your door',
      image: foodImages.hero,
      ctaText: 'Start Shopping',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Organic', subtitle: 'Farm Fresh', image: foodImages.organic, link: '/category/organic' },
      { title: 'Snacks', subtitle: 'Healthy Bites', image: foodImages.snacks, link: '/category/snacks' },
    ],
    categories: [
      { id: '1', name: 'Organic', slug: 'organic', image: foodImages.organic, description: 'Certified organic products', productCount: 456 },
      { id: '2', name: 'Snacks', slug: 'snacks', image: foodImages.snacks, description: 'Guilt-free snacking', productCount: 312 },
      { id: '3', name: 'Beverages', slug: 'beverages', image: foodImages.beverages, description: 'Refresh & energize', productCount: 189 },
      { id: '4', name: 'Pantry', slug: 'pantry', image: foodImages.pantry, description: 'Kitchen essentials', productCount: 567 },
    ],
    products: [
      { id: 'p1', name: 'Organic Mixed Berries', slug: 'organic-berries', price: 12.99, images: [foodImages.products[0], foodImages.products[1]], category: 'Organic', tags: ['Fresh'], rating: 4.8, reviewCount: 892 },
      { id: 'p2', name: 'Artisan Granola', slug: 'artisan-granola', price: 8.99, images: [foodImages.products[1], foodImages.products[0]], category: 'Snacks', tags: ['Bestseller'], rating: 4.7, reviewCount: 1234 },
      { id: 'p3', name: 'Cold Pressed Juice Pack', slug: 'juice-pack', price: 24.99, images: [foodImages.products[2], foodImages.products[3]], category: 'Beverages', tags: ['New'], rating: 4.6, reviewCount: 567 },
      { id: 'p4', name: 'Farm Fresh Eggs', slug: 'farm-eggs', price: 7.99, images: [foodImages.products[3], foodImages.products[2]], category: 'Organic', tags: ['Local'], rating: 4.9, reviewCount: 2345 },
      { id: 'p5', name: 'Premium Olive Oil', slug: 'olive-oil', price: 18.99, images: [foodImages.products[4], foodImages.products[5]], category: 'Pantry', tags: ['Italian'], rating: 4.8, reviewCount: 678 },
      { id: 'p6', name: 'Protein Energy Bars', slug: 'protein-bars', price: 15.99, compareAtPrice: 19.99, images: [foodImages.products[5], foodImages.products[4]], category: 'Snacks', tags: ['Sale'], rating: 4.5, reviewCount: 1567 },
      { id: 'p7', name: 'Organic Honey', slug: 'organic-honey', price: 14.99, images: [foodImages.products[6], foodImages.products[7]], category: 'Pantry', tags: ['Raw'], rating: 4.7, reviewCount: 456 },
      { id: 'p8', name: 'Green Smoothie Mix', slug: 'smoothie-mix', price: 22.99, images: [foodImages.products[7], foodImages.products[6]], category: 'Beverages', tags: ['Superfood'], rating: 4.6, reviewCount: 789 },
    ],
    featuredProducts: [],
    announcement: 'FREE DELIVERY ON YOUR FIRST ORDER | SUBSCRIBE & SAVE 20%',
    trustBadges: ['USDA Organic', 'Non-GMO', 'Sustainable', 'Fresh Guarantee'],
  },

  health: {
    hero: {
      title: 'Timeless Elegance',
      subtitle: 'Handcrafted luxury jewelry for life\'s precious moments',
      image: jewelryImages.hero,
      ctaText: 'Explore Collection',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Rings', subtitle: 'Forever Pieces', image: jewelryImages.rings, link: '/category/rings' },
      { title: 'Necklaces', subtitle: 'Statement Luxury', image: jewelryImages.necklaces, link: '/category/necklaces' },
    ],
    categories: [
      { id: '1', name: 'Rings', slug: 'rings', image: jewelryImages.rings, description: 'Symbols of love', productCount: 234 },
      { id: '2', name: 'Necklaces', slug: 'necklaces', image: jewelryImages.necklaces, description: 'Elegant statements', productCount: 189 },
      { id: '3', name: 'Watches', slug: 'watches', image: jewelryImages.watches, description: 'Timeless precision', productCount: 67 },
      { id: '4', name: 'Earrings', slug: 'earrings', image: jewelryImages.earrings, description: 'Sparkling accents', productCount: 156 },
    ],
    products: [
      { id: 'p1', name: 'Diamond Solitaire Ring', slug: 'diamond-solitaire', price: 2999.00, images: [jewelryImages.products[0], jewelryImages.products[1]], category: 'Rings', tags: ['Engagement'], rating: 4.9, reviewCount: 234 },
      { id: 'p2', name: 'Pearl Strand Necklace', slug: 'pearl-necklace', price: 899.00, images: [jewelryImages.products[1], jewelryImages.products[0]], category: 'Necklaces', tags: ['Classic'], rating: 4.8, reviewCount: 156 },
      { id: 'p3', name: 'Sapphire Earrings', slug: 'sapphire-earrings', price: 1299.00, images: [jewelryImages.products[2], jewelryImages.products[3]], category: 'Earrings', tags: ['New'], rating: 4.7, reviewCount: 89 },
      { id: 'p4', name: 'Swiss Automatic Watch', slug: 'swiss-watch', price: 4999.00, images: [jewelryImages.products[3], jewelryImages.products[2]], category: 'Watches', tags: ['Luxury'], rating: 4.9, reviewCount: 67 },
      { id: 'p5', name: 'Tennis Bracelet', slug: 'tennis-bracelet', price: 1899.00, images: [jewelryImages.products[4], jewelryImages.products[5]], category: 'Bracelets', tags: ['Bestseller'], rating: 4.8, reviewCount: 178 },
      { id: 'p6', name: 'Gold Hoop Earrings', slug: 'gold-hoops', price: 599.00, images: [jewelryImages.products[5], jewelryImages.products[4]], category: 'Earrings', tags: ['Everyday'], rating: 4.6, reviewCount: 345 },
      { id: 'p7', name: 'Emerald Pendant', slug: 'emerald-pendant', price: 1599.00, images: [jewelryImages.products[6], jewelryImages.products[7]], category: 'Necklaces', tags: ['Statement'], rating: 4.7, reviewCount: 112 },
      { id: 'p8', name: 'Wedding Band Set', slug: 'wedding-bands', price: 1299.00, images: [jewelryImages.products[7], jewelryImages.products[6]], category: 'Rings', tags: ['Wedding'], rating: 4.9, reviewCount: 289 },
    ],
    featuredProducts: [],
    announcement: 'COMPLIMENTARY GIFT WRAPPING | FREE SHIPPING & INSURANCE',
    trustBadges: ['Certified Diamonds', 'Lifetime Warranty', 'Free Sizing', 'Secure Purchase'],
  },

  home: {
    hero: {
      title: 'Home Sweet Home',
      subtitle: 'Curated furniture and décor for every room',
      image: homeImages.hero,
      ctaText: 'Shop by Room',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Furniture', subtitle: 'Modern Living', image: homeImages.furniture, link: '/category/furniture' },
      { title: 'Décor', subtitle: 'Personal Touches', image: homeImages.decor, link: '/category/decor' },
    ],
    categories: [
      { id: '1', name: 'Furniture', slug: 'furniture', image: homeImages.furniture, description: 'Statement pieces', productCount: 456 },
      { id: '2', name: 'Décor', slug: 'decor', image: homeImages.decor, description: 'Finishing touches', productCount: 678 },
      { id: '3', name: 'Lighting', slug: 'lighting', image: homeImages.lighting, description: 'Set the mood', productCount: 234 },
      { id: '4', name: 'Outdoor', slug: 'outdoor', image: homeImages.outdoor, description: 'Al fresco living', productCount: 189 },
    ],
    products: [
      { id: 'p1', name: 'Modern Velvet Sofa', slug: 'velvet-sofa', price: 1299.00, images: [homeImages.products[0], homeImages.products[1]], category: 'Furniture', tags: ['Bestseller'], rating: 4.8, reviewCount: 567 },
      { id: 'p2', name: 'Ceramic Table Lamp', slug: 'ceramic-lamp', price: 189.00, images: [homeImages.products[1], homeImages.products[0]], category: 'Lighting', tags: ['New'], rating: 4.6, reviewCount: 234 },
      { id: 'p3', name: 'Handwoven Area Rug', slug: 'area-rug', price: 449.00, images: [homeImages.products[2], homeImages.products[3]], category: 'Décor', tags: ['Artisan'], rating: 4.7, reviewCount: 345 },
      { id: 'p4', name: 'Oak Dining Table', slug: 'dining-table', price: 899.00, images: [homeImages.products[3], homeImages.products[2]], category: 'Furniture', tags: ['Natural'], rating: 4.8, reviewCount: 189 },
      { id: 'p5', name: 'Linen Duvet Cover', slug: 'linen-duvet', price: 229.00, compareAtPrice: 299.00, images: [homeImages.products[4], homeImages.products[5]], category: 'Bedding', tags: ['Sale'], rating: 4.9, reviewCount: 678 },
      { id: 'p6', name: 'Brass Floor Mirror', slug: 'floor-mirror', price: 549.00, images: [homeImages.products[5], homeImages.products[4]], category: 'Décor', tags: ['Statement'], rating: 4.5, reviewCount: 123 },
      { id: 'p7', name: 'Outdoor Lounge Chair', slug: 'lounge-chair', price: 399.00, images: [homeImages.products[6], homeImages.products[7]], category: 'Outdoor', tags: ['Summer'], rating: 4.6, reviewCount: 234 },
      { id: 'p8', name: 'Ceramic Vase Set', slug: 'vase-set', price: 89.00, images: [homeImages.products[7], homeImages.products[6]], category: 'Décor', tags: ['Trending'], rating: 4.7, reviewCount: 456 },
    ],
    featuredProducts: [],
    announcement: 'FREE DESIGN CONSULTATION | WHITE GLOVE DELIVERY AVAILABLE',
    trustBadges: ['Free Design Help', 'Easy Assembly', '90-Day Returns', 'Quality Guarantee'],
  },

  toys: {
    hero: {
      title: 'Play & Grow',
      subtitle: 'Fun, safe, and colorful essentials for little ones',
      image: kidsImages.hero,
      ctaText: 'Shop by Age',
      ctaLink: '/products',
    },
    banners: [
      { title: 'Toys', subtitle: 'Hours of Fun', image: kidsImages.toys, link: '/category/toys' },
      { title: 'Clothing', subtitle: 'Comfy & Cute', image: kidsImages.clothing, link: '/category/clothing' },
    ],
    categories: [
      { id: '1', name: 'Toys', slug: 'toys', image: kidsImages.toys, description: 'Endless play', productCount: 456 },
      { id: '2', name: 'Clothing', slug: 'clothing', image: kidsImages.clothing, description: 'Adorable styles', productCount: 567 },
      { id: '3', name: 'Educational', slug: 'educational', image: kidsImages.educational, description: 'Learn & grow', productCount: 234 },
      { id: '4', name: 'Outdoor', slug: 'outdoor', image: kidsImages.outdoor, description: 'Active adventures', productCount: 189 },
    ],
    products: [
      { id: 'p1', name: 'Wooden Building Blocks', slug: 'building-blocks', price: 34.99, images: [kidsImages.products[0], kidsImages.products[1]], category: 'Toys', tags: ['Educational'], rating: 4.9, reviewCount: 567 },
      { id: 'p2', name: 'Rainbow Pajama Set', slug: 'pajama-set', price: 29.99, images: [kidsImages.products[1], kidsImages.products[0]], category: 'Clothing', tags: ['Bestseller'], rating: 4.8, reviewCount: 890 },
      { id: 'p3', name: 'Interactive Learning Tablet', slug: 'learning-tablet', price: 49.99, images: [kidsImages.products[2], kidsImages.products[3]], category: 'Educational', tags: ['New'], rating: 4.7, reviewCount: 345 },
      { id: 'p4', name: 'Outdoor Swing Set', slug: 'swing-set', price: 199.99, images: [kidsImages.products[3], kidsImages.products[2]], category: 'Outdoor', tags: ['Summer'], rating: 4.6, reviewCount: 234 },
      { id: 'p5', name: 'Plush Unicorn', slug: 'plush-unicorn', price: 24.99, images: [kidsImages.products[4], kidsImages.products[5]], category: 'Toys', tags: ['Soft'], rating: 4.9, reviewCount: 1234 },
      { id: 'p6', name: 'Organic Cotton Onesie', slug: 'cotton-onesie', price: 19.99, compareAtPrice: 24.99, images: [kidsImages.products[5], kidsImages.products[4]], category: 'Clothing', tags: ['Sale'], rating: 4.8, reviewCount: 678 },
      { id: 'p7', name: 'Art Supply Kit', slug: 'art-kit', price: 39.99, images: [kidsImages.products[6], kidsImages.products[7]], category: 'Educational', tags: ['Creative'], rating: 4.7, reviewCount: 456 },
      { id: 'p8', name: 'Balance Bike', slug: 'balance-bike', price: 89.99, images: [kidsImages.products[7], kidsImages.products[6]], category: 'Outdoor', tags: ['Active'], rating: 4.8, reviewCount: 567 },
    ],
    featuredProducts: [],
    announcement: 'FREE GIFT WRAPPING | SAFE & NON-TOXIC PRODUCTS ONLY',
    trustBadges: ['Child Safe', 'Non-Toxic', 'Easy Returns', 'Gift Ready'],
  },
};

export function getDemoContent(themeId: ThemeId): ThemeDemoContent {
  return themeDemoContent[themeId] || themeDemoContent.fashion;
}
