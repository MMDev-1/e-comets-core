import { ThemeId } from './themes';

// Import banner images
import cosmeticsBanner from '@/assets/banners/cosmetics-banner.jpg';
import electronicsBanner from '@/assets/banners/electronics-banner.jpg';
import fashionBanner from '@/assets/banners/fashion-banner.jpg';
import foodBanner from '@/assets/banners/food-banner.jpg';
import homeBanner from '@/assets/banners/home-banner.jpg';
import healthBanner from '@/assets/banners/health-banner.jpg';
import toysBanner from '@/assets/banners/toys-banner.jpg';

export const themeBanners: Record<ThemeId, string> = {
  cosmetics: cosmeticsBanner,
  electronics: electronicsBanner,
  fashion: fashionBanner,
  food: foodBanner,
  home: homeBanner,
  health: healthBanner,
  toys: toysBanner,
};

export function getDefaultBanner(themeId: ThemeId): string {
  return themeBanners[themeId] || themeBanners.fashion;
}

// Theme-specific default content for storefronts
export interface ThemeDefaults {
  headline: string;
  tagline: string;
  ctaText: string;
  features: string[];
  testimonials: Array<{
    name: string;
    text: string;
    rating: number;
  }>;
  categories: string[];
  promoText: string;
}

export const themeDefaults: Record<ThemeId, ThemeDefaults> = {
  cosmetics: {
    headline: 'Radiate Your Natural Beauty',
    tagline: 'Premium skincare & makeup crafted for the modern woman',
    ctaText: 'Shop Collection',
    features: ['Cruelty-Free', 'Dermatologist Tested', 'Vegan Options', 'Sustainable'],
    testimonials: [
      { name: 'Emma S.', text: 'The serum completely transformed my skin!', rating: 5 },
      { name: 'Sofia M.', text: 'Best lipstick formula I have ever tried.', rating: 5 },
      { name: 'Olivia R.', text: 'Finally found my holy grail foundation.', rating: 5 },
    ],
    categories: ['Skincare', 'Makeup', 'Fragrance', 'Hair Care', 'Bath & Body'],
    promoText: 'Free shipping on orders over $50',
  },
  electronics: {
    headline: 'Tech That Powers Your Life',
    tagline: 'Cutting-edge gadgets for the connected generation',
    ctaText: 'Explore Tech',
    features: ['Fast Shipping', 'Expert Support', '2-Year Warranty', 'Easy Returns'],
    testimonials: [
      { name: 'Alex T.', text: 'Setup was seamless and performance is incredible.', rating: 5 },
      { name: 'Jordan K.', text: 'Best tech purchase I made all year.', rating: 5 },
      { name: 'Sam W.', text: 'Customer support went above and beyond.', rating: 5 },
    ],
    categories: ['Smartphones', 'Laptops', 'Audio', 'Gaming', 'Smart Home'],
    promoText: 'Trade-in your old device for credit',
  },
  fashion: {
    headline: 'Define Your Style',
    tagline: 'Curated pieces for the conscious wardrobe',
    ctaText: 'Shop Now',
    features: ['Sustainable Materials', 'Ethical Production', 'Free Returns', 'Style Guide'],
    testimonials: [
      { name: 'Mia L.', text: 'The quality is unmatched at this price point.', rating: 5 },
      { name: 'Ava C.', text: 'My go-to store for timeless basics.', rating: 5 },
      { name: 'Ella P.', text: 'Each piece feels luxurious yet effortless.', rating: 5 },
    ],
    categories: ['Women', 'Men', 'Accessories', 'Footwear', 'New Arrivals'],
    promoText: 'Members get 15% off first order',
  },
  food: {
    headline: 'Fresh Flavors Delivered',
    tagline: 'Farm-to-table goodness for every meal',
    ctaText: 'Order Now',
    features: ['Locally Sourced', 'Organic Options', 'Same-Day Delivery', 'Meal Plans'],
    testimonials: [
      { name: 'Carlos M.', text: 'The freshest produce I have found online!', rating: 5 },
      { name: 'Nina R.', text: 'Love the weekly meal kit options.', rating: 5 },
      { name: 'Leo G.', text: 'Makes healthy eating so much easier.', rating: 5 },
    ],
    categories: ['Produce', 'Pantry', 'Dairy & Eggs', 'Bakery', 'Beverages'],
    promoText: 'Get $20 off your first grocery order',
  },
  home: {
    headline: 'Create Your Sanctuary',
    tagline: 'Thoughtful designs for living well',
    ctaText: 'Discover More',
    features: ['Handcrafted', 'Eco-Friendly', 'Design Consultation', 'White Glove Delivery'],
    testimonials: [
      { name: 'Hannah B.', text: 'Transformed my living room completely.', rating: 5 },
      { name: 'David K.', text: 'The craftsmanship is outstanding.', rating: 5 },
      { name: 'Grace T.', text: 'Every piece tells a story.', rating: 5 },
    ],
    categories: ['Furniture', 'Decor', 'Lighting', 'Garden', 'Kitchen'],
    promoText: 'Free design consultation with orders over $500',
  },
  health: {
    headline: 'Your Wellness Journey',
    tagline: 'Science-backed solutions for mind and body',
    ctaText: 'Start Today',
    features: ['Lab Tested', 'Doctor Approved', 'Subscription Savings', 'Free Wellness Guide'],
    testimonials: [
      { name: 'Taylor J.', text: 'Finally sleeping through the night again.', rating: 5 },
      { name: 'Morgan S.', text: 'These supplements actually work!', rating: 5 },
      { name: 'Casey R.', text: 'Best investment in my health journey.', rating: 5 },
    ],
    categories: ['Supplements', 'Fitness', 'Nutrition', 'Self-Care', 'Sleep'],
    promoText: 'Subscribe & save 20% on every order',
  },
  toys: {
    headline: 'Adventure Awaits!',
    tagline: 'Sparking imagination and endless fun',
    ctaText: 'Start Playing',
    features: ['Age Appropriate', 'Educational', 'Safe Materials', 'Gift Wrapping'],
    testimonials: [
      { name: 'Parent Mike', text: 'My kids play with these for hours!', rating: 5 },
      { name: 'Mom Jessica', text: 'Best quality toys we have bought.', rating: 5 },
      { name: 'Dad Chris', text: 'Love the educational focus.', rating: 5 },
    ],
    categories: ['Action Figures', 'Building Sets', 'Games', 'Outdoor', 'Educational'],
    promoText: 'Free gift wrapping on all orders',
  },
};

export function getThemeDefaults(themeId: ThemeId): ThemeDefaults {
  return themeDefaults[themeId] || themeDefaults.fashion;
}