// Demo Data for Each Business Type
// Pre-filled sections with images, text, and fake data for realistic previews

import { SectionInstance, BusinessType, SectionType } from './types';

// High-quality Unsplash images for each business type
const DEMO_IMAGES = {
  fashion: {
    hero: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=400&h=400&fit=crop',
    ],
    lookbook: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&h=800&fit=crop',
    ],
  },
  beauty: {
    hero: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1631730486572-226d1f595b68?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1583241801709-73bf9dda4a20?w=400&h=400&fit=crop',
    ],
    ingredients: [
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop',
    ],
  },
  electronics: {
    hero: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop',
    ],
  },
  food: {
    hero: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1493770348161-369560ae357d?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1560180474-e8563fd75bab?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&h=400&fit=crop',
    ],
  },
  jewelry: {
    hero: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1603561596112-0a132b757442?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop',
    ],
  },
  home: {
    hero: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1615873968403-89e068629265?w=400&h=400&fit=crop',
    ],
  },
  kids: {
    hero: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1920&h=1080&fit=crop',
    hero2: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?w=1920&h=1080&fit=crop',
    hero3: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=1920&h=1080&fit=crop',
    products: [
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1595461137238-410369dc2cf8?w=400&h=500&fit=crop',
      'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400&h=500&fit=crop',
    ],
    categories: [
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1584661156681-540e80a161d3?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1560343776-97e7d202ff0e?w=400&h=400&fit=crop',
    ],
  },
};

// Demo content for each business type
const DEMO_CONTENT: Record<BusinessType, {
  storeName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  categories: { name: string; description: string }[];
  productNames: string[];
  testimonials: { name: string; role: string; text: string; rating: number }[];
  newsletterTitle: string;
  newsletterSubtitle: string;
  trustBadges: { title: string; description: string }[];
}> = {
  fashion: {
    storeName: 'MAISON',
    tagline: 'Effortless Elegance',
    heroTitle: 'New Season Collection',
    heroSubtitle: 'Discover timeless pieces crafted for the modern wardrobe',
    heroCtaText: 'Shop Collection',
    categories: [
      { name: 'Women', description: 'Dresses, tops & more' },
      { name: 'Men', description: 'Tailored essentials' },
      { name: 'Accessories', description: 'Complete your look' },
      { name: 'New In', description: 'Just arrived' },
    ],
    productNames: ['Silk Midi Dress', 'Cashmere Sweater', 'Tailored Blazer', 'Leather Tote'],
    testimonials: [
      { name: 'Emma S.', role: 'Fashion Editor', text: 'The quality is exceptional. Every piece feels luxurious and timeless.', rating: 5 },
      { name: 'Michael R.', role: 'Verified Buyer', text: 'Perfect fit and the fabric is incredibly soft. My new go-to brand.', rating: 5 },
      { name: 'Olivia T.', role: 'Style Blogger', text: 'Sustainable fashion without compromising on style. I\'m impressed!', rating: 5 },
    ],
    newsletterTitle: 'Join the MAISON Family',
    newsletterSubtitle: 'Be the first to know about new arrivals and exclusive offers',
    trustBadges: [
      { title: 'Free Shipping', description: 'On orders over $150' },
      { title: 'Easy Returns', description: '30-day return policy' },
      { title: 'Secure Payment', description: 'Protected checkout' },
      { title: 'Premium Quality', description: 'Handcrafted with care' },
    ],
  },
  beauty: {
    storeName: 'GLOW',
    tagline: 'Natural Beauty, Elevated',
    heroTitle: 'Reveal Your Natural Radiance',
    heroSubtitle: 'Clean beauty essentials powered by nature\'s finest ingredients',
    heroCtaText: 'Shop Skincare',
    categories: [
      { name: 'Skincare', description: 'Serums, moisturizers & more' },
      { name: 'Makeup', description: 'Clean color cosmetics' },
      { name: 'Body Care', description: 'Luxurious body treatments' },
      { name: 'Gift Sets', description: 'Curated bundles' },
    ],
    productNames: ['Vitamin C Serum', 'Hydrating Cream', 'Rose Face Mist', 'Lip Treatment'],
    testimonials: [
      { name: 'Sophie L.', role: 'Beauty Influencer', text: 'My skin has never looked better! The serum is a game-changer.', rating: 5 },
      { name: 'Anna K.', role: 'Verified Buyer', text: 'Finally, clean beauty products that actually work. Love everything!', rating: 5 },
      { name: 'Jessica M.', role: 'Esthetician', text: 'I recommend these products to all my clients. Outstanding quality.', rating: 5 },
    ],
    newsletterTitle: 'Get Your Glow On',
    newsletterSubtitle: 'Join our community for skincare tips and exclusive offers',
    trustBadges: [
      { title: 'Clean Formula', description: 'No harmful ingredients' },
      { title: 'Cruelty Free', description: 'Never tested on animals' },
      { title: 'Eco-Packaging', description: 'Sustainable materials' },
      { title: 'Results Driven', description: 'Clinically tested' },
    ],
  },
  electronics: {
    storeName: 'TECHZONE',
    tagline: 'Future Forward',
    heroTitle: 'Next-Gen Technology',
    heroSubtitle: 'Discover the latest innovations in consumer electronics',
    heroCtaText: 'Shop Now',
    categories: [
      { name: 'Audio', description: 'Headphones & speakers' },
      { name: 'Wearables', description: 'Smartwatches & fitness' },
      { name: 'Smart Home', description: 'Connected devices' },
      { name: 'Accessories', description: 'Cables, cases & more' },
    ],
    productNames: ['Wireless Headphones', 'Smart Watch Pro', 'Portable Speaker', 'USB-C Hub'],
    testimonials: [
      { name: 'David C.', role: 'Tech Reviewer', text: 'Best noise cancellation I\'ve ever experienced. Worth every penny.', rating: 5 },
      { name: 'Sarah W.', role: 'Verified Buyer', text: 'Fast shipping and the product exceeded my expectations!', rating: 5 },
      { name: 'James P.', role: 'Content Creator', text: 'The audio quality is studio-grade. Perfect for my podcast.', rating: 5 },
    ],
    newsletterTitle: 'Stay Ahead of Tech',
    newsletterSubtitle: 'Get early access to new releases and exclusive deals',
    trustBadges: [
      { title: 'Same-Day Dispatch', description: 'Order before 2pm' },
      { title: '2-Year Warranty', description: 'Extended protection' },
      { title: 'Expert Support', description: '24/7 tech help' },
      { title: 'Price Match', description: 'We match any price' },
    ],
  },
  food: {
    storeName: 'HARVEST',
    tagline: 'Farm to Table',
    heroTitle: 'Taste the Difference',
    heroSubtitle: 'Artisanal foods crafted with passion and premium ingredients',
    heroCtaText: 'Shop Gourmet',
    categories: [
      { name: 'Pantry', description: 'Oils, spices & staples' },
      { name: 'Sweet', description: 'Chocolates & treats' },
      { name: 'Savory', description: 'Cheese, meats & more' },
      { name: 'Drinks', description: 'Coffee, tea & beverages' },
    ],
    productNames: ['Truffle Oil', 'Artisan Chocolate', 'Aged Cheese', 'Single Origin Coffee'],
    testimonials: [
      { name: 'Chef Maria', role: 'Professional Chef', text: 'The quality of these ingredients elevates every dish I create.', rating: 5 },
      { name: 'Robert G.', role: 'Food Enthusiast', text: 'Best truffle oil I\'ve ever tasted. Authentic Italian quality!', rating: 5 },
      { name: 'Linda S.', role: 'Verified Buyer', text: 'My dinner parties are always a hit thanks to these products.', rating: 5 },
    ],
    newsletterTitle: 'Join Our Kitchen',
    newsletterSubtitle: 'Recipes, tips, and exclusive offers straight to your inbox',
    trustBadges: [
      { title: 'Fresh Guaranteed', description: 'Temperature controlled' },
      { title: 'Small Batch', description: 'Artisan crafted' },
      { title: 'Sustainably Sourced', description: 'Ethical farming' },
      { title: 'Gift Ready', description: 'Beautiful packaging' },
    ],
  },
  jewelry: {
    storeName: 'LUMIÈRE',
    tagline: 'Timeless Brilliance',
    heroTitle: 'Crafted to Last Forever',
    heroSubtitle: 'Exquisite jewelry handcrafted by master artisans',
    heroCtaText: 'Discover Collection',
    categories: [
      { name: 'Rings', description: 'Engagement & bands' },
      { name: 'Necklaces', description: 'Pendants & chains' },
      { name: 'Earrings', description: 'Studs, hoops & drops' },
      { name: 'Bracelets', description: 'Bangles & cuffs' },
    ],
    productNames: ['Diamond Solitaire', 'Pearl Pendant', 'Gold Hoops', 'Tennis Bracelet'],
    testimonials: [
      { name: 'Victoria A.', role: 'Bride', text: 'My engagement ring is absolutely perfect. Stunning craftsmanship!', rating: 5 },
      { name: 'Catherine M.', role: 'Collector', text: 'Each piece is a work of art. The attention to detail is remarkable.', rating: 5 },
      { name: 'Emily R.', role: 'Verified Buyer', text: 'Exceeded all expectations. The packaging alone was beautiful.', rating: 5 },
    ],
    newsletterTitle: 'Sparkle with Us',
    newsletterSubtitle: 'Exclusive previews and private sale access',
    trustBadges: [
      { title: 'Certified Diamonds', description: 'GIA certified stones' },
      { title: 'Lifetime Warranty', description: 'Free repairs forever' },
      { title: 'Insured Shipping', description: 'Fully protected delivery' },
      { title: 'Custom Design', description: 'Bespoke creations' },
    ],
  },
  home: {
    storeName: 'HAVEN',
    tagline: 'Design Your Sanctuary',
    heroTitle: 'Create Your Perfect Space',
    heroSubtitle: 'Curated furniture and décor for modern living',
    heroCtaText: 'Shop Living Room',
    categories: [
      { name: 'Living', description: 'Sofas, tables & seating' },
      { name: 'Bedroom', description: 'Beds, storage & lighting' },
      { name: 'Dining', description: 'Tables, chairs & bar' },
      { name: 'Décor', description: 'Art, rugs & accents' },
    ],
    productNames: ['Velvet Sofa', 'Oak Dining Table', 'Linen Armchair', 'Ceramic Vase'],
    testimonials: [
      { name: 'Interior Designer', role: 'Jennifer K.', text: 'Quality pieces that make every room feel considered and complete.', rating: 5 },
      { name: 'New Homeowner', role: 'Mark D.', text: 'Furnished our entire apartment with Haven. Couldn\'t be happier!', rating: 5 },
      { name: 'Verified Buyer', role: 'Susan P.', text: 'The sofa is even more beautiful in person. Excellent quality.', rating: 5 },
    ],
    newsletterTitle: 'Design Inspiration',
    newsletterSubtitle: 'Interior tips, trends, and exclusive member discounts',
    trustBadges: [
      { title: 'White Glove Delivery', description: 'Room placement included' },
      { title: '100-Day Trial', description: 'Risk-free comfort test' },
      { title: 'Sustainable Wood', description: 'FSC certified materials' },
      { title: 'Design Consult', description: 'Free expert advice' },
    ],
  },
  kids: {
    storeName: 'LITTLE WONDER',
    tagline: 'Inspire Imagination',
    heroTitle: 'Playtime Starts Here',
    heroSubtitle: 'Safe, educational toys that spark joy and creativity',
    heroCtaText: 'Shop by Age',
    categories: [
      { name: '0-2 Years', description: 'Baby essentials' },
      { name: '3-5 Years', description: 'Preschool favorites' },
      { name: '6-8 Years', description: 'Growing minds' },
      { name: '9+ Years', description: 'Big kid adventures' },
    ],
    productNames: ['Wooden Blocks', 'Art Set', 'Puzzle Collection', 'Science Kit'],
    testimonials: [
      { name: 'Parent', role: 'Michelle T.', text: 'Finally, toys that are both fun AND educational. My kids love them!', rating: 5 },
      { name: 'Educator', role: 'Dr. Sarah L.', text: 'Developmentally appropriate and beautifully made. Highly recommend.', rating: 5 },
      { name: 'Grandparent', role: 'Robert H.', text: 'Perfect gifts that last. So much better than plastic toys.', rating: 5 },
    ],
    newsletterTitle: 'Join the Wonder',
    newsletterSubtitle: 'Activity ideas, parenting tips, and special offers',
    trustBadges: [
      { title: 'Safety Tested', description: 'CPSC certified' },
      { title: 'Non-Toxic', description: 'Safe materials' },
      { title: 'Age Appropriate', description: 'Expert curated' },
      { title: 'Gift Wrapping', description: 'Free on all orders' },
    ],
  },
};

// Generate demo sections for a business type
export function createDemoSections(businessType: BusinessType): SectionInstance[] {
  const images = DEMO_IMAGES[businessType];
  const content = DEMO_CONTENT[businessType];
  
  const sections: SectionInstance[] = [
    // Hero Banner
    {
      id: `hero-${Date.now()}-1`,
      type: 'hero-banner',
      enabled: true,
      order: 0,
      settings: {
        title: content.heroTitle,
        subtitle: content.heroSubtitle,
        ctaText: content.heroCtaText,
        ctaLink: '/products',
        backgroundImage: images.hero,
        overlayOpacity: 20,
        height: 'large',
        textAlign: 'center',
        slides: [
          { image: images.hero, title: content.heroTitle, subtitle: content.heroSubtitle, ctaText: content.heroCtaText },
          { image: images.hero2, title: 'Limited Edition', subtitle: 'Exclusive pieces you won\'t find anywhere else', ctaText: 'Shop Now' },
          { image: images.hero3, title: 'Best Sellers', subtitle: 'Our most loved products', ctaText: 'Discover' },
        ],
      },
    },
    // Category Grid
    {
      id: `category-${Date.now()}-2`,
      type: 'category-grid',
      enabled: true,
      order: 1,
      settings: {
        title: 'Shop by Category',
        subtitle: 'Find exactly what you\'re looking for',
        columns: 4,
        layout: 'square',
        overlayStyle: 'gradient',
        categories: content.categories.map((cat, i) => ({
          id: `cat-${i}`,
          name: cat.name,
          description: cat.description,
          image: images.categories[i],
          link: `/category/${cat.name.toLowerCase().replace(/\s+/g, '-')}`,
        })),
      },
    },
    // Featured Products
    {
      id: `featured-${Date.now()}-3`,
      type: 'featured-products',
      enabled: true,
      order: 2,
      settings: {
        title: 'Featured Products',
        subtitle: 'Handpicked favorites just for you',
        columns: 4,
        limit: 4,
        showPrices: true,
        showRatings: true,
        products: content.productNames.map((name, i) => ({
          id: `prod-${i}`,
          name,
          price: (Math.floor(Math.random() * 150) + 50).toFixed(2),
          image: images.products[i],
          rating: 4.5 + Math.random() * 0.5,
        })),
      },
    },
    // Testimonials
    {
      id: `testimonials-${Date.now()}-4`,
      type: 'testimonials',
      enabled: true,
      order: 3,
      settings: {
        title: 'What Our Customers Say',
        subtitle: 'Join thousands of happy customers',
        layout: 'slider',
        testimonials: content.testimonials,
      },
    },
    // Newsletter
    {
      id: `newsletter-${Date.now()}-5`,
      type: 'newsletter',
      enabled: true,
      order: 4,
      settings: {
        title: content.newsletterTitle,
        subtitle: content.newsletterSubtitle,
        buttonText: 'Subscribe',
        showSocialLinks: true,
        backgroundColor: 'muted',
      },
    },
    // Trust Badges
    {
      id: `trust-${Date.now()}-6`,
      type: 'trust-badges',
      enabled: true,
      order: 5,
      settings: {
        badges: content.trustBadges,
        layout: 'horizontal',
      },
    },
  ];

  // Add business-specific sections
  if (businessType === 'fashion') {
    const fashionImages = images as typeof DEMO_IMAGES.fashion;
    sections.splice(3, 0, {
      id: `lookbook-${Date.now()}-7`,
      type: 'lookbook',
      enabled: true,
      order: 2.5,
      settings: {
        title: 'The Edit',
        subtitle: 'Curated looks for the season',
        images: fashionImages.lookbook,
        layout: 'masonry',
      },
    });
  }

  if (businessType === 'beauty') {
    const beautyImages = images as typeof DEMO_IMAGES.beauty;
    sections.splice(3, 0, {
      id: `ingredients-${Date.now()}-7`,
      type: 'ingredient-spotlight',
      enabled: true,
      order: 2.5,
      settings: {
        title: 'Clean Ingredients',
        subtitle: 'What goes into our formulas',
        ingredients: [
          { name: 'Hyaluronic Acid', benefit: 'Deep hydration', image: beautyImages.ingredients?.[0] },
          { name: 'Vitamin C', benefit: 'Brightening', image: beautyImages.ingredients?.[1] },
        ],
      },
    });
  }

  if (businessType === 'electronics') {
    sections.splice(2, 0, {
      id: `flash-deals-${Date.now()}-7`,
      type: 'flash-deals',
      enabled: true,
      order: 1.5,
      settings: {
        title: 'Flash Deals',
        subtitle: 'Limited time offers',
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        ctaText: 'Shop Deals',
      },
    });
  }

  // Re-order sections
  return sections.map((s, i) => ({ ...s, order: i }));
}

// Get demo store data for preview
export function getDemoStoreData(businessType: BusinessType) {
  const content = DEMO_CONTENT[businessType];
  const images = DEMO_IMAGES[businessType];
  
  return {
    name: content.storeName,
    tagline: content.tagline,
    logoUrl: undefined,
    bannerUrl: images.hero,
    navigation: [
      { label: 'Shop', href: '/products' },
      { label: 'Collections', href: '/collections' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    products: content.productNames.map((name, i) => ({
      id: `demo-product-${i}`,
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      price: parseFloat((Math.random() * 150 + 50).toFixed(2)),
      compareAtPrice: parseFloat((Math.random() * 50 + 200).toFixed(2)),
      images: [images.products[i % images.products.length]],
      description: 'Premium quality product with exceptional craftsmanship.',
    })),
    categories: content.categories.map((cat, i) => ({
      id: `demo-cat-${i}`,
      name: cat.name,
      slug: cat.name.toLowerCase().replace(/\s+/g, '-'),
      image_url: images.categories[i % images.categories.length],
      description: cat.description,
    })),
  };
}

export { DEMO_IMAGES, DEMO_CONTENT };
