// V2 Storefront Demo - Showcase all V2 components
import React, { useState } from 'react';
import {
  V2Header,
  V2Footer,
  V2TopBar,
  V2Breadcrumbs,
  V2HeroFullscreen,
  V2HeroSplit,
  V2HeroCarousel,
  V2ProductCard,
  V2ProductGrid,
  V2ProductCarousel,
  V2QuickView,
  V2CategoryGrid,
  V2CategoryCarousel,
  V2TextBlock,
  V2ImageGallery,
  V2VideoEmbed,
  V2Testimonials,
  V2Newsletter,
  V2TrustBadges,
  V2PromoBanner,
  V2FlashDeals,
  V2FeaturedCollection,
} from '@/components/storefront/v2';
import { useThemeV2 } from '@/themes/v2/hooks/useThemeV2';
import { Button } from '@/components/ui/button';
import { ThemeId } from '@/themes/v2/types';

// Sample Data
const sampleProducts = [
  {
    id: '1',
    name: 'Premium Wireless Headphones',
    slug: 'premium-wireless-headphones',
    price: 299.99,
    compareAtPrice: 399.99,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600',
    ],
    rating: 4.5,
    reviewCount: 128,
    badges: [{ text: 'Best Seller', variant: 'hot' as const }],
    variants: [
      { id: 'v1', name: 'Black', options: { Color: 'Black' } },
      { id: 'v2', name: 'White', options: { Color: 'White' } },
      { id: 'v3', name: 'Rose Gold', options: { Color: 'Rose Gold' } },
    ],
    options: [{ name: 'Color', values: ['Black', 'White', 'Rose Gold'] }],
    inStock: true,
  },
  {
    id: '2',
    name: 'Smart Watch Series 5',
    slug: 'smart-watch-series-5',
    price: 449.99,
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'],
    rating: 4.8,
    reviewCount: 256,
    badges: [{ text: 'New', variant: 'new' as const }],
    inStock: true,
  },
  {
    id: '3',
    name: 'Minimalist Leather Wallet',
    slug: 'minimalist-leather-wallet',
    price: 79.99,
    compareAtPrice: 99.99,
    images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=600'],
    rating: 4.2,
    reviewCount: 89,
    inStock: true,
  },
  {
    id: '4',
    name: 'Organic Face Serum',
    slug: 'organic-face-serum',
    price: 65.00,
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600'],
    rating: 4.7,
    reviewCount: 342,
    badges: [{ text: 'Organic', variant: 'new' as const }],
    inStock: true,
  },
  {
    id: '5',
    name: 'Vintage Camera',
    slug: 'vintage-camera',
    price: 599.00,
    compareAtPrice: 799.00,
    images: ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600'],
    rating: 4.9,
    reviewCount: 67,
    badges: [{ text: 'Limited', variant: 'limited' as const }],
    inStock: false,
  },
  {
    id: '6',
    name: 'Artisan Coffee Blend',
    slug: 'artisan-coffee-blend',
    price: 24.99,
    images: ['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600'],
    rating: 4.6,
    reviewCount: 512,
    inStock: true,
  },
  {
    id: '7',
    name: 'Designer Sunglasses',
    slug: 'designer-sunglasses',
    price: 189.00,
    images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600'],
    rating: 4.4,
    reviewCount: 198,
    inStock: true,
  },
  {
    id: '8',
    name: 'Luxury Candle Set',
    slug: 'luxury-candle-set',
    price: 54.99,
    compareAtPrice: 74.99,
    images: ['https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=600'],
    rating: 4.3,
    reviewCount: 156,
    inStock: true,
  },
];

const sampleCategories = [
  {
    id: '1',
    name: 'Electronics',
    slug: 'electronics',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600',
    productCount: 156,
  },
  {
    id: '2',
    name: 'Fashion',
    slug: 'fashion',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600',
    productCount: 234,
  },
  {
    id: '3',
    name: 'Beauty',
    slug: 'beauty',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600',
    productCount: 89,
  },
  {
    id: '4',
    name: 'Home & Living',
    slug: 'home-living',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600',
    productCount: 312,
  },
  {
    id: '5',
    name: 'Sports',
    slug: 'sports',
    image: 'https://images.unsplash.com/photo-1461896836934- voices?w=600',
    productCount: 178,
  },
  {
    id: '6',
    name: 'Books',
    slug: 'books',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600',
    productCount: 445,
  },
];

const sampleTestimonials = [
  {
    id: '1',
    name: 'Sarah Johnson',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    title: 'Verified Buyer',
    rating: 5,
    content: 'Absolutely love the quality of products! The shipping was incredibly fast and the customer service was exceptional. Will definitely be ordering again.',
    date: '2 days ago',
  },
  {
    id: '2',
    name: 'Michael Chen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    title: 'Regular Customer',
    rating: 5,
    content: 'This store has become my go-to for all my shopping needs. The variety is amazing and the prices are unbeatable. Highly recommend!',
    date: '1 week ago',
  },
  {
    id: '3',
    name: 'Emily Davis',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    title: 'First-time Buyer',
    rating: 4,
    content: 'Great experience overall. The product exceeded my expectations and arrived earlier than estimated. The packaging was also very eco-friendly.',
    date: '2 weeks ago',
  },
];

const sampleGalleryImages = [
  { id: '1', src: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600', alt: 'Store Interior', caption: 'Our flagship store' },
  { id: '2', src: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600', alt: 'Products Display', caption: 'Curated collections' },
  { id: '3', src: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600', alt: 'Shopping Experience', caption: 'Premium shopping' },
  { id: '4', src: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', alt: 'Product Showcase', caption: 'Quality products' },
  { id: '5', src: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600', alt: 'Fashion Items', caption: 'Latest trends' },
  { id: '6', src: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600', alt: 'Shopping Bags', caption: 'Happy customers' },
];

const heroSlides = [
  {
    id: '1',
    title: 'Summer Collection 2024',
    subtitle: 'Discover the latest trends',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920',
    cta: { text: 'Shop Now', href: '/collections/summer' },
  },
  {
    id: '2',
    title: 'Up to 50% Off',
    subtitle: 'Limited time offer on selected items',
    image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1920',
    cta: { text: 'View Deals', href: '/sale' },
  },
  {
    id: '3',
    title: 'New Arrivals',
    subtitle: 'Be the first to get our latest products',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920',
    cta: { text: 'Explore', href: '/new-arrivals' },
  },
];

const themes: ThemeId[] = [
  'health-beauty',
  'clothing-accessories',
  'electronics-technology',
  'food-beverages',
  'jewelry-watches',
  'home-garden',
  'toys-baby',
];

export default function V2StorefrontDemo() {
  const [quickViewProduct, setQuickViewProduct] = useState<typeof sampleProducts[0] | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const { themeId, setTheme } = useThemeV2();

  const handleQuickView = (id: string) => {
    const product = sampleProducts.find((p) => p.id === id);
    if (product) setQuickViewProduct(product);
  };

  const handleAddToWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (id: string, variantId?: string) => {
    console.log('Add to cart:', id, variantId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Theme Switcher */}
      <div className="fixed bottom-4 right-4 z-50 bg-card border border-border rounded-lg shadow-lg p-4">
        <p className="text-sm font-medium text-foreground mb-2">Theme: {themeId}</p>
        <div className="flex flex-wrap gap-2">
          {themes.map((t) => (
            <Button
              key={t}
              size="sm"
              variant={themeId === t ? 'default' : 'outline'}
              onClick={() => setTheme(t)}
              className="text-xs"
            >
              {t.split('-')[0]}
            </Button>
          ))}
        </div>
      </div>

      {/* Top Bar */}
      <V2TopBar
        announcements={[
          { id: '1', text: '🎉 Free shipping on orders over $50! Use code: FREESHIP', link: '/shipping', linkText: 'Learn more' }
        ]}
        showLanguageSelector
        showCurrencySelector
        showPhone
        phoneNumber="+1 (800) 123-4567"
        languages={[{ code: 'en', name: 'English' }, { code: 'es', name: 'Español' }]}
        currencies={[{ code: 'USD', symbol: '$', name: 'US Dollar' }, { code: 'EUR', symbol: '€', name: 'Euro' }]}
      />

      {/* Header */}
      <V2Header
        storeName="V2 Demo Store"
        logo="https://via.placeholder.com/150x50?text=Logo"
        navigation={sampleCategories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={3}
        wishlistCount={wishlist.length}
      />

      {/* Breadcrumbs */}
      <div className="container px-4 py-4">
        <V2Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'V2 Demo', href: '/v2-demo' },
          ]}
        />
      </div>

      {/* Hero Carousel */}
      <V2HeroCarousel slides={heroSlides} autoPlay interval={5000} />

      {/* Trust Badges */}
      <V2TrustBadges layout="inline" />

      {/* Category Carousel */}
      <div className="container px-4">
        <V2CategoryCarousel
          title="Shop by Category"
          categories={sampleCategories}
          style="circle"
        />
      </div>

      {/* Featured Collection */}
      <V2FeaturedCollection
        title="Best Sellers"
        subtitle="Our most popular products that customers love"
        badge="Trending"
        products={sampleProducts.slice(0, 4)}
        columns={4}
        ctaText="View All"
        ctaLink="/collections/best-sellers"
        onQuickView={handleQuickView}
        onAddToWishlist={handleAddToWishlist}
        onAddToCart={handleAddToCart}
        wishlistedIds={wishlist}
      />

      {/* Promo Banner */}
      <V2PromoBanner
        title="Summer Sale is Here!"
        subtitle="Get up to 50% off on selected items"
        ctaText="Shop Sale"
        ctaLink="/sale"
        countdownEndDate={new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)}
        layout="centered"
        size="md"
      />

      {/* Flash Deals */}
      <div className="container px-4">
        <V2FlashDeals
          title="⚡ Flash Deals"
          subtitle="Hurry! These deals won't last long"
          endDate={new Date(Date.now() + 6 * 60 * 60 * 1000)}
          products={sampleProducts.slice(0, 4)}
          layout="carousel"
          backgroundColor="destructive"
          onQuickView={handleQuickView}
          onAddToWishlist={handleAddToWishlist}
          onAddToCart={handleAddToCart}
          wishlistedIds={wishlist}
          viewAllLink="/flash-deals"
        />
      </div>

      {/* Hero Split */}
      <V2HeroSplit
        title="Elevate Your Style"
        subtitle="Discover our premium collection of handcrafted accessories"
        description="Each piece is meticulously designed with attention to detail, using only the finest materials sourced from around the world."
        image="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800"
        primaryCta={{ text: 'Shop Collection', href: '/collections/premium' }}
        imagePosition="right"
        features={['Free Shipping', '30-Day Returns', 'Lifetime Warranty']}
      />

      {/* Product Grid */}
      <div className="container px-4 py-12">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">New Arrivals</h2>
        <V2ProductGrid
          products={sampleProducts}
          columns={4}
          onQuickView={handleQuickView}
          onAddToWishlist={handleAddToWishlist}
          onAddToCart={handleAddToCart}
          wishlistedIds={wishlist}
        />
      </div>

      {/* Category Grid */}
      <div className="container px-4">
        <V2CategoryGrid
          title="Explore Collections"
          subtitle="Find exactly what you're looking for"
          categories={sampleCategories.slice(0, 4)}
          columns={4}
          layout="square"
          overlayStyle="gradient"
        />
      </div>

      {/* Text Block */}
      <V2TextBlock
        subheading="Our Story"
        heading="Crafted with Care, Designed with Purpose"
        content="<p>We believe in creating products that not only look beautiful but also stand the test of time. Every item in our collection is thoughtfully designed and carefully crafted to bring joy to your everyday life.</p>"
        alignment="center"
        maxWidth="lg"
        paddingY="xl"
        cta={{ text: 'Learn More', link: '/about' }}
        secondaryCta={{ text: 'Contact Us', link: '/contact', variant: 'outline' }}
      />

      {/* Product Carousel */}
      <div className="container px-4">
        <V2ProductCarousel
          title="You May Also Like"
          subtitle="Based on your browsing history"
          products={sampleProducts}
          slidesToShow={4}
          showArrows
          onQuickView={handleQuickView}
          onAddToWishlist={handleAddToWishlist}
          onAddToCart={handleAddToCart}
          wishlistedIds={wishlist}
          viewAllLink="/recommendations"
        />
      </div>

      {/* Video Embed */}
      <V2VideoEmbed
        title="See Our Products in Action"
        subtitle="Watch how our products can transform your lifestyle"
        videoUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        aspectRatio="16:9"
        layout="contained"
      />

      {/* Image Gallery */}
      <div className="container px-4">
        <V2ImageGallery
          title="Behind the Scenes"
          images={sampleGalleryImages}
          layout="masonry"
          columns={3}
          lightbox
        />
      </div>

      {/* Testimonials */}
      <V2Testimonials
        title="What Our Customers Say"
        subtitle="Real reviews from real people"
        testimonials={sampleTestimonials}
        layout="carousel"
        showRating
        showAvatar
        autoplay
      />

      {/* Hero Fullscreen */}
      <V2HeroFullscreen
        title="Join Our Community"
        subtitle="Be part of something special"
        backgroundImage="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920"
        primaryCta={{ text: 'Get Started', href: '/register' }}
        secondaryCta={{ text: 'Learn More', href: '/about' }}
        height="medium"
        backgroundOverlay="dark"
      />

      {/* Newsletter */}
      <V2Newsletter
        title="Stay in the Loop"
        subtitle="Subscribe to get exclusive offers, new arrivals, and more!"
        backgroundColor="primary"
        layout="stacked"
        features={[
          'Exclusive member discounts',
          'Early access to new products',
          'Weekly style inspiration',
        ]}
      />

      {/* Trust Badges - Cards Style */}
      <V2TrustBadges
        title="Why Choose Us"
        layout="cards"
        columns={4}
        showDescriptions
      />

      {/* Footer */}
      <V2Footer
        storeName="V2 Demo Store"
        description="Your one-stop destination for quality products at unbeatable prices."
        showNewsletter={false}
        socialLinks={[
          { platform: 'facebook', url: 'https://facebook.com' },
          { platform: 'instagram', url: 'https://instagram.com' },
          { platform: 'twitter', url: 'https://twitter.com' },
        ]}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <V2QuickView
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          product={{
            ...quickViewProduct,
            options: quickViewProduct.variants?.length
              ? [{ name: 'Color', values: quickViewProduct.variants.map((v) => v.name) }]
              : undefined,
          }}
          onAddToCart={handleAddToCart}
          onAddToWishlist={handleAddToWishlist}
          isWishlisted={wishlist.includes(quickViewProduct.id)}
        />
      )}
    </div>
  );
}
