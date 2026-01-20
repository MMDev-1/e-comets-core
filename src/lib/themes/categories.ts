// Theme Categories with Industry Inspirations
import { ThemeCategory, ThemeCategoryId } from './types';

export const themeCategories: Record<ThemeCategoryId, ThemeCategory> = {
  fashion: {
    id: 'fashion',
    name: 'Fashion & Apparel',
    icon: '👗',
    description: 'Modern, trend-driven fashion UI with bold visuals and premium product presentation',
    inspirations: [
      { name: 'ASOS', url: 'asos.com', description: 'Modern, trend-driven fashion UI' },
      { name: 'Zara', url: 'zara.com', description: 'Sleek navigation & premium visuals' },
      { name: 'Nike', url: 'nike.com', description: 'Bold, dynamic product storytelling' },
      { name: 'Mytheresa', url: 'mytheresa.com', description: 'Luxury fashion & lifestyle' },
      { name: 'SSENSE', url: 'ssense.com', description: 'Minimalist high-fashion' },
      { name: 'COS', url: 'cosstores.com', description: 'Clean, editorial design' },
    ],
  },
  
  beauty: {
    id: 'beauty',
    name: 'Health & Beauty',
    icon: '💄',
    description: 'Clean, engaging beauty commerce with elegant product presentation',
    inspirations: [
      { name: 'Sephora', url: 'sephora.com', description: 'Clean, engaging beauty commerce' },
      { name: 'Ulta', url: 'ulta.com', description: 'Full-spectrum beauty UX' },
      { name: 'Sweetcare', url: 'sweetcare.com', description: 'Strong visual skincare focus' },
      { name: 'Hair Store', url: 'hairstore.fr', description: 'Sleek professional beauty' },
      { name: 'Glossier', url: 'glossier.com', description: 'Minimal, millennial-focused' },
      { name: 'Charlotte Tilbury', url: 'charlottetilbury.com', description: 'Luxurious beauty' },
    ],
  },
  
  electronics: {
    id: 'electronics',
    name: 'Electronics & Tech',
    icon: '🔌',
    description: 'Deep catalog browsing with advanced filtering and comparison tools',
    inspirations: [
      { name: 'Amazon', url: 'amazon.com', description: 'Deep catalog & category browsing' },
      { name: 'B&H Photo', url: 'bhphotovideo.com', description: 'Professional tech retail UX' },
      { name: 'Newegg', url: 'newegg.com', description: 'Advanced filtering & comparison' },
      { name: 'Apple', url: 'apple.com', description: 'Premium product showcase' },
      { name: 'Best Buy', url: 'bestbuy.com', description: 'Comprehensive tech retail' },
    ],
  },
  
  food: {
    id: 'food',
    name: 'Food & Dining',
    icon: '🍔',
    description: 'Organic food with personalized navigation and appetizing presentation',
    inspirations: [
      { name: 'Thrive Market', url: 'thrivemarket.com', description: 'Organic food with personalized navigation' },
      { name: 'Wild & The Moon', url: 'wildandthemoon.com', description: 'Minimal, premium organic concept' },
      { name: 'Eataly', url: 'eataly.com', description: 'Italian food marketplace' },
      { name: 'Goldbelly', url: 'goldbelly.com', description: 'Artisanal food delivery' },
      { name: 'HelloFresh', url: 'hellofresh.com', description: 'Meal kit commerce' },
    ],
  },
  
  jewelry: {
    id: 'jewelry',
    name: 'Jewelry & Luxury',
    icon: '💍',
    description: 'Elegant, refined jewelry UI with timeless luxury presentation',
    inspirations: [
      { name: 'Swarovski', url: 'swarovski.com', description: 'Elegant, refined jewelry UI' },
      { name: 'MVMT', url: 'mvmt.com', description: 'Modern watches & accessories' },
      { name: 'Tiffany & Co', url: 'tiffany.com', description: 'Timeless luxury presentation' },
      { name: 'Cartier', url: 'cartier.com', description: 'Ultra-premium jewelry' },
      { name: 'Mejuri', url: 'mejuri.com', description: 'Accessible everyday jewelry' },
    ],
  },
  
  home: {
    id: 'home',
    name: 'Home & Garden',
    icon: '🏡',
    description: 'Large-scale home ecommerce with room visualization and design focus',
    inspirations: [
      { name: 'Wayfair', url: 'wayfair.com', description: 'Large-scale home ecommerce structure' },
      { name: 'Etsy', url: 'etsy.com', description: 'Creator-focused home & décor marketplace' },
      { name: 'CB2', url: 'cb2.com', description: 'Minimal, design-led home retail' },
      { name: 'West Elm', url: 'westelm.com', description: 'Modern furniture & décor' },
      { name: 'Pottery Barn', url: 'potterybarn.com', description: 'Classic home furnishings' },
    ],
  },
  
  toys: {
    id: 'toys',
    name: 'Kids & Toys',
    icon: '🧸',
    description: 'Playful, vibrant design for family-oriented ecommerce',
    inspirations: [
      { name: 'Mumzworld', url: 'mumzworld.com', description: 'Family-oriented ecommerce UX' },
      { name: 'Primary', url: 'primary.com', description: 'Playful kids apparel design' },
      { name: 'Rockets of Awesome', url: 'rocketsofawesome.com', description: 'Vibrant, child-centric shopping' },
      { name: 'LEGO', url: 'lego.com', description: 'Playful interactive retail' },
      { name: 'Disney Store', url: 'shopdisney.com', description: 'Magical family shopping' },
    ],
  },
};

// Export as array for components that need iteration
export const themeCategoriesArray: ThemeCategory[] = Object.values(themeCategories);

export const getCategoryById = (id: ThemeCategoryId): ThemeCategory => themeCategories[id];
export const getAllCategories = (): ThemeCategory[] => Object.values(themeCategories);
