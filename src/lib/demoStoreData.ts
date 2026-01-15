// Demo store data for seeding
import { supabase } from '@/integrations/supabase/client';
import { PageSection } from './pageBuilder';

// Demo categories for electronics store
export const demoCategories = [
  { name: 'Smartphones', slug: 'smartphones', image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop', sort_order: 1 },
  { name: 'Laptops', slug: 'laptops', image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop', sort_order: 2 },
  { name: 'Headphones', slug: 'headphones', image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', sort_order: 3 },
  { name: 'Cameras', slug: 'cameras', image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop', sort_order: 4 },
  { name: 'Gaming', slug: 'gaming', image_url: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=400&h=400&fit=crop', sort_order: 5 },
  { name: 'Accessories', slug: 'accessories', image_url: 'https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?w=400&h=400&fit=crop', sort_order: 6 },
];

// Demo products
export const demoProducts = [
  { 
    name: 'iPhone 15 Pro Max', 
    slug: 'iphone-15-pro-max', 
    price: 1199, 
    compare_at_price: 1299, 
    short_description: 'The most powerful iPhone ever with titanium design',
    is_featured: true,
    categorySlug: 'smartphones',
    images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=600&fit=crop']
  },
  { 
    name: 'Samsung Galaxy S24 Ultra', 
    slug: 'samsung-galaxy-s24-ultra', 
    price: 1099, 
    compare_at_price: 1199, 
    short_description: 'AI-powered Galaxy experience with S Pen',
    is_featured: true,
    categorySlug: 'smartphones',
    images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&h=600&fit=crop']
  },
  { 
    name: 'MacBook Pro 16"', 
    slug: 'macbook-pro-16', 
    price: 2499, 
    compare_at_price: 2799, 
    short_description: 'M3 Max chip, Liquid Retina XDR display',
    is_featured: true,
    categorySlug: 'laptops',
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=600&fit=crop']
  },
  { 
    name: 'Dell XPS 15', 
    slug: 'dell-xps-15', 
    price: 1799, 
    compare_at_price: 1999, 
    short_description: 'InfinityEdge display, Intel Core i9',
    is_featured: false,
    categorySlug: 'laptops',
    images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=600&fit=crop']
  },
  { 
    name: 'Sony WH-1000XM5', 
    slug: 'sony-wh-1000xm5', 
    price: 349, 
    compare_at_price: 399, 
    short_description: 'Industry-leading noise cancellation',
    is_featured: true,
    categorySlug: 'headphones',
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=600&fit=crop']
  },
  { 
    name: 'AirPods Pro 2', 
    slug: 'airpods-pro-2', 
    price: 249, 
    compare_at_price: 279, 
    short_description: 'Active Noise Cancellation, Spatial Audio',
    is_featured: true,
    categorySlug: 'headphones',
    images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600&h=600&fit=crop']
  },
  { 
    name: 'Sony A7 IV', 
    slug: 'sony-a7-iv', 
    price: 2499, 
    compare_at_price: null, 
    short_description: '33MP full-frame mirrorless camera',
    is_featured: false,
    categorySlug: 'cameras',
    images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&h=600&fit=crop']
  },
  { 
    name: 'Canon EOS R6 Mark II', 
    slug: 'canon-eos-r6-mark-ii', 
    price: 2299, 
    compare_at_price: 2499, 
    short_description: '24.2MP, 40fps continuous shooting',
    is_featured: true,
    categorySlug: 'cameras',
    images: ['https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&h=600&fit=crop']
  },
  { 
    name: 'PlayStation 5', 
    slug: 'playstation-5', 
    price: 499, 
    compare_at_price: null, 
    short_description: 'Next-gen gaming with 4K graphics',
    is_featured: true,
    categorySlug: 'gaming',
    images: ['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&h=600&fit=crop']
  },
  { 
    name: 'Xbox Series X', 
    slug: 'xbox-series-x', 
    price: 499, 
    compare_at_price: null, 
    short_description: '12 teraflops of raw graphic processing power',
    is_featured: false,
    categorySlug: 'gaming',
    images: ['https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600&h=600&fit=crop']
  },
  { 
    name: 'Apple Watch Ultra 2', 
    slug: 'apple-watch-ultra-2', 
    price: 799, 
    compare_at_price: 849, 
    short_description: 'The most rugged and capable Apple Watch',
    is_featured: true,
    categorySlug: 'accessories',
    images: ['https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&h=600&fit=crop']
  },
  { 
    name: 'MagSafe Battery Pack', 
    slug: 'magsafe-battery-pack', 
    price: 99, 
    compare_at_price: 129, 
    short_description: 'Wireless charging on the go',
    is_featured: false,
    categorySlug: 'accessories',
    images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&h=600&fit=crop']
  },
];

// All PageBuilder sections for demo
export const getAllDemoSections = (): PageSection[] => {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 7); // 7 days from now
  
  return [
    { id: 'hero-demo', type: 'hero', enabled: true, order: 0, settings: { 
      title: 'Tech for Tomorrow', 
      subtitle: 'Discover the latest in electronics and gadgets',
      ctaText: 'Shop Now',
      overlayOpacity: 50,
      textAlign: 'center',
      showCta: true,
      height: 'large'
    }},
    { id: 'marquee-demo', type: 'marquee-banner', enabled: true, order: 1, settings: { 
      text: '🚀 Free Shipping on Orders $100+ • 🔒 30-Day Money Back • ⚡ Same Day Dispatch • 🎁 Gift Wrapping Available',
      speed: 30
    }},
    { id: 'category-carousel-demo', type: 'category-carousel', enabled: true, order: 2, settings: { 
      title: 'Shop by Category',
      showImages: true
    }},
    { id: 'featured-products-demo', type: 'featured-products', enabled: true, order: 3, settings: { 
      title: 'Featured Products',
      subtitle: 'Handpicked for you',
      limit: 8
    }},
    { id: 'promo-banners-demo', type: 'promo-banners-grid', enabled: true, order: 4, settings: { 
      columns: 3
    }},
    { id: 'flash-deals-demo', type: 'flash-deals', enabled: true, order: 5, settings: { 
      title: 'Flash Deals',
      subtitle: 'Limited-time offers — shop fast!',
      endDate: endDate.toISOString(),
      ctaText: 'Shop Deals'
    }},
    { id: 'product-grid-demo', type: 'product-grid', enabled: true, order: 6, settings: { 
      title: 'All Products',
      limit: 12
    }},
    { id: 'promo-banner-demo', type: 'promo-banner', enabled: true, order: 7, settings: { 
      headline: 'Holiday Sale - Up to 50% Off',
      subheadline: 'Limited time only. Shop the best deals of the season.',
      ctaText: 'Shop Sale',
      bannerUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200&h=400&fit=crop'
    }},
    { id: 'testimonials-demo', type: 'testimonials', enabled: true, order: 8, settings: { 
      title: 'What Customers Say'
    }},
    { id: 'instagram-demo', type: 'instagram-feed', enabled: true, order: 9, settings: { 
      title: 'Our Instagram',
      subtitle: 'Follow us @hititans',
      username: '@hititans'
    }},
    { id: 'newsletter-demo', type: 'newsletter', enabled: true, order: 10, settings: { 
      title: 'Stay Updated',
      subtitle: 'Subscribe for exclusive offers and updates',
      buttonText: 'Subscribe'
    }},
    { id: 'trust-badges-demo', type: 'trust-badges', enabled: true, order: 11, settings: {}},
  ];
};

// Seed demo data to store
export async function seedDemoStore(storeId: string) {
  const results = {
    categories: 0,
    products: 0,
    sectionsUpdated: false,
    errors: [] as string[]
  };

  try {
    // 1. Insert categories
    const categoryMap: Record<string, string> = {};
    
    for (const cat of demoCategories) {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          store_id: storeId,
          name: cat.name,
          slug: cat.slug,
          image_url: cat.image_url,
          sort_order: cat.sort_order,
          is_active: true
        })
        .select('id, slug')
        .single();
      
      if (error) {
        results.errors.push(`Category ${cat.name}: ${error.message}`);
      } else if (data) {
        categoryMap[data.slug] = data.id;
        results.categories++;
      }
    }

    // 2. Insert products
    for (const prod of demoProducts) {
      const categoryId = categoryMap[prod.categorySlug] || null;
      
      const { error } = await supabase
        .from('products')
        .insert({
          store_id: storeId,
          name: prod.name,
          slug: prod.slug,
          price: prod.price,
          compare_at_price: prod.compare_at_price,
          short_description: prod.short_description,
          is_featured: prod.is_featured,
          is_active: true,
          category_id: categoryId,
          images: prod.images,
          quantity: 100,
          track_quantity: true
        });
      
      if (error) {
        results.errors.push(`Product ${prod.name}: ${error.message}`);
      } else {
        results.products++;
      }
    }

    // 3. Update store settings with all sections
    const sections = getAllDemoSections();
    const settingsPayload = {
      pageLayout: {
        sections,
        lastUpdated: new Date().toISOString()
      }
    };
    
    const { error: settingsError } = await supabase
      .from('stores')
      .update({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        settings: settingsPayload as any
      })
      .eq('id', storeId);

    if (settingsError) {
      results.errors.push(`Settings: ${settingsError.message}`);
    } else {
      results.sectionsUpdated = true;
    }

  } catch (err) {
    results.errors.push(`Unexpected: ${err}`);
  }

  return results;
}
